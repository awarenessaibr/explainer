import sys; sys.path.insert(0,'/home/claude')
exec(open('/home/claude/clean3.py').read().split("def show(")[0])
def show(arr,box,name,z=4):
    x0,y0=P(box[0],box[1]); x1,y1=P(box[2],box[3])
    im=Image.fromarray(arr.clip(0,255).astype(np.uint8)).crop((int(x0),int(y0),int(x1),int(y1)))
    im.resize((im.width*z//2,im.height*z//2),Image.LANCZOS).save(name)
a=P(90,74.0); b=P(100,76.2)
mskin=np.array([226.,172.,150.]); print('mouth skin',mskin)
# mouth removal: region under mustache, over chin patch
mm=poly_mask([(86.6,69.4),(103.4,69.4),(103.8,73.6),(86.2,73.6)],blur=2.2).astype(np.float32)/255
yy=np.arange(CH)[:,None]; t=np.clip((yy-P(0,69.4)[1])/(S*4.5),0,1)
fillc=mskin[None,None,:]*(0.80+0.20*np.clip(t*1.6,0,1))[...,None]
cur2=cur*(1-mm[...,None])+fillc*mm[...,None]
np.save('cur_clean.npy',cur2)
show(cur2,(78,56,112,84),'clean_mouth.png',z=6)
