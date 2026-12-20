import sys,json,numpy as np
from PIL import Image
from collections import deque
def cle(a):
  R,G,B=a[...,0],a[...,1],a[...,2]
  bord=np.concatenate([a[:6].reshape(-1,3),a[-6:].reshape(-1,3),a[:,:6].reshape(-1,3),a[:,-6:].reshape(-1,3)])
  bg=np.median(bord,axis=0)
  sat=lambda R,G,B:(np.minimum(R,B)-G)/np.maximum(np.maximum(R,B),1)
  sbg=sat(*bg);hbg=bg[0]/(bg[0]+bg[2]);t=sat(R,G,B)/sbg;hue=R/np.maximum(R+B,1)
  al=np.clip((0.8-t)/0.4,0,1);al=np.where(np.abs(hue-hbg)>0.12,1.0,al);al=np.where(np.maximum(R,B)<25,1.0,al)
  v=np.maximum(R,B)/max(bg[0],bg[2]);kb=np.clip(v,0,1)[...,None]*bg;aa=np.maximum(al,0.2)[...,None]
  rgb=np.where((al<1)[...,None],np.clip((a-(1-aa)*kb)/aa,0,255),a)
  sh=np.clip((1-v)*1.1,0,0.45)*(1-al)
  out=np.dstack([np.where((al<0.5)[...,None],np.array([22,26,20],np.float32),rgb),np.maximum(al,sh)*255])
  return out,al
def composants(m,f=4):
  h,w=m.shape;s=m[:h//f*f,:w//f*f].reshape(h//f,f,w//f,f).max(axis=(1,3));lab=np.zeros(s.shape,int);n=0;res=[]
  for y in range(s.shape[0]):
    for x in range(s.shape[1]):
      if s[y,x] and not lab[y,x]:
        n+=1;q=deque([(y,x)]);lab[y,x]=n;b=[x,y,x,y];c=0
        while q:
          cy,cx=q.popleft();c+=1;b=[min(b[0],cx),min(b[1],cy),max(b[2],cx),max(b[3],cy)]
          for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=cy+dy,cx+dx
            if 0<=ny<s.shape[0] and 0<=nx<s.shape[1] and s[ny,nx] and not lab[ny,nx]:lab[ny,nx]=n;q.append((ny,nx))
        if c>60:res.append((b[0]*f,b[1]*f,(b[2]+1)*f,(b[3]+1)*f,c))
  return res
if __name__=='__main__':
  for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32);out,al=cle(a)
    cs=composants(out[...,3]>25);print(f,[c[:4] for c in sorted(cs,key=lambda c:(c[0]))])
