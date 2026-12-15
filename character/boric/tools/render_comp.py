import json, sys
from PIL import Image, ImageDraw
CW,CH=1080,1920
comp=json.load(open('/home/claude/rig/composition.json')); L={l['id']:l for l in comp['layers']}
cache={}
def img(l):
    if l['url'] not in cache: cache[l['url']]=Image.open('/home/claude/rig/'+l['url']).convert('RGBA')
    return cache[l['url']]
def render(visible,offs=None):
    offs=offs or {}
    c=Image.new('RGBA',(CW,CH),(0,0,0,0))
    for l in sorted([L[i] for i in visible],key=lambda l:l['z']):
        im=img(l); x=round(l['x']/100*CW)+offs.get(l['id'],(0,0))[0]; y=round(l['y']/100*CH)+offs.get(l['id'],(0,0))[1]
        if im.size==(CW,CH): c.alpha_composite(im)
        else: c.alpha_composite(im,(x,y))
    return c
def state(brow='neutral',eyes='open',mouth='rest',gaze=(0,0)):
    v=['boric-body-body-main','boric-face-face-base']
    offs={}
    for s in ('left','right'):
        v+= [f'boric-eyes-eye-{s}-open',f'boric-pupils-pupil-{s}-center',f'boric-highlights-highlight-{s}-lit',f'boric-fx-eye-frame-{s}',f'boric-brows-brow-{s}-{brow}']
        for k in (f'boric-pupils-pupil-{s}-center',f'boric-highlights-highlight-{s}-lit'): offs[k]=(round(gaze[0]*3.2),round(gaze[1]*3.2))
        if eyes in('half','closed'): v.append(f'boric-eyelids-eyelid-{s}-{eyes}')
    v.append(f'boric-mouth-mouth-{mouth}')
    return v,offs
def head(c,z=3):
    cr=c.crop((int(242+62*3.2),int(30+34*3.2),int(242+124*3.2),int(30+92*3.2)))
    b=Image.new('RGBA',cr.size,(38,44,58,255)); b.alpha_composite(cr); return b.resize((cr.width*z,cr.height*z),Image.LANCZOS)
