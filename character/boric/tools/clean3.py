import sys; sys.path.insert(0,'/home/claude')
exec(open('/home/claude/clean2.py').read().split('# ---- eye removal ----')[0])
# ---- eye removal: flat skin fill sampled from lens below eye ----
def sample(x0,y0,x1,y1):
    a=P(x0,y0); b=P(x1,y1); return np.median(cur[int(a[1]):int(b[1]),int(a[0]):int(b[0])].reshape(-1,3),0)
skinL=sample(77,52.2,87,54.5); skinR=sample(99,52.2,109,54.5)
print(skinL,skinR)
emask=np.zeros(L_img.shape,np.float32)
for (cx,cy,rx,ry,sk) in [(81.8,49.1,6.4,2.9,skinL),(104.0,49.1,6.6,2.9,skinR)]:
    m=ell_mask(cx,cy,rx,ry,blur=3).astype(np.float32)/255
    m[:int(P(0,47.0)[1])]=0
    # vertical gradient: slightly darker towards top (lid shadow)
    yy=np.arange(CH)[:,None]; t=np.clip((yy-P(0,47.0)[1])/(S*4),0,1)
    shade=(0.93+0.07*t)
    fillc=sk[None,None,:]*shade[...,None]
    cur=cur*(1-m[...,None])+fillc*m[...,None]
np.save('cur_after_eyes.npy',cur)
def show(arr,box,name,z=4):
    x0,y0=P(box[0],box[1]); x1,y1=P(box[2],box[3])
    im=Image.fromarray(arr.clip(0,255).astype(np.uint8)).crop((int(x0),int(y0),int(x1),int(y1)))
    im.resize((im.width*z//2,im.height*z//2),Image.LANCZOS).save(name)
show(cur,(66,36,122,62),'clean_eyes.png')
