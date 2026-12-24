#!/usr/bin/env python3
"""Reads rendered f32 files, measures them, names faults. Usage: analyse.py <prefix|all>"""
import sys, os, json, glob
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import bilinear, lfilter, resample_poly
SR = 48000; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
BANDS = np.geomspace(30, 16000, 25)
def load(f): return np.fromfile(f, dtype=np.float32).reshape(-1, 2)
def kw(x):
    import math
    db, f0, Q = 3.999843853973347, 1681.974450955533, 0.7071752369554196
    K = math.tan(math.pi*f0/SR); Vh = 10**(db/20); Vb = Vh**0.4996667741545416; a0 = 1+K/Q+K*K
    x = lfilter([(Vh+Vb*K/Q+K*K)/a0, 2*(K*K-Vh)/a0, (Vh-Vb*K/Q+K*K)/a0], [1, 2*(K*K-1)/a0, (1-K/Q+K*K)/a0], x, axis=0)
    f0, Q = 38.13547087602444, 0.5003270373238773; K = math.tan(math.pi*f0/SR); a0 = 1+K/Q+K*K
    return lfilter([1, -2, 1], [1, 2*(K*K-1)/a0, (1-K/Q+K*K)/a0], x, axis=0)
def lufs(x):
    y = kw(x); n = int(.4*SR); h = n//4
    p = np.array([(y[i:i+n]**2).mean(0).sum() for i in range(0, max(1, len(y)-n), h)])
    L = -0.691+10*np.log10(p+1e-12); g = p[L > -70]
    if not len(g): return -99.
    t = -0.691+10*np.log10(g.mean())-10; g2 = p[L > max(-70, t)]
    return float(-0.691+10*np.log10(g2.mean())) if len(g2) else -99.
def spec(m):
    n = 32768; w = m[:n]*np.hanning(min(len(m), n))
    return np.fft.rfftfreq(n, 1/SR), np.abs(np.fft.rfft(w, n))
def cent(m):
    f, a = spec(m); k = f > 20; return float((f[k]*a[k]).sum()/(a[k].sum()+1e-12))
def finish(x):
    """what round 1 lacked. width above 300Hz and below 120 (side against mid, dB), what is left 90ms
    after a note ends, and FIFTH: a second pitch in one key, energy at 1.5, 2.5 or 0.5 of the root (dB)"""
    m, d = x.mean(1), (x[:, 0]-x[:, 1])/2; f, a = spec(m[int(.92*SR):]); _, b = spec(d[int(.92*SR):])
    q = lambda v, lo, hi: np.sqrt((v[(f >= lo) & (f < hi)]**2).sum())+1e-9; db = lambda u, v: round(float(20*np.log10(u/v)), 1)
    fi = -99.
    for t, midi in ((.8, 48), (1.6, 36), (2.4, 60)):
        ff, aa = spec(m[int((t+.12)*SR):int((t+.5)*SR)]); r = 440*2**((midi-69)/12)/2; g = lambda h: aa[(ff > r*h-5) & (ff < r*h+5)].max()
        if midi != 36: fi = max(fi, db(max(g(.5), g(1.5), g(2.5)), max(g(1), g(2), g(3))+1e-9))
    e = lambda t: np.sqrt((x[int(t*SR):int((t+.06)*SR)]**2).mean())+1e-9
    return {'wide': db(q(b, 300, 9000), q(a, 300, 9000)), 'widelow': db(q(b, 25, 120), q(a, 25, 120)), 'tail': db(e(1.45), e(1.1)), 'fifth': fi}
