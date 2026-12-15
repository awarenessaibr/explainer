import numpy as np, json
from PIL import Image, ImageDraw, ImageFilter
K=4
ex=json.load(open('extracted.json')); SK=tuple(int(v) for v in ex['skin'])
SKd=(int(SK[0]*.86),int(SK[1]*.80),int(SK[2]*.78))
INK=(34,22,20); BROW=(32,26,26); SCL=(246,242,238); IRIS=(96,60,42); PUP=(28,17,14)
MOUTHD=(66,26,24); TOOTH=(250,248,244); TONG=(204,108,106)
parts=ex['parts']
def bez(p0,p1,p2,n=40):
    t=np.linspace(0,1,n)[:,None]; p0,p1,p2=map(np.array,(p0,p1,p2))
    return ((1-t)**2*p0+2*(1-t)*t*p1+t**2*p2)
class Cv:
    def __init__(s,w,h,ox,oy): s.w,s.h,s.ox,s.oy=w,h,ox,oy; s.im=Image.new('RGBA',(w*K,h*K),(0,0,0,0)); s.d=ImageDraw.Draw(s.im); s.sk=Image.new('RGBA',(w*K,h*K),SK+(0,)); s.sd=ImageDraw.Draw(s.sk)
    def P(s,pts): return [((x+s.w/2)*K,(y+s.h/2)*K) for x,y in pts]
    def poly(s,pts,fill): s.d.polygon(s.P(pts),fill=fill)
    def skpoly(s,pts): s.sd.polygon(s.P(pts),fill=SK+(255,))
    def ell(s,cx,cy,w,h,fill):
        s.d.ellipse([(cx-w/2+s.w/2)*K,(cy-h/2+s.h/2)*K,(cx+w/2+s.w/2)*K,(cy+h/2+s.h/2)*K],fill=fill)
    def line(s,pts,wd,fill):
        pp=s.P(pts); s.d.line(pp,fill=fill,width=int(wd*K),joint='curve')
        r=wd*K/2
        for x,y in (pp[0],pp[-1]): s.d.ellipse([x-r,y-r,x+r,y+r],fill=fill)
    def mask(s,fn):
        m=Image.new('L',s.im.size,0); d=ImageDraw.Draw(m); fn(d,s); return m
def mkmask(c,fn):
    m=Image.new('L',c.im.size,0); d=ImageDraw.Draw(m); fn(d); return m
def mell(c,cx,cy,w,h):
    return lambda d:d.ellipse([(cx-w/2+c.w/2)*K,(cy-h/2+c.h/2)*K,(cx+w/2+c.w/2)*K,(cy+h/2+c.h/2)*K],fill=255)
def mrect(c,x0,y0,x1,y1):
    return lambda d:d.rectangle([(x0+c.w/2)*K,(y0+c.h/2)*K,(x1+c.w/2)*K,(y1+c.h/2)*K],fill=255)
def fillmask(c,m,col):
    from PIL import ImageChops
    layer=Image.new('RGBA',c.im.size,col+(255,)); c.im.paste(layer,(0,0),m)
def inter(a,b):
    from PIL import ImageChops; return ImageChops.multiply(a,b)
def outline(c,m,col,wd):
    from PIL import ImageChops
    sz=int(wd*K)|1
    big=m.filter(ImageFilter.MaxFilter(sz*2+1 if sz*2+1<=31 else 31))
    ring=ImageChops.subtract(big,m); fillmask(c,ring,col)
saved={}
def save(name,c,cx,cy,note=''):
    sk=c.sk.filter(ImageFilter.GaussianBlur(K*1.6)); full=Image.alpha_composite(sk,c.im)
    im=full.resize((c.w,c.h),Image.LANCZOS)
    a=np.array(im); ys,xs=np.where(a[...,3]>8)
    y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    im.crop((x0,y0,x1,y1)).save(f'{name}.png')
    saved[name]=dict(x=int(cx-c.w/2+x0),y=int(cy-c.h/2+y0),w=int(x1-x0),h=int(y1-y0),source='drawn',note=note)
EL=(298.1,281.3); ER=(363.75,281.25); BL=(294.4,258.0); BRr=(367.5,256.9); M=(331.9,353.3)
def mirror_save(name,srcname):
    im=Image.open(srcname+'.png').transpose(Image.FLIP_LEFT_RIGHT); im.save(name+'.png')
