#!/usr/bin/env python3
"""Reads a song's separate parts, says how they sit, and writes the faders that put them where the song asks.
songmix.py <tag> <mix in.json or -> <mix out.json> ids..."""
import sys, os, json, subprocess, numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import analyse as A
from scipy.signal import welch
O = A.OUT+'/'; SR = 48000; B = [(25, 60), (60, 120), (120, 250), (250, 500), (500, 2000), (2000, 6000), (6000, 16000)]; BN = 'sub low lowmid mid upper pres air'.split()
R = json.loads(subprocess.run(['node', '-e', "global.LAB={};require('./lab/songs1.js');try{require('./lab/songs2.js')}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e};console.log(JSON.stringify(Object.fromEntries(LAB.songs.map(s=>[s.id,s]))))"], capture_output=True, text=True, check=True, cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).stdout)
def bands(x):
    f, p = welch(x, SR, nperseg=16384); return [10*np.log10(p[(f >= a) & (f < b)].sum()*f[1]+1e-14) for a, b in B]
def stem(a):
    f = O+a; x = np.fromfile(f, np.float32); y = np.repeat(x[:, None], 2, 1); f2, p = welch(x, SR, nperseg=32768); k = (f2 > 24) & (f2 < 400)
    return A.lufs(y), float(np.abs(x).max()), bands(x), float(f2[k][np.argmax(p[k])]), float((np.abs(x) > 1e-3).mean())
if __name__ == '__main__':
    tag, inn, out, ids = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]; M = json.load(open(inn)) if inn != '-' else {}
    J = [f'song-{i}-{tag}-s{c}.f32' for i in ids for c in range(1, 10)]
    with ProcessPoolExecutor(8) as p: D = dict(zip(J, p.map(stem, J)))
    for i in ids:
        s = R[i]; L = {c: D[f'song-{i}-{tag}-s{c}.f32'] for c in range(1, 10)}; old = M.get(i, {}); new = {**{k: v for k, v in old.items() if not k.isdigit()}}
        x = A.load(O+f'song-{i}-{tag}-mix.f32'); mb = bands(x.mean(1)); K = L[1][0]; hot = 10*np.log10(sum(10**(v[0]/10) for v in L.values()))
        print(f"\n{i}  mix {A.lufs(x):.1f} LUFS, peak {20*np.log10(np.abs(x).max()):.1f}  bands", ' '.join(f'{n}{v-max(mb):.0f}' for n, v in zip(BN, mb)), ' side', round(20*np.log10((x[:, 0]-x[:, 1]).std()/(x.sum(1)).std()), 1))
        for c in range(1, 10):
            o = s['ch'][str(c)]; l, pk, b, f0, act = L[c]; off = l-K; d = o['r']-off; g = old.get(str(c), {}).get('g', 1)
            new[str(c)] = {**old.get(str(c), {}), 'g': round(float(np.clip(g*10**(d/20), .01, 12)), 3)} if act > .002 else {'g': g}
            print(f"  {c} {o['p']:13} {off:+6.1f} wants {o['r']:+4} -> x{new[str(c)]['g']:<6} peak {20*np.log10(pk+1e-9):5.1f}  f0 {f0:4.0f}  "+' '.join(f'{v-max(b):4.0f}' for v in b))
        t = -19-(K+20*np.log10(new["1"]["g"]/old.get("1", {}).get("g", 1))); [new[str(c)].__setitem__('g', round(new[str(c)]['g']*10**(t/20), 3)) for c in range(1, 10)]; M[i] = new
    json.dump(M, open(out, 'w'), indent=0)
