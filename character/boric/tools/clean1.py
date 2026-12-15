import sys; sys.path.insert(0,'/home/claude')
from rig1 import *
C=to_canvas('/mnt/user-data/uploads/45c92ecd_pose1.png')
RGB=C[...,:3].copy()
def lum(a): return 0.299*a[...,0]+0.587*a[...,1]+0.114*a[...,2]

# ---------- brows: extract + remove ----------
def brow_region(x0,x1,y0,y1): return poly_mask([(x0,y0),(x1,y0),(x1,y1),(x1-0.2,y1),(x0,y1)])
BR={'L':(74.8,90.2,40.8,45.5),'R':(97.5,113.0,40.8,45.5)}
brow_alpha={}; 
L_img=lum(RGB.astype(np.float32))
for k,(x0,x1,y0,y1) in BR.items():
    reg=brow_region(x0,x1,y0,y1)>0
    # skin baseline = median lum above region
    ax,ay=P(x0,y0-2.0); bx,by=P(x1,y0-0.5)
    skin=np.median(RGB[int(ay):int(by),int(ax):int(bx)].reshape(-1,3),0)
    sl=0.299*skin[0]+0.587*skin[1]+0.114*skin[2]
    bl=70.0
    al=np.clip((sl-L_img)/(sl-bl),0,1)
    al=np.where(reg,al,0)
    # soft fade at bottom boundary (frame) 
    brow_alpha[k]=(al, skin)
    print(k,'skin',skin)
np.save('brow_alpha_L.npy',brow_alpha['L'][0]); np.save('brow_alpha_R.npy',brow_alpha['R'][0])
# visualize alpha
vis=np.maximum(brow_alpha['L'][0],brow_alpha['R'][0])
x0,y0=P(70,38); x1,y1=P(118,50)
Image.fromarray((vis[int(y0):int(y1),int(x0):int(x1)]*255).astype(np.uint8)).resize((int((x1-x0)*3),int((y1-y0)*3))).save('brow_alpha_vis.png')
