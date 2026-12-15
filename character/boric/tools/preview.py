import sys; sys.path.insert(0,'/home/claude')
from parts import *
cur=np.load('/home/claude/cur_clean.npy')
Cfull=to_canvas('/mnt/user-data/uploads/45c92ecd_pose1.png')
base=Image.fromarray(np.concatenate([cur.clip(0,255),Cfull[...,3:].astype(np.float32)],-1).astype(np.uint8),'RGBA')
_cache={}
def get(fn,*a):
    k=(fn.__name__,)+a
    if k not in _cache: _cache[k]=fn(*a)
    return _cache[k]
def paste(canvas,part,dx=0,dy=0):
    im,pos=part; canvas.alpha_composite(im,(pos[0]+int(round(dx)),pos[1]+int(round(dy))))
def render(brow_pose='neutral',eyes='open',mouth_name='rest',gaze=(0,0),bg=True):
    c=base.copy()
    for side in 'LR':
        paste(c,get(eye_white,side))
        paste(c,get(pupil,side),gaze[0]*S,gaze[1]*S); paste(c,get(highlight,side),gaze[0]*S,gaze[1]*S)
        paste(c,get(eye_frame,side))
        if eyes=='half': paste(c,get(lid_cover,side,0.5))
        if eyes=='closed': paste(c,get(lid_cover,side,1.0))
        if eyes=='wide': pass
        paste(c,get(brow,side,brow_pose))
    paste(c,get(mouth,mouth_name))
    return c
def headcrop(c,z=2):
    x0,y0=P(62,34); x1,y1=P(124,92)
    cr=c.crop((int(x0),int(y0),int(x1),int(y1)))
    b=Image.new('RGBA',cr.size,(60,66,80,255)); b.alpha_composite(cr)
    return b.resize((cr.width*z,cr.height*z),Image.LANCZOS)
if __name__=='__main__':
    states=[('neutral','open','rest',(0,0)),('raised','open','a',(0,0)),('furrowed','half','e',(0.6,0)),('sad','open','frown',(0,0.4)),
            ('neutral','closed','smile',(0,0)),('raised','open','o',(0,0)),('neutral','open','fv',(0,0)),('neutral','open','l',(-0.6,0))]
    tiles=[headcrop(render(*s)) for s in states]
    W=tiles[0].width; H=tiles[0].height
    sheet=Image.new('RGBA',(W*4,H*2))
    for i,t in enumerate(tiles): sheet.paste(t,((i%4)*W,(i//4)*H))
    sheet.save('/home/claude/prev_states.png'); print(sheet.size)
