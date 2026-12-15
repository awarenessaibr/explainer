import sys; sys.path.insert(0,'/home/claude')
from rig1 import *
exec(open('/home/claude/clean1.py').read().split('# ---------- brows')[0])
L_img=lum(RGB.astype(np.float32))
RGBf=RGB.astype(np.float32)
def column_fill(mask, src_off=3.0):
    """fill masked pixels per column with colour sampled above the mask top"""
    out=RGBf.copy(); H,W=mask.shape
    ys,xs=np.where(mask)
    for x in np.unique(xs):
        col=ys[xs==x]; top,bot=col.min(),col.max()
        sy=max(0,int(top-src_off*S))
        c=RGBf[sy,x]
        out[top:bot+1,x][mask[top:bot+1,x]]=c
    return out
def feather_apply(base,fill,mask,blur=2.0):
    m=cv2.GaussianBlur(mask.astype(np.float32),(0,0),blur)[...,None]
    m=np.clip(m*1.0,0,1)
    return base*(1-m)+fill*m
# ---- brow removal ----
bmask=np.zeros(L_img.shape,bool)
for k,(x0,x1,y0,y1) in {'L':(74.8,90.2,40.8,44.9),'R':(97.5,113.0,40.8,44.9)}.items():
    reg=poly_mask([(x0,y0),(x1,y0),(x1,y1),(x0,y1)])>0
    ax,ay=P(x0,y0-2.0); bx,by=P(x1,y0-0.5)
    skin=np.median(RGB[int(ay):int(by),int(ax):int(bx)].reshape(-1,3),0)
    sl=0.299*skin[0]+0.587*skin[1]+0.114*skin[2]
    al=np.clip((sl-L_img)/(sl-70),0,1)
    bmask|= reg&(al>0.10)
bmask=cv2.dilate(bmask.astype(np.uint8),np.ones((5,5),np.uint8))>0
# do not exceed 44.9 (frame)
cut=P(0,44.9)[1]; bmask[int(cut):]=False
fill=column_fill(bmask,2.2)
fill=cv2.GaussianBlur(fill,(0,0),3)   # smooth skin
cur=feather_apply(RGBf,fill,bmask,1.5)
# ---- eye removal ----
emask=np.zeros(L_img.shape,np.uint8)
for (cx,cy,rx,ry) in [(81.8,48.9,6.0,2.5),(104.0,48.9,6.2,2.5)]:
    emask=np.maximum(emask,ell_mask(cx,cy,rx,ry))
emask=(emask>0)
# top boundary: keep y>=47.0
emask[:int(P(0,47.0)[1])]=False
inp=cv2.inpaint(cur.clip(0,255).astype(np.uint8),emask.astype(np.uint8)*255,7,cv2.INPAINT_TELEA).astype(np.float32)
inp=np.where(emask[...,None],cv2.GaussianBlur(inp,(0,0),2),inp)
cur=feather_apply(cur,inp,emask,1.2)
np.save('cur_after_eyes.npy',cur.astype(np.float32))
def show(arr,box,name,z=4):
    x0,y0=P(box[0],box[1]); x1,y1=P(box[2],box[3])
    im=Image.fromarray(arr.clip(0,255).astype(np.uint8)).crop((int(x0),int(y0),int(x1),int(y1)))
    im.resize((im.width*z//2,im.height*z//2),Image.LANCZOS).save(name)
show(cur,(66,36,122,62),'clean_eyes.png')
