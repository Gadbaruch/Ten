#!/usr/bin/env python3
"""songpack.py <round> <title> <tag> ids... : levels the recorded songs alike, writes the wavs and lab/out/songs.json for lab/songs.html."""
import sys, os, json, wave, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import analyse as A
rd, title, tag, ids = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]; X = []
for i in ids:
    x = A.load(f'{A.OUT}/song-{i}-{tag}-mix.f32').copy(); n = 48000; x[-n:] *= np.linspace(1, 0, n)[:, None]; X.append((i, x, A.lufs(x), 20*np.log10(np.abs(x).max())))
T = min(-13, min(l - p - 1 for _, _, l, p in X)); S = []
for k, (i, x, l, p) in enumerate(X):
    y = x*10**((T-l)/20); f = f'{A.OUT}/{rd}-{k+1}.wav'
    with wave.open(f, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000); w.writeframes((np.clip(y, -1, 1)*32767).astype('<i2').tobytes())
    e = np.array([np.abs(c).mean() for c in np.array_split(y.mean(1), 160)]); S.append({'n': k+1, 'id': i, 'sec': len(y)/48000, 'env': [round(float(q), 3) for q in e/e.max()]}); print(i, 'at', round(T, 1), 'LUFS, peak', round(p+T-l, 1))
json.dump({'round': rd, 'title': title, 'songs': S}, open(A.OUT+'/songs.json', 'w'))
