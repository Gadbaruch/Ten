"""The drums to shelve: which version of each, and how loud and how peaky one hard hit is at fader 0.6.
   Reads lab/out/shelf-list.json and shelf-lev.json (one hard hit of each on C3), writes lab/picks/drums-shelf.json. python3 lab/drum_levels.py"""
import json
L=json.load(open('lab/out/shelf-list.json'));R=json.load(open('lab/out/shelf-lev.json'));out=[]
for l in L:
    # velocity ADDS to a layer that falls and holds it open: a hiss 37dB under PILEDRIVER, 55 under CORDUROY. Out, with the loudness where it was
    c=l['arch'] in('piledriver','corduroy')
    if c:
        for i,j,*_ in reversed(l['hiss']): l['data']['mod'][i]['routes'].pop(j)
    r=R['sh-'+l['arch']+('-clean' if c else '')]
    out.append({k:l[k] for k in('name','arch','r','n','cat','star','ver')}|{'lu':round(r['lu'],1),'pk':round(r['pk'],1),'data':l['data']})
json.dump(out,open('lab/picks/drums-shelf.json','w'));print(len(out))
