import json, numpy as np
from PIL import Image
L=json.load(open('layout_raw.json')); P=L['parts']
man=json.load(open('/mnt/user-data/outputs/asset_sheet/manifest.json'))
Z={p['name']:p['z'] for p in man['parts']}
src=Image.open('/mnt/user-data/uploads/1797322778752_image.png').convert('RGB')
base=src.resize((src.width*3,src.height*3),Image.BICUBIC).convert('RGBA')
def render(names,crop=(120,60,480,500)):
    im=base.copy()
    for n in sorted(names,key=lambda n:Z[n]):
        p=P[n]; part=Image.open(f'{n}.png').convert('RGBA'); im.alpha_composite(part,(p['x'],p['y']))
    return im.crop(crop)
default=['hair-back','shirt','face-base','ear-left','ear-right','hand-left','hand-right','beard','mouth-smile',
 'eye-white-left','eye-white-right','pupil-left','eye-highlight-left','brow-left-neutral','brow-right-neutral','hair-front']
# pupils: right eye uses the same pupil/highlight shifted
def render_states():
    outs=[]
    for variant in range(4):
        im=base.copy()
        names={0:default,
         1:[n for n in default if n!='mouth-smile']+['mouth-o','brow-left-raised','brow-right-raised'],
         2:[n for n in default if n not in('mouth-smile','brow-left-neutral','brow-right-neutral')]+['mouth-frown','brow-left-sad','brow-right-sad','eyelid-half-left','eyelid-half-right'],
         3:[n for n in default if n not in('mouth-smile','brow-left-neutral','brow-right-neutral','pupil-left','eye-highlight-left')]+['mouth-mbp','brow-left-furrowed','brow-right-furrowed','eyelid-closed-left','eyelid-closed-right']}[variant]
        dx=int(363.75-298.1); order=sorted(names,key=lambda n:Z[n])
        for n in order:
            p=P[n]; part=Image.open(f'{n}.png').convert('RGBA'); im.alpha_composite(part,(p['x'],p['y']))
        for n in ('pupil-left','eye-highlight-left'):          # right-eye copies sit at z+10
            if n in names:
                p=P[n]; part=Image.open(f'{n}.png').convert('RGBA')
                im.alpha_composite(part,(p['x']+dx,p['y']))
        for n in order:
            if n.startswith('eyelid') or n.startswith('brow'):
                p=P[n]; part=Image.open(f'{n}.png').convert('RGBA'); im.alpha_composite(part,(p['x'],p['y']))
        outs.append(im.crop((150,70,480,420)))
    return outs
o=render_states()
orig=base.crop((150,70,480,420))
sheet=Image.new('RGB',(330*5,350),(60,70,100))
for i,im in enumerate([orig]+o): sheet.paste(im.convert('RGB'),(i*330,0))
sheet.save('composite_check.png')
