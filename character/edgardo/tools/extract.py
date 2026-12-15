import numpy as np, json, cv2
from PIL import Image
from scipy import ndimage as ndi
S=3
src=Image.open('/mnt/user-data/uploads/1797322778752_image.png').convert('RGB')
U=np.array(src.resize((src.width*S,src.height*S),Image.BICUBIC)).astype(np.float32)
H,W=U.shape[:2]
r,g,b=U[...,0],U[...,1],U[...,2]
gd=g-np.maximum(r,b)
afig=np.clip(1-(gd-25)/50,0,1)
U[...,1]=np.minimum(g,np.maximum(r,b)+2); g=U[...,1]
fig=ndi.binary_erosion(afig>0.9,iterations=1)
lum=0.299*r+0.587*g+0.114*b
def Z(zx,zy): return (165+0.375*zx,120+0.375*zy)   # head-zoom coords -> 3x frame
def box(zx0,zy0,zx1,zy1):
    m=np.zeros((H,W),bool); x0,y0=Z(zx0,zy0); x1,y1=Z(zx1,zy1)
    m[int(y0):int(y1),int(x0):int(x1)]=True; return m
# skin: orange-ish
skin=(r>g+12)&(g>b+8)&(r>120)&fig&(lum>90)
cheek=box(290,500,380,560)&skin
SK=np.median(U[cheek],0); print('skin',SK)
dark=(lum<75)&fig
yy,xx=np.mgrid[0:H,0:W]
out={}
def save(name,rgb,alpha,note=''):
    a=np.clip(alpha,0,1)
    ys,xs=np.where(a>0.04)
    y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    arr=np.dstack([np.clip(rgb,0,255),a*255]).astype(np.uint8)[y0:y1,x0:x1]
    Image.fromarray(arr,'RGBA').save(f'/home/claude/work/rig/{name}.png')
    out[name]=dict(x=int(x0),y=int(y0),w=int(x1-x0),h=int(y1-y0),source='extracted',note=note)
head=box(110,50,750,805)
facebox=box(255,330,625,565)
# ---------- hair / beard masks
cx0,cy0=Z(440,500)
darkh=dark&head&~box(0,700,1000,1000)|(dark&head&box(240,555,640,805))
beard_m=dark&head&box(255,555,630,805)&(((xx-cx0)/(205*0.375))**2+((yy-cy0)/(300*0.375))**2<=1)
beard_m=ndi.binary_closing(beard_m,iterations=2)
hair_m=dark&head&box(110,50,750,720)&~facebox&~beard_m
hair_m=ndi.binary_closing(hair_m,iterations=2)
# keep biggest comps
def big(m,n=1,minfrac=0.01):
    l,k=ndi.label(m); 
    if k==0: return m
    s=ndi.sum(m,l,range(1,k+1)); keep=[i+1 for i,v in enumerate(s) if v>=minfrac*s.max()]
    return np.isin(l,keep)
hair_m=big(hair_m); beard_m=big(beard_m)
def soft(m): return ndi.gaussian_filter(m.astype(np.float32),0.8)
save('hair-back',U,soft(hair_m),'all hair pixels')
front=hair_m&box(240,0,650,335)
save('hair-front',U,soft(front),'fringe over forehead')
save('beard',U,soft(beard_m),'beard incl soul patch')
# ---------- ears
def ear(zb):
    bx=box(*zb); s=ndi.binary_closing(skin&bx,iterations=2); s=big(s)
    m=(ndi.binary_dilation(s,iterations=3)&(dark|skin)&bx)
    return big(ndi.binary_closing(m,iterations=2))
earL=ear((170,425,255,575)); earR=ear((610,430,690,575))
save('ear-left',U,soft(earL)); save('ear-right',U,soft(earR))
# ---------- face base (ellipse head, features inpainted)
cx,cy=Z(440,500); ax,ay=192*0.375,292*0.375
ell=((xx-cx)/ax)**2+((yy-cy)/ay)**2<=1
feat=(box(285,385,430,480)|box(470,385,600,480)|box(255,330,425,398)|box(470,330,615,395)|box(350,575,540,675))
fmask=(feat&~skin)|(feat&ell&(lum<150))
fmask=ndi.binary_dilation(fmask,iterations=3)&ell
img8=np.clip(U,0,255).astype(np.uint8)
inp=U.copy()
nose=box(385,470,510,565)
nonskin=ell&(fmask|~ndi.binary_dilation(skin,iterations=1))&~(nose&(dark|skin))
base=inp.copy(); base[nonskin]=SK
# smooth flat-fill transitions slightly
fb=soft(ell)
save('face-base',base,fb,'head silhouette, features removed')
# ---------- hands
def hand(zb_src,name):
    x0,y0,x1,y1=zb_src; bx=np.zeros((H,W),bool); bx[y0*S:y1*S,x0*S:x1*S]=True
    s=big(ndi.binary_closing(skin&bx,iterations=2))
    s=ndi.binary_opening(s,iterations=2); s=big(s)
    m=ndi.binary_dilation(s,iterations=3)&(dark|skin)&bx&ndi.binary_dilation(s,iterations=3)
    m=big(ndi.binary_closing(m,iterations=2),minfrac=0.3); m=ndi.binary_fill_holes(m)
    save(name,U,soft(m))
hand((55,152,128,235),'hand-left')    # raised hand = viewer-left
hand((160,315,201,385),'hand-right')  # relaxed hand = viewer-right
# ---------- collar
col=box(200,690,640,960)
gm=((np.abs(r-g)<14)&(np.abs(g-b)<22)&(lum>95)&(lum<190)&fig)&col
gm=ndi.binary_closing(gm,iterations=2); gm=ndi.binary_opening(gm,iterations=1)
m=ndi.binary_dilation(gm,iterations=2)&(gm|dark)&col
save('shirt',U,soft(big(m,minfrac=0.05)),'grey collar pieces')
json.dump(dict(S=S,skin=[float(v) for v in SK],parts=out),open('/home/claude/work/rig/extracted.json','w'),indent=1)
print({k:(v['w'],v['h']) for k,v in out.items()})
