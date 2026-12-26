"""Drums: peak, loudness, the note it settles on, how fast it falls, how much is low, hard against soft, does it cut out, nearest twin. python3 lab/drums.py drums-1"""
import sys,json,numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'lab');import analyse as A,evolve as E
SR=48000;RD=sys.argv[1] if len(sys.argv)>1 else ''
def one(k):
    x=A.load(f"lab/out/{RD}-{k['n']:02d}-dhit.f32");m=x.mean(1);h=m[:SR];e=np.sqrt(np.convolve(h**2,np.ones(240)/240,'same')+1e-14);d=20*np.log10(e/e.max())
    f=lambda th:int(np.where(d>th)[0][-1]*1000/SR)
    w=h[int(.03*SR):int(.16*SR)];n=2**17;P=np.abs(np.fft.rfft(w*np.hanning(len(w)),n));q=np.arange(len(P))*SR/n;lo=(q>30)&(q<700)
    W=np.abs(np.fft.rfft(h))**2;Q=np.fft.rfftfreq(len(h),1/SR);low=W[Q<120].sum()/W.sum();sub=W[Q<30].sum()/W.sum()
    V=np.concatenate([np.maximum(E.bands(x[int(a*SR):int(b*SR)]),-45)/s for a,b,s in((0,.03,1),(.03,.1,1),(.1,.3,1.5))])
    so,ha=np.maximum(E.bands(x[SR:SR+9600]),-40),np.maximum(E.bands(x[:9600]),-40)
    # slaps in the first 60ms
    ee=np.sqrt(np.convolve(h[:3400]**2,np.ones(96)/96,'same'));pk=sum(1 for i in range(100,3300) if ee[i]==ee[max(0,i-150):i+150].max() and ee[i]>.25*ee.max())
    return dict(a=k['arch'],kind=k['kind'],pk=round(float(abs(x).max()),2),lufs=round(A.lufs(x),1),note=round(float(q[lo][P[lo].argmax()])),t20=f(-20),t40=f(-40),low=round(100*low),sub=round(100*sub),cent=round(A.cent(m)),vel=round(float(np.abs(so-ha).mean()),1),slaps=pk,dc=round(float(abs(m.mean())),4),vec=V)
if __name__=='__main__':
    K=json.load(open(f'lab/out/{RD}-key.json'))
    with ProcessPoolExecutor(6) as ex:R=list(ex.map(one,K))
    V=np.array([r['vec'] for r in R]);D=np.linalg.norm(V[:,None]-V[None],axis=2)/np.sqrt(V.shape[1]);np.fill_diagonal(D,99)
    print('name | nearest | peak | lufs | Hz | ms to -20, -40 | % under 120, under 30 | centre | soft-hard | slaps | dc')
    for i in sorted(range(len(R)),key=lambda i:(R[i]['kind'],D[i].min())):
        r=R[i];print(f"{r['kind']} {r['a']:13s}{R[int(D[i].argmin())]['a']:13s}{D[i].min():5.1f} {r['pk']:.2f} {r['lufs']:6.1f} {r['note']:4d} {r['t20']:4d} {r['t40']:4d} {r['low']:3d} {r['sub']:2d} {r['cent']:5d} {r['vel']:4.1f} {r['slaps']} {r['dc']}")
