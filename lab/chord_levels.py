"""Loudness of every chord take, for the shelf and the dice: the louder of held and stabs, all at fader 0.6. python3 lab/chord_levels.py"""
import sys,json
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'lab');import analyse as A
def one(a):
    r,k=a;return f"{r}.{k['arch']}",round(max(A.lufs(A.load(f"lab/out/chords-{r}-{k['n']:02d}-{l}.f32")) for l in('cheld','cstab')),1)
if __name__=='__main__':
    J=[(r,k) for r in(1,2,3,4,5) for k in json.load(open(f'lab/out/chords-{r}-key.json'))]
    with ProcessPoolExecutor(6) as ex:R=dict(ex.map(one,J))
    json.dump(R,open('lab/picks/chords-levels.json','w'));print(len(R),min(R.values()),max(R.values()))
    json.dump({'round':'chords-5','picks':{str(k['n']):{'v':'keep','id':k['id'],'arch':k['arch'],'data':k['data']} for r,k in J if r==5}},open('lab/picks/chords-5.json','w'))
