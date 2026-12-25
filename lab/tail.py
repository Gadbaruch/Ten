import sys,json,numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'lab');import analyse as A
RD=sys.argv[1]
def one(k):
    h=A.load(f"lab/out/{RD}-{k['n']:02d}-cheld.f32");e=np.array([np.sqrt((h[i:i+480]**2).mean()) for i in range(0,len(h)-480,480)]);d=20*np.log10(e+1e-7)
    off=int(15.7*.5*100);ref=d[off-30:off].max();t=d[off:]-ref
    f=lambda x:next((round(i*.01,2) for i in range(len(t)) if t[i:i+20].max()<x),9.9)
    on=d[0:200];pk=on[:15].max();body=np.median(d[60:170])
    rise=next(i for i in range(200) if on[i]>body-6)*10
    return k['arch'],f(-20),f(-40),round(float(pk-body),1),rise
if __name__=='__main__':
    K=json.load(open(f'lab/out/{RD}-key.json'));V={}
    try:V={v['arch']:v.get('v') for v in json.load(open(f'lab/picks/{RD}.json'))['picks'].values()}
    except Exception:pass
    with ProcessPoolExecutor(6) as ex:R=sorted(ex.map(one,K),key=lambda r:r[1])
    print('name, s to -20dB, s to -40dB, front over body dB, ms to body')
    for r in R:print(*r,V.get(r[0],''))
