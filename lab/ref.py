#!/usr/bin/env python3
"""ref.py <folder of samples> <round> : a round next to real produced basses, statistics only. Bands in dB of the whole, sides against mid, front, crest"""
import os,glob,random,subprocess,sys,json,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import butter,sosfilt
SR=48000; B=[(20,120),(120,300),(300,800),(800,2000),(2000,5000),(5000,10000),(10000,18000)]
def ana(x):
    m=x.mean(1);d=(x[:,0]-x[:,1])/2
    if len(m)<.35*SR or np.abs(m).max()<.02:return None
    on=np.argmax(np.abs(m)>.1*np.abs(m).max()); x=x[on:on+int(1.0*SR)];m=x.mean(1);d=(x[:,0]-x[:,1])/2
    n=len(m);q=np.fft.rfftfreq(n,1/SR);w=np.hanning(n);M=np.abs(np.fft.rfft(m*w))**2;D=np.abs(np.fft.rfft(d*w))**2;T=(M+D)[q>20].sum()
    if M[(q>20)&(q<150)].sum()/T<.1:return None
    b=[10*np.log10((M+D)[(q>=l)&(q<h)].sum()/T+1e-9) for l,h in B]
    wd=[10*np.log10((D[(q>=l)&(q<h)].sum()+1e-12)/(M[(q>=l)&(q<h)].sum()+1e-12)) for l,h in((20,120),(300,2000),(2000,10000))]
    y=sosfilt(butter(4,300,'hp',fs=SR,output='sos'),m); k=int(.02*SR)
    e=np.array([np.sqrt((y[i:i+k]**2).mean()) for i in range(0,len(y)-k,k)])+1e-7
    fr=20*np.log10(e[:3].max()/np.sqrt((e[6:20]**2).mean()))
    cr=20*np.log10(np.abs(m).max()/m.std())
    return b+[max(v,-90) for v in wd]+[fr,cr]
def rd(f):
    try:
        if f.endswith('.f32'):x=np.fromfile(f,'f4').reshape(-1,2)
        else:x=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-t','2.5','-i',f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True,timeout=20).stdout,'f4').reshape(-1,2)
        return ana(x.astype(float))
    except Exception:return None
if __name__=='__main__':
    L=[f for e in('wav','aif','aiff','flac') for f in glob.glob(sys.argv[1]+'/**/*[bB]ass*.'+e,recursive=True)]
    L=[f for f in sorted(set(L)) if not any(z in f.lower() for z in('kick','drum','loop','bpm','bassoon','upright','acoustic','slap','double'))]; random.Random(1).shuffle(L); L=sorted(L[:700])
    K={k['n']:k for k in json.load(open('lab/out/'+sys.argv[2]+'-key.json'))}; P=json.load(open('lab/out/picks-'+sys.argv[2]+'.json'))['picks']
    ours=[f'lab/out/{sys.argv[2]}-{n:02d}-long.f32' for n in K if K[n]['src']=='new']; star=[f'lab/out/{sys.argv[2]}-{n:02d}-long.f32' for n in K if P.get(str(n),{}).get('v')=='star']
    with ProcessPoolExecutor(6) as ex: R=[r for r in ex.map(rd,L) if r]; O=[r for r in ex.map(rd,ours) if r]; T=[r for r in ex.map(rd,star) if r]
    N=['20-120','120-300','300-800','800-2k','2-5k','5-10k','10-18k','side low','side mid','side high','front','crest']
    print(len(L),'found',len(R),'usable refs;',len(O),'ours')
    R=np.array(R);O=np.array(O);T=np.array(T)
    for i,n in enumerate(N):print(f'{n:10s} refs 25/50/75 {np.percentile(R[:,i],25):6.1f} {np.median(R[:,i]):6.1f} {np.percentile(R[:,i],75):6.1f} | ours {np.median(O[:,i]):6.1f} | stars {np.round(T[:,i],1) if len(T) else '-'}')
    st=R[R[:,8]>-40]; print('refs with any width',len(st),'of',len(R),'their side mid/high',np.round(np.median(st[:,8:10],0),1),'low',round(float(np.median(st[:,7])),1))
