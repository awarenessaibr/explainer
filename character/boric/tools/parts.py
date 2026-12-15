import sys; sys.path.insert(0,'/home/claude')
from rig1 import *
import math
SS=4
class Painter:
    """draw in native coords on a canvas-pixel-aligned box with supersampling"""
    def __init__(s,box):
        x0,y0=P(box[0],box[1]); x1,y1=P(box[2],box[3])
        s.bx0,s.by0=int(round(x0)),int(round(y0)); s.w,s.h=int(round(x1))-s.bx0,int(round(y1))-s.by0
        s.layers=[]
        s.img=Image.new('RGBA',(s.w*SS,s.h*SS),(0,0,0,0))
    def T(s,p): return ((OX+S*p[0]-s.bx0)*SS,(OY+S*p[1]-s.by0)*SS)
    def _blend(s,mask,color,alpha=255):
        layer=Image.new('RGBA',s.img.size,color+(0,)); m=mask.point(lambda v:v*alpha//255); layer.putalpha(m)
        s.img=Image.alpha_composite(s.img,layer)
    def poly(s,pts,color,alpha=255,soft=0):
        m=Image.new('L',s.img.size,0); ImageDraw.Draw(m).polygon([s.T(p) for p in pts],fill=255)
        if soft: m=m.filter(ImageFilter.GaussianBlur(soft*S*SS))
        s._blend(m,color,alpha)
    def ellipse(s,cx,cy,rx,ry,color,alpha=255,soft=0):
        x,y=s.T((cx,cy)); m=Image.new('L',s.img.size,0)
        ImageDraw.Draw(m).ellipse([x-rx*S*SS,y-ry*S*SS,x+rx*S*SS,y+ry*S*SS],fill=255)
        if soft: m=m.filter(ImageFilter.GaussianBlur(soft*S*SS))
        s._blend(m,color,alpha)
    def stroke(s,pts,widths,color,alpha=255,soft=0):
        """variable-width stroke along polyline (native units)"""
        pts=np.array(pts,float); n=len(pts)
        up=[];dn=[]
        for i in range(n):
            a=pts[max(i-1,0)]; b=pts[min(i+1,n-1)]; d=b-a; d=d/(np.hypot(*d)+1e-9); nrm=np.array([-d[1],d[0]])
            w=widths[i]/2; up.append(pts[i]+nrm*w); dn.append(pts[i]-nrm*w)
        poly=up+dn[::-1]
        s.poly([tuple(p) for p in poly],color,alpha,soft)
        for p,w in zip(pts,widths): s.ellipse(p[0],p[1],w/2,w/2,color,alpha,soft)
    def mask_poly(s,pts):
        m=Image.new('L',s.img.size,0); ImageDraw.Draw(m).polygon([s.T(p) for p in pts],fill=255); return m
    def clip(s,mask):
        a=s.img.getchannel('A'); from PIL import ImageChops
        s.img.putalpha(ImageChops.multiply(a,mask))
    def finish(s):
        out=s.img.resize((s.w,s.h),Image.LANCZOS)
        return out,(s.bx0,s.by0)
def smooth(pts,n=24):
    pts=np.array(pts,float); out=[]
    P_=[pts[0]]+list(pts)+[pts[-1]]
    for i in range(1,len(P_)-2):
        p0,p1,p2,p3=P_[i-1],P_[i],P_[i+1],P_[i+2]
        for t in np.linspace(0,1,n,endpoint=False):
            out.append(0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    out.append(pts[-1]); return np.array(out)
def interp_w(ws,n): 
    ws=np.array(ws,float); return np.interp(np.linspace(0,len(ws)-1,n),np.arange(len(ws)),ws)

# ------------------------------------------------ colours
SKIN=(228,172,144); LASH=(46,30,26); BROW=(60,38,30)
WHITE=(244,234,226); IRIS=(96,60,42); PUPIL=(26,16,15)
M_IN=(52,18,20); TEETH=(247,243,235); TONGUE=(196,96,98); LIPU=(172,96,88); LIPL=(198,114,102); LIPLINE=(80,34,32)

# ------------------------------------------------ eyes
EYE={'L':dict(c=(81.8,48.6)),'R':dict(c=(104.0,48.6))}
EBOX={'L':(75.0,44.6,88.6,52.6),'R':(97.2,44.6,110.8,52.6)}
def almond(c,W=9.4,hu=1.75,hd=1.45,n=40,openness=1.0,lift=0):
    pts_u=[];pts_d=[]
    for u in np.linspace(-1,1,n):
        x=c[0]+u*W/2
        pts_u.append((x,c[1]-hu*openness*(1-abs(u)**2.2)**0.75+lift*u*0.0))
        pts_d.append((x,c[1]+hd*openness*(1-abs(u)**2.2)**0.85))
    return pts_u,pts_d
def eye_white(side):
    c=EYE[side]['c']; p=Painter(EBOX[side]); u,d=almond(c)
    p.poly(u+d[::-1],WHITE); p.poly(u+d[::-1],(200,150,130),alpha=60,soft=0.0)
    # subtle shading at top
    sh=Painter(EBOX[side]); sh.poly(u+d[::-1],(190,160,150),alpha=110,soft=0.15)
    return p.finish()
def pupil(side):
    c=EYE[side]['c']; p=Painter(EBOX[side])
    p.ellipse(c[0],c[1]+0.05,1.78,1.78,IRIS); p.ellipse(c[0],c[1]+0.05,1.78,1.78,(60,36,28),alpha=120,soft=0.0)
    p.ellipse(c[0],c[1]+0.05,1.0,1.0,PUPIL); return p.finish()
def highlight(side):
    c=EYE[side]['c']; p=Painter(EBOX[side])
    p.ellipse(c[0]-0.62,c[1]-0.55,0.42,0.42,(255,255,255)); p.ellipse(c[0]+0.55,c[1]+0.5,0.22,0.22,(255,255,255),alpha=170)
    return p.finish()
LENS_TOP=46.9
LENS_X={'L':(75.6,87.9),'R':(98.0,110.4)}
def _hclip(p,ymin):
    m=p.mask_poly([(60,ymin),(130,ymin),(130,70),(60,70)]); p.clip(m)
def lid_cover(side,openness,line=True):
    """openness 0.5 = half lid, 1.0 = closed. skin cover with soft sides + lash line"""
    c=EYE[side]['c']; p=Painter(EBOX[side])
    ycut=c[1]-0.1 if openness<0.9 else c[1]+1.75
    x0,x1=c[0]-5.9,c[0]+5.9
    bot=[(x0+(x1-x0)*t,ycut+0.45*(1-(2*t-1)**2)) for t in np.linspace(0,1,40)]
    poly=[(x0,LENS_TOP-1.5),(x1,LENS_TOP-1.5)]+bot[::-1]
    p.poly(poly,SKIN,soft=0.35)
    _hclip(p,LENS_TOP)
    if line:
        ln=[(x,y-0.05) for x,y in bot[3:-3]]
        w=[0.3+0.5*math.sin(math.pi*t) for t in np.linspace(0,1,len(ln))]
        p.stroke(ln,w,LASH)
    return p.finish()
def eye_frame(side):
    """skin around the eye almond (hole = eye) + upper lash line. clips iris/highlight. never touches the glasses frame."""
    c=EYE[side]['c']; u,d=almond(c); p=Painter(EBOX[side]); box=EBOX[side]
    x0,x1=LENS_X[side]
    p.poly([(x0,box[1]-4),(x1,box[1]-4),(x1,52.2),(x0,52.2)],SKIN,soft=0.5)
    hole=p.mask_poly(u+d[::-1]).filter(ImageFilter.GaussianBlur(0.1*S*SS))
    from PIL import ImageChops
    p.img.putalpha(ImageChops.multiply(p.img.getchannel('A'),ImageChops.invert(hole)))
    _hclip(p,LENS_TOP)
    ln=[(x,y-0.02) for x,y in u]; w=[0.28+0.55*(1-abs(t))**0.8 for t in np.linspace(-1,1,len(ln))]
    p.stroke(ln,w,LASH)
    p.stroke([(c[0]-4.6,c[1]-0.5),(c[0]-5.2,c[1]-0.85)] if side=='L' else [(c[0]+4.6,c[1]-0.5),(c[0]+5.2,c[1]-0.85)],[0.45,0.22],LASH)
    p.stroke([(x,y+0.15) for x,y in d[4:-4]],[0.18]*len(d[4:-4]),(150,96,80),alpha=110)
    return p.finish()
# ------------------------------------------------ brows
BROW_BASE={'L':dict(pts=[(75.9,44.5),(79.0,43.2),(83.0,42.6),(86.8,43.0),(89.8,44.2)],w=[1.0,1.9,2.3,2.0,1.3],inner=4),
           'R':dict(pts=[(98.6,44.1),(101.8,42.9),(105.0,42.5),(108.6,43.0),(111.8,44.3)],w=[1.3,2.0,2.3,1.9,1.0],inner=0)}
BBOX={'L':(72.5,36.0,92.5,48.5),'R':(95.5,36.0,115.5,48.5)}
BPOSE={'neutral':dict(dy=0,rot=0,arch=0,dx=0,wk=1.0),
       'raised':dict(dy=-2.5,rot=0,arch=0.5,dx=0,wk=0.9),
       'furrowed':dict(dy=1.1,rot=17,arch=-0.3,dx=0.9,wk=1.15),
       'sad':dict(dy=-1.7,rot=-23,arch=0.2,dx=-0.3,wk=0.95)}
def brow(side,pose):
    b=BROW_BASE[side]; q=BPOSE[pose]; pts=np.array(b['pts'],float); ctr=pts.mean(0)
    # rotation sign: positive rot lowers the inner end
    sgn=1 if side=='L' else -1; th=math.radians(q['rot']*sgn)
    R=np.array([[math.cos(th),-math.sin(th)],[math.sin(th),math.cos(th)]])
    pts=(pts-ctr)@R.T+ctr
    inward=(1 if side=='L' else -1)*q['dx']
    pts[:,0]+=inward; pts[:,1]+=q['dy']
    mid=len(pts)//2; pts[mid,1]-=q['arch']
    sm=smooth(pts,20); w=interp_w(np.array(b['w'])*q['wk'],len(sm))
    p=Painter(BBOX[side]); p.stroke(sm,w,BROW,soft=0.05)
    # hair-like texture: a few lighter strokes
    return p.finish()
# ------------------------------------------------ mouth
MC=(95.0,71.3); MBOX=(83.0,68.4,107.0,80.2)
def lens(a,du,dl,lift=0,pu=0.9,pl=0.9,n=48,cy=None):
    cy=MC[1] if cy is None else cy
    up=[];dn=[]
    for u in np.linspace(-1,1,n):
        x=MC[0]+u*a; c=-lift*(u*u)   # corners rise relative to centre (lift>0 => smile)
        k=(1-abs(u)**2)
        up.append((x,cy-du*k**pu+c)); dn.append((x,cy+dl*k**pl+c))
    return up,dn
MOUTHS={ #   a    du   dl   lift  teethU teethL tongue lipring
 'rest': dict(a=5.8,du=0.0,dl=0.0,lift=0.15,closed=1),
 'mbp':  dict(a=5.4,du=0.0,dl=0.0,lift=0.0,closed=1,press=1),
 'smile':dict(a=7.2,du=0.0,dl=0.0,lift=1.0,closed=1),
 'frown':dict(a=5.8,du=0.0,dl=0.0,lift=-1.0,closed=1),
 'a':    dict(a=4.9,du=0.2,dl=4.4,lift=0.0,tu=1.1,tongue=0.55),
 'open': dict(a=5.6,du=0.2,dl=5.2,lift=0.2,tu=1.2,tongue=0.6),
 'e':    dict(a=6.6,du=0.2,dl=1.7,lift=0.5,tu=0.95,tl=0.45,tongue=0.2),
 'i':    dict(a=6.9,du=0.1,dl=1.3,lift=0.7,tu=0.9,tl=0.5),
 'o':    dict(a=3.0,du=2.0,dl=2.5,lift=0.0,ring=1.0,tongue=0.3),
 'u':    dict(a=2.3,du=1.4,dl=1.7,lift=0.0,ring=1.25),
 'wq':   dict(a=2.6,du=1.5,dl=1.9,lift=0.0,ring=1.25),
 'fv':   dict(a=4.8,du=0.1,dl=1.5,lift=0.2,tu=1.25,fv=1),
 'l':    dict(a=4.7,du=0.2,dl=3.0,lift=0.2,tu=1.0,tongue=0.5,tip=1),
}
def mouth(name):
    m=MOUTHS[name]; p=Painter(MBOX)
    if m.get('closed'):
        up,dn=lens(m['a'],0,0,m['lift'])
        line=up
        press=m.get('press')
        # lips: upper (narrower) and lower (fuller), soft
        ub=[(x,y-(0.95 if not press else 1.15)*max(0,1-abs((x-MC[0])/m['a']))**0.5) for x,y in up]
        lb=[(x,y+(1.25 if not press else 1.1)*max(0,1-abs((x-MC[0])/m['a']))**0.5) for x,y in dn]
        p.poly(ub+up[::-1],LIPU,alpha=235,soft=0.12); p.poly(dn+lb[::-1],LIPL,alpha=235,soft=0.12)
        p.stroke(line,[0.4+0.55*(1-abs(t)) for t in np.linspace(-1,1,len(line))],LIPLINE)
        return p.finish()
    up,dn=lens(m['a'],m['du'],m['dl'],m['lift'])
    shape=up+dn[::-1]
    ring=m.get('ring',0.0)
    # lips (outer) first
    ex=ring if ring else 0.0
    ru,rd=lens(m['a']+ (0.75 if not ring else ring),m['du']+(0.85 if not ring else ring*0.85),m['dl']+(1.05 if not ring else ring),m['lift'])
    p.poly(ru+rd[::-1],LIPL,alpha=240,soft=0.1)
    p.poly(shape,M_IN)
    inner=p.mask_poly(shape)
    # teeth / tongue drawn then clipped to the opening
    t=Painter(MBOX); t.img=Image.new('RGBA',p.img.size,(0,0,0,0))
    tu=m.get('tu',0)
    if tu: 
        top=[(x,y) for x,y in up]; bot=[(x,y+tu) for x,y in up]
        t.poly(top+bot[::-1],TEETH); t.stroke([(x,y+tu) for x,y in up],[0.1]*len(up),(205,195,185),alpha=150)
    tl=m.get('tl',0)
    if tl:
        bot=[(x,y) for x,y in dn]; top=[(x,y-tl) for x,y in dn]
        t.poly(top+bot[::-1],TEETH)
    tg=m.get('tongue',0)
    if tg:
        cy=MC[1]+m['dl']*0.62; rx=m['a']*0.62; ry=max(0.3,m['dl']*0.5*tg+0.35)
        if m.get('tip'): cy=MC[1]+m['dl']*0.3; rx=m['a']*0.5
        t.ellipse(MC[0],cy+ry*0.45,rx,ry,TONGUE); t.ellipse(MC[0],cy+ry*0.35,rx*0.7,ry*0.45,(216,120,120),alpha=140,soft=0.1)
    # clip teeth/tongue to opening
    from PIL import ImageChops
    ta=ImageChops.multiply(t.img.getchannel('A'),inner); t.img.putalpha(ta)
    p.img=Image.alpha_composite(p.img,t.img)
    if m.get('fv'):
        # lower lip over teeth bottom
        lb=[(x,y-0.25) for x,y in dn]; lb2=[(x,y+0.95) for x,y in dn]
        p.poly(lb+lb2[::-1],LIPL)
    # lip outline
    p.stroke(up,[0.3]*len(up),LIPLINE,alpha=200); 
    p.stroke(dn,[0.26]*len(dn),LIPLINE,alpha=140)
    return p.finish()
