#!/usr/bin/env python3
"""round.py pick <round> : choose the sounds, shuffle, write out/<round>-key.json
   round.py cut <round>  : level the rendered lines, fold the tails, write the wavs"""
import sys, os, json, random, wave
import numpy as np
from concurrent.futures import ProcessPoolExecutor
import analyse as A, beat
O = A.OUT; J = lambda n: json.load(open(f'{O}/{n}.json')); LINES = ('walk', 'long', 'bounce'); SR = A.SR
def pick(rd, want=30):
    meta = {**J('meta'), **J('meta-new0'), **J('meta-new1')}
    new = [r for r in J('measure-n-') if not r['bad']]; V = {r['id']: np.array(r['vec']) for r in new}
    by = {}
    for r in new: by.setdefault(r['id'].split('-')[1], []).append(r['id'])
    # first the most typical one of each recipe, then whatever is furthest from everything chosen
    got = [min(v, key=lambda i: sum(np.linalg.norm(V[i]-V[j]) for j in v)) for v in by.values()]
    while len(got) < want:
        left = [i for i in V if i not in got and sum(g.split('-')[1] == i.split('-')[1] for g in got) < 3]
        got.append(max(left, key=lambda i: min(np.linalg.norm(V[i]-V[g]) for g in got)))
    rnd = random.Random(41); dice = [r['id'] for r in J('measure-d-') if not r['bad']]
    old = sorted(k for k, m in meta.items() if m['src'] == 'shelf')+rnd.sample(dice, 4)      # the old dice, through the same fault check
    a = got+old; rnd.shuffle(a)
    json.dump([{'n': i+1, 'id': k, **meta[k]} for i, k in enumerate(a)], open(f'{O}/{rd}-key.json', 'w'))
    print(len(got), 'new', {k: sum(g.split('-')[1] == k for g in got) for k in by}, len(old), 'old')
def save(f, x):
    with wave.open(f, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1)*32767).astype('<i2').tobytes())
def cut(a):
    rd, n, t = a; xs = []
    for l in LINES:
        x = A.load(f'{O}/{rd}-{n:02d}-{l}.f32').astype(float); L = 4*SR; y = x[:L].copy(); r = x[L:2*L]; y[:len(r)] += r; xs.append(y)
    lu = [A.lufs(np.tile(x, (2, 1))) for x in xs]; g = 10**((t-10*np.log10(np.mean([10**(v/10) for v in lu])))/20)
    pk = max(np.abs(x).max() for x in xs)*g
    for l, x in zip(LINES, xs): save(f'{O}/{rd}-{n:02d}-{l}.wav', x*g)
    return n, [round(v, 1) for v in lu], round(float(20*np.log10(g)), 1), round(float(pk), 2)
if __name__ == '__main__':
    cmd, rd = sys.argv[1:3]
    if cmd == 'pick': pick(rd)
    else:
        key = J(rd+'-key'); T = -21.
        with ProcessPoolExecutor(6) as ex: rs = list(ex.map(cut, [(rd, k['n'], T) for k in key]))
        b = beat.bed(); save(f'{O}/{rd}-beat.wav', b*10**((-19-A.lufs(np.tile(b, (2, 1))))/20))
        json.dump({'round': rd, 'title': sys.argv[3], 'n': len(key)}, open(f'{O}/round.json', 'w'))
        for r, k in zip(rs, key): k.update(gain=r[2], lufs=r[1])
        json.dump(key, open(f'{O}/{rd}-key.json', 'w'))
        print('gain', min(r[2] for r in rs), '..', max(r[2] for r in rs), 'dB; loudest peak', max(r[3] for r in rs), '; clipping:', [r[0] for r in rs if r[3] >= 1], '; silent:', [r[0] for r in rs if min(r[1]) < -50])
