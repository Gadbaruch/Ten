"""Loudness of every pluck take, for the shelf and the dice: the loudest of its three lines, all at fader 0.6. python3 lab/pluck_levels.py"""
import sys,json
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'lab');import analyse as A
def one(a):
    r,k=a;return f"{r}.{k['arch']}",round(max(A.lufs(A.load(f"lab/out/plucks-{r}-{k['n']:02d}-{l}.f32")) for l in('parp','pmel','pstab')),1)
if __name__=='__main__':
    J=[(r,k) for r in(1,2) for k in json.load(open(f'lab/out/plucks-{r}-key.json'))]
    with ProcessPoolExecutor(6) as ex:R=dict(ex.map(one,J))
    json.dump(R,open('lab/picks/plucks-levels.json','w'));print(len(R),min(R.values()),max(R.values()))