def test(path):
    K = 12 if path.endswith('-ktest.f32') else 0; path0 = path
    x = load(path); m = x.mean(1); r = {'id': os.path.basename(path).rsplit('-', 1)[0]}
    if not np.isfinite(x).all(): r['bad'] = ['NAN']; return r
    seg = [x[int(t*SR):int((t+.72)*SR)] for t in (0, .8, 1.6, 2.4)]          # soft C3, hard C3, C2, C4
    r['lufs'] = lufs(x); r['peak'] = float(np.abs(x).max()); L = [10*np.log10((kw(s)**2).mean(0).sum()+1e-12) for s in seg]
    r['lv'] = [round(float(v), 1) for v in L]
    f, a = spec(seg[1].mean(1)); e = a**2; tot = e[f > 20].sum()+1e-15
    r['sub'] = float(e[(f > 20) & (f < 120)].sum()/tot); r['cent'] = cent(seg[1].mean(1)); r['softc'] = cent(seg[0].mean(1))
    # is it in tune with what was played: energy sitting on multiples of half the octave-down root
    cents = []
    for s, midi in ((seg[1], 48+K), (seg[3], 60+K)):
        ff, aa = spec(s.mean(1)[int(.12*SR):int(.5*SR)]); k = (ff > 28) & (ff < (2400 if K else 1200)); pk = ff[k][np.argmax(aa[k])]
        root = 440*2**((midi-69)/12)/4; h = max(1, round(pk/root)); cents.append(0 if abs(pk-h*root) < 3 else abs(1200*np.log2(pk/(h*root))))   # 3Hz is what this window can tell apart
    r['tune'] = round(max(cents), 0)
    side = ((x[:, 0]-x[:, 1])/2); fs, sa = spec(side[int(.8*SR):]); fm, ma = spec(m[int(.8*SR):])
    r['lowside'] = float(np.sqrt((sa[fs < 120]**2).sum()/((ma[fm < 120]**2).sum()+1e-12)))
    b = []
    for s in (seg[0], seg[1], seg[1][int(.3*SR):], seg[2]):
        ff, aa = spec(s.mean(1)); v = [np.sqrt((aa[(ff >= lo) & (ff < hi)]**2).sum()) for lo, hi in zip(BANDS, BANDS[1:])]
        v = 20*np.log10(np.array(v)+1e-5); b.append(np.maximum(v-v.max(), -50))
    env = [np.sqrt((s**2).mean()) for s in np.array_split(seg[1], 9)]; env = 20*np.log10(np.array(env)/max(env)+1e-3)
    r['vec'] = [round(float(v), 1) for v in np.concatenate(b+[np.maximum(env, -40)*1.6])]
    r['move'] = float(np.abs(b[1]-b[2]).mean()); r['dyn'] = r['cent']/max(r['softc'], 1)
    bad = []
    if r['peak'] < .03 or r['lufs'] < -45: bad.append('SILENT')
    if r['peak'] > 1.6: bad.append('HOT')
    if min(L[1:]) < L[1]-14 or max(L[1:]) > L[1]+9: bad.append('UNEVEN')       # a key that disappears or jumps out
    if L[1]-L[0] < 1.5 and not r['dyn'] > 1.15: bad.append('NO-VEL')
    if L[1]-L[0] > 26: bad.append('SOFT-GONE')
    if not K and r['sub'] < .12: bad.append('THIN')
    if r['cent'] > (4500 if K else 2600): bad.append('FIZZ')
    if r['tune'] > 45: bad.append('OUT-OF-TUNE')
    if not K and r['lowside'] > .35: bad.append('WIDE-LOW')
    if abs(m.mean()) > .02: bad.append('DC')
    r.update(finish(x))
    if not K and r['fifth'] > -20: bad.append('FIFTH')
    r['bad'] = bad; return r
if __name__ == '__main__':
    pre = sys.argv[1] if len(sys.argv) > 1 else 'all'
    fs = sorted(glob.glob(os.path.join(OUT, ('' if pre == 'all' else pre)+'*test.f32')))
    with ProcessPoolExecutor(6) as ex: rs = list(ex.map(test, fs))
    for r in rs if len(rs) < 40 else []:
        print(f"{r['id']:14}", *(f"{k} {r.get(k,0):7.2f}" for k in ('lufs', 'peak', 'sub', 'cent', 'tune', 'lowside', 'move', 'dyn')), r.get('lv'), ' '.join(r['bad']))
    json.dump(rs, open(os.path.join(OUT, 'measure-'+pre+'.json'), 'w'))
    print(len(rs), 'measured,', sum(1 for r in rs if not r['bad']), 'clean')
