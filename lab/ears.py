#!/usr/bin/env python3
"""ears.py <round> : does the listening model agree with Gad? Run with lab/out/ears/env/bin/python.
   The rules were written before any score was seen:
   - a model is scored on the audio alone, the same three lines Gad heard
   - AUC = how often a keep outscores a kill. 0.5 is a coin, 1 is Gad
   - it earns a place only at AUC >= 0.70 AND p < 0.05 after paying for every score tried
   Round bass-1: nothing passed. Best was Audiobox CE ("enjoyable"), 0.71, p 0.2 after paying
   for the tries. So it does not choose sounds. CE is the ONE score to check on round 2.
   laion/larger_clap_music was tried and removed: the published file is broken, it names
   drums at chance and gives every sentence the same vector (0.999)."""
import os, sys, json, wave
os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', HF_HUB_DISABLE_TELEMETRY='1')
import numpy as np, torch
HERE = os.path.dirname(os.path.abspath(__file__)); O = HERE+'/out'; M = O+'/ears/models'
LINES = ('walk', 'long', 'bounce')
def load(f):
    with wave.open(f) as w: x = np.frombuffer(w.readframes(-1), '<i2').reshape(-1, 2).T/32768; sr = w.getframerate()
    return torch.tensor(np.tile(x, (1, 2)), dtype=torch.float32), sr      # the loop twice, as heard
def auc(s, y):
    a, b = s[y], s[~y]; return float(((a[:, None] > b).mean()+(a[:, None] == b).mean()/2))
if __name__ == '__main__':
    rd = sys.argv[1]; P = json.load(open(f'{HERE}/picks/{rd}.json'))['picks']; ns = sorted(P, key=int)
    y = np.array([P[n]['v'] != 'kill' for n in ns])
    LINES = [l for l in ('own', 'walk', 'long', 'bounce') if os.path.exists(f'{O}/{rd}-{int(ns[0]):02d}-{l}.wav')]
    au = {(n, l): load(f'{O}/{rd}-{int(n):02d}-{l}.wav') for n in ns for l in LINES}; S = {}
    from audiobox_aesthetics.infer import initialize_predictor
    pr = initialize_predictor(ckpt=M+'/aes/checkpoint.pt'); r = []
    for l in LINES:
        for k in range(0, len(ns), 10): r += pr.forward([{'path': au[n, l][0], 'sample_rate': au[n, l][1]} for n in ns[k:k+10]])
    for ax in r[0]: S['aes '+ax] = np.array([v[ax] for v in r]).reshape(len(LINES), -1).mean(0)
    # the dumb rival: my own old measurements. a model that cannot beat brightness has not heard anything
    import analyse as A
    R = [A.load(f'{O}/{rd}-{int(n):02d}-walk.f32') for n in ns]
    S['plain brightness (dark = good)'] = -np.array([A.cent(x.mean(1)) for x in R])
    rng = np.random.default_rng(3); perm = [rng.permutation(y) for _ in range(4000)]; names = list(S)
    null = np.array([[auc(S[k], p) for k in names] for p in perm]); best = np.abs(null-.5).max(1)
    print(f'{y.sum()} kept, {(~y).sum()} killed')
    for i, k in enumerate(names):
        a = auc(S[k], y); p1 = (np.abs(null[:, i]-.5) >= abs(a-.5)).mean(); pa = (best >= abs(a-.5)).mean()
        print(f'{k:32s} AUC {a:.2f}  p alone {p1:.3f}  p for all tries {pa:.3f}  ', 'PASS' if a >= .7 and pa < .05 else '', f'range {S[k].min():.2f}..{S[k].max():.2f}')
    json.dump({'names': names, 'n': ns, 'scores': {k: [float(v) for v in S[k]] for k in names}}, open(f'{O}/ears/{rd}-scores.json', 'w'))
