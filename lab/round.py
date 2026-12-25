#!/usr/bin/env python3
"""round.py pick <round> <prefix> <metas> <new> <kept before> : choose the sounds, shuffle, write out/<round>-key.json
   round.py cut <round> <title> : level the rendered lines, fold the tails, write the wavs"""
import sys, os, json, random, wave, glob
import numpy as np
from concurrent.futures import ProcessPoolExecutor
import analyse as A, beat
O = A.OUT; J = lambda n: json.load(open(f'{O}/{n}.json')); CAT = sys.argv[2].split('-')[0] if len(sys.argv) > 2 else 'bass'
LINES = {'parp': 'An arpeggio', 'pmel': 'A tune with air', 'pstab': 'Two hands'} if CAT == 'plucks' else {'ltune': 'The tune', 'lriff': 'The riff', 'lheld': 'Held notes'} if CAT == 'leads' else {'own': 'Its own part', 'cheld': 'Held chords', 'cstab': 'Short stabs'} if CAT == 'chords' else {'own': 'Its own part', 'kheld': 'Held chords', 'ktune': 'One note at a time'} if CAT == 'keys' else {'own': 'Its own part', 'plong': 'One long chord', 'pmove': 'Chords moving'} if sys.argv[2] == 'pads-1' else {'own': 'Its own part', 'p2long': 'One long chord', 'p2move': 'Two slow chords'} if CAT == 'pads' else {'own': 'Its own line', 'long': 'Held notes', 'walk': 'Walking'}; SR = A.SR
def pick(rd, pre, metas, want, yard):
    """want new sounds from measure-<pre>, plus yard of Gad's own keeps from earlier rounds (his latest word on each), unmarked:
       the new ones have to beat what was already good enough, not the old dice"""
    meta = {k: v for m in metas for k, v in J(m).items()}
    new = [r for r in J('measure-'+pre) if not r['bad']]; V = {r['id']: np.array(r['vec']) for r in new}
    by = {}
    for r in new: by.setdefault(r['id'].split('-')[1], []).append(r['id'])
    # the most typical one of each recipe, then whatever is furthest from everything chosen
    got = [min(v, key=lambda i: sum(np.linalg.norm(V[i]-V[j]) for j in v)) for v in by.values()]
    while len(got) < want:
        left = [i for i in V if i not in got and sum(g.split('-')[1] == i.split('-')[1] for g in got) < 2]
        got.append(max(left, key=lambda i: min(np.linalg.norm(V[i]-V[g]) for g in got)))
    rnd = random.Random(rd); P = {}
    for f in sorted(glob.glob(os.path.dirname(O)+f'/picks/{CAT}-*.json')): P.update({p['id']: p for p in json.load(open(f))['picks'].values() if p.get('v')})
    old = {p['id']: {'src': 'kept', 'arch': p['id'], 'data': p['data']} for p in P.values() if p['v'] != 'kill'}
    # a first round has no keeps yet: out/meta-old-<round>.json is what TEN has today, unmarked too
    od = f'{O}/meta-old-{rd}.json'; old = old or (json.load(open(od)) if os.path.exists(od) else {})
    # out/meta-pairs-<round>.json, if there is one: the same sound twice with one thing changed, to settle a question by ear
    pr = f'{O}/meta-pairs-{rd}.json'; pairs = json.load(open(pr)) if os.path.exists(pr) else {}
    a = [(k, meta[k]) for k in got]+[(k, old[k]) for k in rnd.sample(sorted(old), yard)]+list(pairs.items()); rnd.shuffle(a)
    json.dump([{'n': i+1, 'id': k, **m} for i, (k, m) in enumerate(a)], open(f'{O}/{rd}-key.json', 'w'))
    D = [np.linalg.norm(V[a]-V[b]) for a in got for b in got if a < b]; print('how far apart, median', round(float(np.median(D)))); print(len(got), 'new', {k: sum(g.split('-')[1] == k for g in got) for k in by}, yard, 'kept before')
def save(f, x):
    with wave.open(f, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1)*32767).astype('<i2').tobytes())
def k_name(rd, n): return f'sound {n} of {rd}'
def cut(a):
    rd, n, t = a; xs = []
    for l in LINES:
        x = A.load(f'{O}/{rd}-{n:02d}-{l}.f32').astype(float); L = (8 if rd == 'pads-1' or CAT in ('chords', 'leads', 'plucks') else 16 if CAT == 'pads' else 4)*SR; y = x[:L].copy(); r = x[L:2*L]; y[:len(r)] += r; xs.append(y)
    if not all(np.isfinite(x).all() for x in xs): raise SystemExit(f'{k_name(rd, n)}: bad numbers in the audio, do not ship this round')
    lu = [A.lufs(np.tile(x, (2, 1))) for x in xs]; g = 10**((t-10*np.log10(np.mean([10**(v/10) for v in lu])))/20)
    pk = max(np.abs(x).max() for x in xs)*g
    for l, x in zip(LINES, xs): save(f'{O}/{rd}-{n:02d}-{l}.wav', x*g)
    return n, [round(v, 1) for v in lu], round(float(20*np.log10(g)), 1), round(float(pk), 2)
if __name__ == '__main__':
    cmd, rd = sys.argv[1:3]
    if cmd == 'pick': pick(rd, sys.argv[3], sys.argv[4].split(','), int(sys.argv[5]), int(sys.argv[6]))
    else:
        key = J(rd+'-key'); T = -24. if CAT == 'plucks' else -21.   # plucks are mostly peak
        with ProcessPoolExecutor(6) as ex: rs = list(ex.map(cut, [(rd, k['n'], T) for k in key]))
        b = beat.bed(); save(f'{O}/{rd}-beat.wav', b*10**((-19-A.lufs(np.tile(b, (2, 1))))/20))
        json.dump({'round': rd, 'title': sys.argv[3], 'n': len(key), 'lines': list(LINES.items())}, open(f'{O}/round.json', 'w'))
        for r, k in zip(rs, key): k.update(gain=r[2], lufs=r[1])
        json.dump(key, open(f'{O}/{rd}-key.json', 'w'))
        print('gain', min(r[2] for r in rs), '..', max(r[2] for r in rs), 'dB; loudest peak', max(r[3] for r in rs), '; clipping:', [r[0] for r in rs if r[3] >= 1], '; silent:', [r[0] for r in rs if min(r[1]) < -50])