# ---------------- eyes
def eye_white(side):
    c=Cv(70,50,0,0); c.ell(0,0,40,21,SCL); c.d  # sclera
    outline(c,mkmask(c,mell(c,0,0,40,21)),(200,176,160),0.8)
    return c
c=eye_white('l'); save('eye-white-left',c,*EL,'sclera'); 
c=Cv(40,40,0,0); c.ell(0,0,18,18,IRIS); c.ell(0,0,9,9,PUP); save('pupil-left',c,EL[0],EL[1],'iris+pupil')
c=Cv(16,16,0,0); c.ell(0,0,5,5,(255,255,255)); save('eye-highlight-left',c,EL[0]-3,EL[1]-3,'specular')
def lid(kind,side):
    c=Cv(84,70,0,0); sgn=-1 if side=='l' else 1   # outer corner direction
    if kind=='half':
        pts=[(-27,-22),(27,-22)]+list(map(tuple,bez((27,-1),(0,5),(-27,-1))))
        c.skpoly(pts)
        c.line(list(map(tuple,bez((-25,-1),(0,5),(25,-1)))),3.2,INK+(255,))
        c.line([(sgn*25,-1),(sgn*30,-4)],2.6,INK+(255,))
    else:
        c.skpoly([(-27,-20),(27,-20),(27,16),(-27,16)])
        c.line(list(map(tuple,bez((-24,1),(0,6),(24,1)))),3.2,INK+(255,))
        c.line([(sgn*24,1),(sgn*29,-2)],2.6,INK+(255,))
        c.line(list(map(tuple,bez((-14,-9),(0,-12),(14,-9)))),1.2,SKd+(255,))
    return c
for kind in ('half','closed'):
    for side,E in (('left',EL),('right',ER)):
        save(f'eyelid-{kind}-{side}',lid(kind,'l' if side=='left' else 'r'),*E,f'{kind} lid')
mirror_save('eye-white-right','eye-white-left'); saved['eye-white-right']=dict(saved['eye-white-left'],x=int(ER[0]-saved['eye-white-left']['w']/2),note='mirror partner')
# ---------------- brows
def brow(style,side):
    c=Cv(90,50,0,0)
    sets={'neutral':[(-33,9),(0,-5),(33,2)],'raised':[(-33,5),(0,-17),(33,-7)],
          'furrowed':[(-33,-2),(0,4),(33,13)],'sad':[(-33,13),(0,2),(33,-9)]}
    p0,p1,p2=sets[style]            # drawn as LEFT brow: outer end = -x, inner end = +x
    pts=bez(p0,(p1[0],2*p1[1]-(p0[1]+p2[1])/2),p2,60)
    n=len(pts); wd=np.sin(np.linspace(0,np.pi,n))**0.6*4.2+2.6
    up=[];dn=[]
    for i in range(n):
        j=min(i+1,n-1);k=max(i-1,0); t=pts[j]-pts[k]; t/=np.linalg.norm(t); nv=np.array([-t[1],t[0]])
        up.append(tuple(pts[i]+nv*wd[i]/2)); dn.append(tuple(pts[i]-nv*wd[i]/2))
    c.poly(up+dn[::-1],BROW+(255,))
    if side=='right': c.im=c.im.transpose(Image.FLIP_LEFT_RIGHT)
    return c
for st in ('neutral','raised','furrowed','sad'):
    save(f'brow-left-{st}',brow(st,'left'),*BL,st); save(f'brow-right-{st}',brow(st,'right'),*BRr,st)
# ---------------- mouths
def patch(c,w=62,h=30):
    c.skpoly([(-w/2+5,-h/2+2),(w/2-5,-h/2+2),(w/2-2,h/2-2),(-w/2+2,h/2-2)])
