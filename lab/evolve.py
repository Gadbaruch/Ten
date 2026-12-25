"""How much a held chord changes: its own part, first long note, early against late. python3 lab/evolve.py <round>"""
import sys,json,numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'lab');import analyse as A
RD=sys.argv[1] if len(sys.argv)>1 else ""
E=np.geomspace(60,12000,25)
def bands(x):
    w=np.abs(np.fft.rfft(x*np.hanning(len(x))[:,None],axis=0))**2;f=np.fft.rfftfreq(len(x),1/48000);w=w.sum(1)
    b=np.array([w[(f>=a)&(f<c)].sum() for a,c in zip(E[:-1],E[1:])])+1e-9;return 10*np.log10(b/b.sum())
def one(k):
    out=[k['arch']]
    for line,t in(('own',3.7),('cheld',1.75)):
        x=A.load(f"lab/out/{RD}-{k['n']:02d}-{line}.f32");w=int(.35*48000)
        S=[bands(x[int(a*48000):int(a*48000)+w]) for a in np.linspace(.15,t-.36,8)]
        m=np.maximum(np.array(S),-40);d=np.abs(m[:,None]-m[None]).mean(2);out.append(round(float(d.max()),1))
    y=x.mean(1);out.append(round(A.cent(y)));f=np.fft.rfftfreq(len(y),1/48000);w=np.abs(np.fft.rfft(y))**2
    out+=[round(float(10*np.log10(w[(f>a)&(f<b)].sum()/w.sum()))) for a,b in((200,450),(5000,16000))];return out
if __name__=='__main__':
    K=json.load(open(f'lab/out/{RD}-key.json'))
    with ProcessPoolExecutor(6) as ex:R=sorted(ex.map(one,K),key=lambda r:-r[1])
    print('name | change over the own part, over a 2s hold (dB per band) | centre Hz | 200-450Hz dB, 5-16k dB')
    for r in R:print(*r)
