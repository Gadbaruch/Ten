"""Leads: loudness, notes right, late vibrato, slide, change while held, soft against hard, nearest twin. python3 lab/leads.py <round>"""
import sys,json,numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'lab');import analyse as A,texture as T,evolve as E
SR=48000;RD=sys.argv[1]
def f0(m,t,near,w=.12):
    """pitch in cents from `near`, from the strongest harmonic series close to it"""
    n=2**18;y=m[int(t*SR):int((t+w)*SR)];S=np.abs(np.fft.rfft(y*np.hanning(len(y)),n));f=np.arange(len(S))*SR/n;c=np.arange(-250,251,5);g=near*2**(c/1200)
    s=sum(np.interp(g*h,f,S)/np.sqrt(h) for h in(1,2,3,4,5,6));return c[int(s.argmax())]
def one(k):
    X={l:A.load(f"lab/out/{RD}-{k['n']:02d}-{l}.f32") for l in('ltune','lriff','lheld')};h=X['lheld'];m=h.mean(1);b=261.63*2**(9/12)
    tr=lambda a,z,w:np.array([f0(m,t,b,w) for t in np.arange(a,z,.03)]);early=tr(.12,.4,.09);late=tr(1.6,2.6,.09);st=f0(X['ltune'].mean(1),3.35,b,.25)
    d=lambda t,w=.25:20*np.log10(np.sqrt((h[int(t*SR):int((t+w)*SR)]**2).mean())+1e-9);S=[E.bands(h[int(t*SR):int((t+.3)*SR)]) for t in(.15,.6,1.2,1.8,2.4)]
    ch=max(np.abs(np.maximum(S[i],-40)-np.maximum(S[j],-40)).mean() for i in range(5) for j in range(i));so,ha=E.bands(h[int(.1*SR):int(.5*SR)]),E.bands(h[int(3.1*SR):int(3.4*SR)])
    y=m[int(1.2*SR):int(2.6*SR)];w=(h[:,0]-h[:,1])/2
    return dict(a=k['arch'],lufs=[round(A.lufs(x),1) for x in X.values()],tune=int(st),vib=(int(np.ptp(early)),int(np.ptp(late))),change=round(float(ch),1),vel=round(float(np.abs(np.maximum(so,-40)-np.maximum(ha,-40)).mean()),1),louder=round(float(d(3.1)-d(.2)),1),
      cent=round(A.cent(y)),wide=round(float(10*np.log10((w**2).mean()/(m**2).mean()+1e-9))),pk=round(max(float(abs(x).max()) for x in X.values()),2),end=round(float(d(8.4)-d(7.4))),vec=np.concatenate([T.feat(X[l]) for l in('lheld','lriff')]))
if __name__=='__main__':
    K=json.load(open(f'lab/out/{RD}-key.json'))
    with ProcessPoolExecutor(6) as ex:R=list(ex.map(one,K))
    V=np.array([r['vec'] for r in R]);D=np.linalg.norm(V[:,None]-V[None],axis=2);np.fill_diagonal(D,99)
    print('name | nearest | lufs tune riff held | cents off | vibrato early,late cents | held change | soft to hard change, louder | centre | width | peak | 0.4s after the end')
    for i in np.argsort(D.min(1)):
        r=R[i];print(f"{r['a']:15s} {R[int(D[i].argmin())]['a']:12s}{D[i].min():5.1f} {r['lufs']} {r['tune']:4d} {r['vib']} {r['change']:4.1f} {r['vel']:4.1f} {r['louder']:4.1f} {r['cent']:5d} {r['wide']:3d} {r['pk']:.2f} {r['end']}")
    print('typical',round(float(np.median(D[D<90])),1))
