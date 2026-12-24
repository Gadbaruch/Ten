"""python3 lab/texture.py keys-1 keys-2 keys-3 : how alike are the sounds of these rounds. Brightness, noise, motion, decay, width; not pitch.
   Two takes of one recipe sit 1 to 2.5 apart, two instruments about 10. Under 4.2 to anything already judged: do not ship it."""
import sys,json,numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0] if '/' in __file__ else '.');import analyse as A
def feat(x):
    """texture: brightness, noise, motion, attack, decay, beating and width, on the held chord and the tune"""
    m=x.mean(1);n=2048;h=1024;F=np.array([np.abs(np.fft.rfft(m[i:i+n]*np.hanning(n)))for i in range(0,len(m)-n,h)])+1e-7;q=np.fft.rfftfreq(n,1/48000)
    P=F**2;e=P.sum(1);k=e>e.max()*1e-4;P=P[k];F=F[k];ed=np.geomspace(60,14000,15)
    B=10*np.log10(np.array([P[:,(q>=a)&(q<b)].sum(1) for a,b in zip(ed,ed[1:])])+1e-9);B-=B.max(0);B=np.maximum(B,-60)
    flat=10*np.log10(np.exp(np.log(F[:,8:300]**2).mean(1))/(F[:,8:300]**2).mean(1));L=10*np.log10(e[k]);flux=np.abs(np.diff(B,axis=1)).mean()
    d=(x[:,0]-x[:,1])/2;w=10*np.log10((d**2).mean()/(m**2).mean()+1e-6)
    return np.concatenate([B.mean(1)/8,B.std(1)/5,[flat.mean()/4,flat.std()/3,flux/1.2,L.std()/3,np.abs(np.diff(L)).mean()/1.0,max(w,-30)/6]])
if __name__=='__main__':
    V=[];N=[]
    for rd in sys.argv[1:]:
        for k in json.load(open(f'lab/out/{rd}-key.json')):
            if k['src']=='pair':continue
            V.append(np.concatenate([feat(A.load(f"lab/out/{rd}-{k['n']:02d}-{l}.f32")) for l in('kheld','ktune')]));N.append((rd[-1]+':'+k['id'][2:]))
    V=np.array(V);D=np.linalg.norm(V[:,None]-V[None],axis=2);np.fill_diagonal(D,99)
    for r in sorted({n[0] for n in N}):
        ix=[i for i,n in enumerate(N) if n[0]==r];d=D[np.ix_(ix,ix)];print('round',r,'n',len(ix),'nearest neighbour median',round(float(np.median(d.min(1))),1),'typical distance',round(float(np.median(d[d<90])),1))
    for i in np.argsort(D.min(1))[:16]:print(N[i],'~',N[int(D[i].argmin())],round(float(D[i].min()),1))
