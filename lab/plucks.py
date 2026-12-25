"""Plucks: loudness, notes right, how long it rings, soft against hard, nearest twin, here and against other rounds. python3 lab/plucks.py <round> [other rounds, as keys-5:kheld,ktune]"""
import sys,json,numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'lab');import analyse as A,texture as T,evolve as E
SR=48000;RD=sys.argv[1] if len(sys.argv)>1 else '';LN=('parp','pmel','pstab')
def db(x,t,w):return 10*np.log10((x[int(t*SR):int((t+w)*SR)]**2).mean()+1e-12)
def f0(m,t,near,w=.1):
    n=2**18;y=m[int(t*SR):int((t+w)*SR)];S=np.abs(np.fft.rfft(y*np.hanning(len(y)),n));f=np.arange(len(S))*SR/n;c=np.arange(-250,251,5);g=near*2**(c/1200)
    s=sum(np.interp(g*h,f,S)/np.sqrt(h) for h in(1,2,3,4,5,6));return int(c[int(s.argmax())])
def one(k):
    X={l:A.load(f"lab/out/{RD}-{k['n']:02d}-{l}.f32") for l in LN};x=X['pmel'];m=x.mean(1)
    # the tune: 64 hard at .75s then nothing until 2s; 62 soft at 2s
    hz=lambda n:261.63*2**((n-48)/12);e=np.array([db(x,.75+i*.02,.03) for i in range(60)]);p=int(e.argmax());dn=np.where(e[p:]<e[p]-20)[0]
    so,ha=E.bands(x[int(2*SR):int(2.2*SR)]),E.bands(x[int(.75*SR):int(.95*SR)])
    in_=[E.bands(x[int((.75+t)*SR):int((.75+t+.09)*SR)]) for t in(0,.12,.3,.55)];ch=np.abs(np.maximum(in_[0],-40)-np.maximum(in_[1],-40)).mean(),np.abs(np.maximum(in_[1],-40)-np.maximum(in_[3],-40)).mean()
    w=(x[:,0]-x[:,1])/2
    return dict(a=k['arch'],lufs=[round(A.lufs(X[l]),1) for l in LN],tune=[f0(m,.83,hz(64)),f0(m,2.58,hz(57))],ring=int(dn[0]*20) if len(dn) else 999,change=[round(float(c),1) for c in ch],vel=round(float(np.abs(np.maximum(so,-40)-np.maximum(ha,-40)).mean()),1),
      louder=round(float(db(x,.75,.2)-db(x,2,.2)),1),cent=round(A.cent(X['parp'].mean(1))),wide=round(float(10*np.log10((w**2).mean()/(m**2).mean()+1e-9))),pk=round(max(float(abs(v).max()) for v in X.values()),2),vec=np.concatenate([T.feat(X[l]) for l in('parp','pmel')]))
if __name__=='__main__':
    K=json.load(open(f'lab/out/{RD}-key.json'))
    with ProcessPoolExecutor(6) as ex:R=list(ex.map(one,K))
    V=np.array([r['vec'] for r in R]);D=np.linalg.norm(V[:,None]-V[None],axis=2);np.fill_diagonal(D,99)
    print('name | nearest | lufs | cents off, two notes | ms to -20dB | change early, late | soft to hard change, louder | centre | width | peak')
    for i in np.argsort(D.min(1)):
        r=R[i];print(f"{r['a']:16s} {R[int(D[i].argmin())]['a']:15s}{D[i].min():5.1f} {r['lufs']} {r['tune']} {r['ring']:4d} {r['change']} {r['vel']:4.1f} {r['louder']:4.1f} {r['cent']:5d} {r['wide']:3d} {r['pk']:.2f}")
    print('typical',round(float(np.median(D[D<90])),1))
