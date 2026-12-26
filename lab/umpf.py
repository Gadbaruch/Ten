#!/usr/bin/env python3
"""umpf.py: the same drum clipped and as it was, at one loudness, so it is the sound that is judged and not the level.
   Reads out/umpf-list.json and the takes, writes the page (round umpf-1)."""
import sys, os, json
sys.argv = ['x', 'cut', 'drums-8']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, analyse as A, beat, round as R
O, SR, RD = A.OUT, 48000, 'umpf-1'
LINES = [('cbeat', 'With clipping'), ('obeat', 'Before'), ('chit', 'Clipped, alone')]
fold = lambda x: (lambda y, r: (y.__setitem__(slice(0, len(r)), y[:len(r)]+r), y)[1])(x[:4*SR].copy(), x[4*SR:8*SR])
key = []; worst = 0
for n, l in enumerate(json.load(open(f'{O}/umpf-list.json')), 1):
    x = {k: fold(A.load(f'{O}/{RD}-{n:02d}-{k}.f32').astype(float)) for k in ('chit', 'ohit', 'cbeat', 'obeat')}
    lu = {k: A.lufs(np.tile(v, (2, 1))) for k, v in x.items()}; T, P = (-15, .8) if l['kind'] == 'kik' else (-19, .7)
    # one loudness for both, as loud as the peakier of the two allows
    T = min([T]+[lu[a+'beat']+20*np.log10(P/max(abs(x[a+'hit']).max(), abs(x[a+'beat']).max())) for a in 'co'])
    g = {a: 10**((T-lu[a+'beat'])/20) for a in 'co'}; bed = R.genre(l['genre'], l['kind'])
    w = {'cbeat': x['cbeat']*g['c']+bed, 'obeat': x['obeat']*g['o']+bed, 'chit': x['chit']*g['c']}; m = max(abs(v).max() for v in w.values()); t = min(1, .97/m); worst = max(worst, m*t)
    for k, v in w.items(): R.save(f'{O}/{RD}-{n:02d}-{k}.wav', v*t)
    key.append({'n': n, 'id': f"umpf-{l['arch']}", 'src': 'new', **{k: l[k] for k in ('arch', 'kind', 'genre', 'mode', 'x', 'cut')}, 'data': l['after'], 'lufs': [round(float(lu[k]), 1) for k in lu], 'gain': {a: round(float(20*np.log10(v)), 1) for a, v in g.items()}})
b = R.around(''); R.save(f'{O}/{RD}-beat.wav', b*10**((-19-A.lufs(np.tile(b, (2, 1))))/20))
json.dump(key, open(f'{O}/{RD}-key.json', 'w'))
json.dump({'round': RD, 'title': 'Umpf: keep it if you want the clipped one', 'n': len(key), 'lines': LINES, 'tags': [f"{k['arch'].upper()}, {k['genre']} {'kick' if k['kind'] == 'kik' else 'snare or clap'}" for k in key]}, open(f'{O}/round.json', 'w'))
print(len(key), 'loudest peak', round(float(worst), 2))
