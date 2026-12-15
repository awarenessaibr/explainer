import sys, os, json, shutil; sys.path.insert(0,'/home/claude')
from parts import *
import preview as pv
OUT='/home/claude/rig/assets'; os.makedirs(OUT,exist_ok=True)
cur=np.load('/home/claude/cur_clean.npy'); Cfull=pv.Cfull
alpha=Cfull[...,3]
clean=np.concatenate([cur.clip(0,255),alpha[...,None].astype(np.float32)],-1).astype(np.uint8)
# ---------- head/body split ----------
cut=[(30,0),(150,0),(150,77),(118,78),(115,82),(113.5,86),(110.5,90.3),(105.5,93.2),(100,94.6),(95,95.0),(90,94.6),(84.5,93.0),(80.5,90.4),(77.5,86.5),(75.5,82),(72,78.5),(30,77)]
H=(poly_mask(cut,blur=0.6)).astype(np.float32)/255
head=clean.copy(); head[...,3]=(alpha*H).astype(np.uint8)
body=clean.copy(); body[...,3]=(alpha*(1-H)).astype(np.uint8)
# neck stub under beard: extend neck pixels upward inside H
stub=np.zeros_like(H)
x0=int(P(81,0)[0]); x1=int(P(109,0)[0]); ytop=int(P(0,80)[1])
for x in range(x0,x1):
    col=np.where((H[:,x]<0.5)&(alpha[:,x]>200))[0]
    col=col[col>P(0,88)[1]]
    if len(col)==0: continue
    yb=col.min()                      # first body pixel under beard
    src=clean[yb+int(2*S),x,:3].astype(np.float32)*0.88
    for y in range(ytop,yb):
        if H[y,x]>=0.5: body[y,x,:3]=src.clip(0,255).astype(np.uint8); body[y,x,3]=255
Image.fromarray(head,'RGBA').save(f'{OUT}/face-base.png'); Image.fromarray(body,'RGBA').save(f'{OUT}/body-pose1.png')
# reference for registration
ref=Image.fromarray(Cfull,'RGBA'); ref.save('/home/claude/rig/reference.png')
# ---------- parts ----------
manifest={}
def save(name,part,kind,group,variant,z):
    im,(x,y)=part; fn=f'{name}.png'; im.save(f'{OUT}/{fn}')
    manifest[name]=dict(file=fn,x=x,y=y,w=im.width,h=im.height,x_pct=round(x/CW*100,3),y_pct=round(y/CH*100,3),w_pct=round(im.width/CW*100,3),h_pct=round(im.height/CH*100,3),part=kind,group=group,variant=variant,z=z)
sides={'L':'left','R':'right'}
for s,n in sides.items():
    save(f'eye-white-{n}',eye_white(s),'eyes',f'eye-{n}','open',21+ (0 if s=='L' else 10))
    save(f'pupil-{n}',pupil(s),'pupils',f'pupil-{n}','center',22+(0 if s=='L' else 10))
    save(f'eye-highlight-{n}',highlight(s),'highlights',f'highlight-{n}','lit',23+(0 if s=='L' else 10))
    save(f'eye-frame-{n}',eye_frame(s),'fx',f'eye-frame-{n}','static',27)
    save(f'eyelid-half-{n}',lid_cover(s,0.5),'eyelids',f'eyelid-{n}','half',28)
    save(f'eyelid-closed-{n}',lid_cover(s,1.0),'eyelids',f'eyelid-{n}','closed',29)
    for pose in BPOSE:
        save(f'brow-{n}-{pose}',brow(s,pose),'brows',f'brow-{n}',pose,{'neutral':50,'raised':51,'furrowed':52,'sad':53}[pose])
for i,v in enumerate(MOUTHS):
    save(f'mouth-{v}',mouth(v),'mouth','mouth',v,19+i*0.01)
json.dump(manifest,open(f'{OUT}/manifest.json','w'),indent=1)
print(len(manifest),'parts')
