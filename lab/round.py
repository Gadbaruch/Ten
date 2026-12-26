#!/usr/bin/env python3
"""round.py pick <round> <prefix> <metas> <new> <kept before> : choose the sounds, shuffle, write out/<round>-key.json
   round.py cut <round> <title> : level the rendered lines, fold the tails, write the wavs"""
import sys, os, json, random, wave, glob
import numpy as np
from concurrent.futures import ProcessPoolExecutor
import analyse as A, beat
O = A.OUT; J = lambda n: json.load(open(f'{O}/{n}.json')); CAT = sys.argv[2].split('-')[0] if len(sys.argv) > 2 else 'bass'
LINES = {'dhit': 'On its own', 'dbeat': 'In a beat', 'dplay': 'Played'} if CAT == 'drums' else {'parp': 'An arpeggio', 'pmel': 'A tune with air', 'pstab': 'Two hands'} if CAT == 'plucks' else {'ltune': 'The tune', 'lriff': 'The riff', 'lheld': 'Held notes'} if CAT == 'leads' else {'own': 'Its own part', 'cheld': 'Held chords', 'cstab': 'Short stabs'} if CAT == 'chords' else {'own': 'Its own part', 'kheld': 'Held chords', 'ktune': 'One note at a time'} if CAT == 'keys' else {'own': 'Its own part', 'plong': 'One long chord', 'pmove': 'Chords moving'} if sys.argv[2] == 'pads-1' else {'own': 'Its own part', 'p2long': 'One long chord', 'p2move': 'Two slow chords'} if CAT == 'pads' else {'own': 'Its own line', 'long': 'Held notes', 'walk': 'Walking'}; SR = A.SR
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
def around(kind):
    """the beat a drum is judged in: clap and hats round a kick, kick and hats round a snare"""
    o = np.zeros((4*SR, 2)); h = beat.ld('hat-closed/tr808-hat-closed-01.flac')
    def put(x, b, g, pan=0.):
        i = int(b*.5*SR); idx = (i+np.arange(len(x))) % len(o); np.add.at(o[:, 0], idx, x*g*(1-pan)); np.add.at(o[:, 1], idx, x*g*(1+pan))
    if kind == 'kik': [put(beat.ld('clap/tr808-clap-01.flac'), b, .3) for b in (1, 3, 5, 7)]
    if kind in ('tom', 'perc', 'wood'): [put(beat.ld('kick/tr808-kick-08.flac'), b, .5) for b in (0, 2.5, 4, 6.5)]; [put(beat.ld('clap/tr808-clap-01.flac'), b, .22) for b in (1, 3, 5, 7)]
    if kind in ('hh', 'cymb'): [put(beat.ld('kick/tr808-kick-08.flac'), b, .6) for b in (0, 1, 2, 3, 4, 5, 6, 7)]; [put(beat.ld('clap/tr808-clap-01.flac'), b, .3) for b in (1, 3, 5, 7)]; return o
    if kind == 'snr': [put(beat.ld('kick/tr808-kick-08.flac'), b, .6) for b in (0, 2.5, 4, 5.75, 6.5)]
    for i in range(16): put(h, i*.5+(.0 if i % 2 == 0 else .03), .06 if i % 2 == 0 else .1, .15)
    return o
def genre(g, kind):
    """the genre's own beat (out/beats5.json, written by the key from lab/drums5.js) round one drum, without the part that drum plays"""
    b = json.load(open(f'{O}/beats5.json'))[g]; o = np.zeros((4*SR, 2)); st = 4*SR/len(b['kik']); V = {'X': 1, 'x': .75, 'o': .5, 'g': .28}
    K = beat.ld({'boom bap': 'kick/linn-kick-02.flac', 'breakbeat': 'kick/linn-kick-02.flac', 'jungle': 'kick/linn-kick-02.flac'}.get(g, 'kick/tr8-kick-02.flac' if g not in ('trap', 'drill') else 'kick/tr808-kick-08.flac'))
    if g in ('gabber', 'hyperpop'): K = np.tanh(K*(9 if g == 'gabber' else 4))*.7
    old = g in ('boom bap', 'breakbeat', 'jungle')
    P = {'kik': (K, .55), 'hh': (beat.ld('hat-closed/linn-hat-closed-04.flac' if old else 'hat-closed/tr808-hat-closed-01.flac'), .1), 'snr': (beat.ld('snare/linn-snare-03.flac' if old or g == 'drum and bass' else 'clap/tr808-clap-01.flac'), .25)}
    for part, (x, v) in P.items():
        if part == ('hh' if kind == 'cymb' else kind): continue
        for i, c in enumerate(b[part]):
            if c in V: idx = (int((i+(b.get('sw', 0) if i % 2 else 0))*st)+np.arange(len(x))) % len(o); np.add.at(o, idx, (x*v*V[c])[:, None])
    return o
def cut_drum(a):
    rd, n, kind, g5 = a; xs = {l: A.load(f'{O}/{rd}-{n:02d}-{l}.f32').astype(float) for l in LINES}
    for l, x in xs.items():
        if not np.isfinite(x).all(): raise SystemExit(f'{k_name(rd, n)}: bad numbers in the audio, do not ship this round')
        L = 4*SR; y = x[:L].copy(); r = x[L:2*L]; y[:len(r)] += r; xs[l] = y
    lu = [A.lufs(np.tile(x, (2, 1))) for x in xs.values()]; pk = max(np.abs(x).max() for x in xs.values())
    P, T = {'kik': (.8, -15), 'snr': (.7, -19), 'tom': (.7, -19), 'perc': (.5, -23), 'wood': (.5, -23), 'cymb': (.4, -26)}.get(kind, (.35, -28)); g = min(P/pk, 10**((T-lu[0])/20)); xs = {l: x*g for l, x in xs.items()}; xs['dbeat'] = xs['dbeat']+(genre(g5, kind) if g5 else around(kind)); m = max(np.abs(x).max() for x in xs.values())
    t = min(1, .97/m)
    for l, x in xs.items(): save(f'{O}/{rd}-{n:02d}-{l}.wav', x*t)
    return n, [round(v, 1) for v in lu], round(float(20*np.log10(g*t)), 1), round(float(m*t), 2)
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
        with ProcessPoolExecutor(6) as ex: rs = list(ex.map(cut_drum, [(rd, k['n'], k['kind'], k.get('genre')) for k in key])) if CAT == 'drums' else list(ex.map(cut, [(rd, k['n'], T) for k in key]))
        b = around('') if CAT == 'drums' else beat.bed(); save(f'{O}/{rd}-beat.wav', b*10**((-19-A.lufs(np.tile(b, (2, 1))))/20))
        json.dump({'round': rd, 'title': sys.argv[3], 'n': len(key), 'lines': list(LINES.items()), 'tags': [k['tag'] for k in key] if key[0].get('tag') else None}, open(f'{O}/round.json', 'w'))
        for r, k in zip(rs, key): k.update(gain=r[2], lufs=r[1])
        json.dump(key, open(f'{O}/{rd}-key.json', 'w'))
        print('gain', min(r[2] for r in rs), '..', max(r[2] for r in rs), 'dB; loudest peak', max(r[3] for r in rs), '; clipping:', [r[0] for r in rs if r[3] >= 1], '; silent:', [r[0] for r in rs if min(r[1]) < -50])
