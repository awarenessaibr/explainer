import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
S=3.2; OX=242; OY=30; CW,CH=1080,1920
def P(x,y): return (OX+S*x, OY+S*y)
def despill(im):
    a=np.array(im).astype(np.int32); r,g,b=a[...,0],a[...,1],a[...,2]
    a[...,1]=np.minimum(g,(r+b)//2); return Image.fromarray(a.astype(np.uint8),'RGBA')
def to_canvas(path):
    im=despill(Image.open(path).convert('RGBA'))
    a=np.array(im).astype(np.float32); al=a[...,3:]/255
    pm=np.concatenate([a[...,:3]*al,a[...,3:]],-1)
    pmi=Image.fromarray(pm.clip(0,255).astype(np.uint8),'RGBA')
    # resize premultiplied channels separately
    w,h=im.size; nw,nh=round(w*S),round(h*S)
    arr=np.array(pmi).astype(np.float32)
    out=cv2.resize(arr,(nw,nh),interpolation=cv2.INTER_LANCZOS4)
    A=out[...,3:].clip(0,255); rgb=out[...,:3]/np.maximum(A/255,1e-3)
    res=np.concatenate([rgb.clip(0,255),A],-1).astype(np.uint8)
    C=np.zeros((CH,CW,4),np.uint8); C[OY:OY+nh,OX:OX+nw]=res
    return C
def poly_mask(pts,blur=0):
    m=Image.new('L',(CW,CH),0); ImageDraw.Draw(m).polygon([P(*p) for p in pts],fill=255)
    if blur: m=m.filter(ImageFilter.GaussianBlur(blur))
    return np.array(m)
def ell_mask(cx,cy,rx,ry,blur=0):
    m=Image.new('L',(CW,CH),0); x,y=P(cx,cy); ImageDraw.Draw(m).ellipse([x-rx*S,y-ry*S,x+rx*S,y+ry*S],fill=255)
    if blur: m=m.filter(ImageFilter.GaussianBlur(blur))
    return np.array(m)