def opening(c,top,bot,teeth_h=0,tongue=None,lw=2.2):
    """top/bot: bezier control tuples ((x0,y0),(xm,ym),(x1,y1))"""
    ptsT=bez(*top); ptsB=bez(*bot)
    poly=[tuple(p) for p in ptsT]+[tuple(p) for p in ptsB[::-1]]
    m=mkmask(c,lambda d:d.polygon(c.P(poly),fill=255))
    fillmask(c,m,MOUTHD)
    if tongue: fillmask(c,inter(m,mkmask(c,mell(c,*tongue))),TONG)
    if teeth_h:
        # teeth follow the top edge: shift top curve down by teeth_h
        shifted=[(x,y+teeth_h) for x,y in ptsT]
        tm=mkmask(c,lambda d:d.polygon(c.P([tuple(p) for p in ptsT]+shifted[::-1]),fill=255))
        fillmask(c,inter(m,tm),TOOTH)
    outline(c,m,INK,lw)
    return m
def mouth(kind):
    c=Cv(80,44,0,0); patch(c)
    if kind=='rest':
        c.line(list(map(tuple,bez((-24,0),(0,3),(24,0)))),2.4,INK+(255,)); c.line(list(map(tuple,bez((-12,6),(0,8),(12,6)))),1.6,SKd+(255,))
    elif kind=='mbp':
        c.line(list(map(tuple,bez((-23,0),(0,1.5),(23,0)))),3.6,INK+(255,)); c.line(list(map(tuple,bez((-14,6),(0,8),(14,6)))),1.6,SKd+(255,))
    elif kind=='frown':
        c.line(list(map(tuple,bez((-26,6),(0,-7),(26,6)))),2.8,INK+(255,))
    elif kind=='smile':
        opening(c,((-25,-4),(0,-8),(25,-4)),((-25,-4),(0,18),(25,-4)),teeth_h=7,tongue=(0,8,22,9))
    elif kind=='a':
        opening(c,((-19,-3),(0,-9),(19,-3)),((-19,-3),(0,22),(19,-3)),teeth_h=6,tongue=(0,9,24,10))
    elif kind=='e':
        opening(c,((-22,-1),(0,-6),(22,-1)),((-22,-1),(0,12),(22,-1)),teeth_h=6,tongue=(0,6,22,6))
    elif kind=='i':
        opening(c,((-24,-3),(0,-5),(24,-3)),((-24,-3),(0,6),(24,-3)),teeth_h=9)
    elif kind=='o':
        m=mkmask(c,mell(c,0,2,24,24)); fillmask(c,m,MOUTHD); fillmask(c,inter(m,mkmask(c,mell(c,0,10,14,9))),TONG); outline(c,m,INK,2.2)
    elif kind=='u':
        m=mkmask(c,mell(c,0,1,16,16)); fillmask(c,m,MOUTHD); outline(c,m,INK,2.2)
    elif kind=='wq':
        m=mkmask(c,mell(c,0,1,11,11)); fillmask(c,m,MOUTHD); outline(c,m,INK,2.0)
    elif kind=='fv':
        opening(c,((-19,-4),(0,-6),(19,-4)),((-19,-4),(0,6),(19,-4)),teeth_h=7)
        c.line(list(map(tuple,bez((-17,3),(0,-3),(17,3)))),2.4,SK+(255,)); c.line(list(map(tuple,bez((-18,3),(0,-2),(18,3)))),1.4,INK+(255,))
    elif kind=='l':
        opening(c,((-19,-3),(0,-8),(19,-3)),((-19,-3),(0,15),(19,-3)),teeth_h=6,tongue=(0,-1.5,12,8))
    elif kind=='open':
        opening(c,((-19,-3),(0,-9),(19,-3)),((-19,-3),(0,17),(19,-3)),teeth_h=6,tongue=(0,8,20,8))
    return c
for k in 'rest a e i o u mbp fv l wq smile frown open'.split(): save(f'mouth-{k}',mouth(k),*M,'viseme '+k)
# mustache (invented - not in source)
c=Cv(80,24,0,0)
for sgn in (-1,1):
    pts=bez((0,2),(sgn*14,-5),(sgn*30,3),30); n=len(pts); wd=np.linspace(6,1.5,n)
    up=[(x,y-w/2) for (x,y),w in zip(pts,wd)]; dn=[(x,y+w/2) for (x,y),w in zip(pts,wd)]
    c.poly(up+dn[::-1],(30,24,24,255))
save('mustache-upper',c,M[0],M[1]-14,'INVENTED - source character has no moustache; optional')
ex['parts'].update(saved)
json.dump(ex,open('layout_raw.json','w'),indent=1)
print(len(saved),'drawn')
