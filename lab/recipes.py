#!/usr/bin/env python3
"""recipes.py <prefix> : one line per recipe from out/measure-<prefix>.json, medians"""
import sys, json, collections, os
O = os.path.dirname(os.path.abspath(__file__))+'/out/'; g = collections.defaultdict(list)
for r in json.load(open(O+f'measure-{sys.argv[1]}.json')): g[r['id'].split('-')[1]].append(r)
for k, v in g.items():
    med = lambda q: sorted(r[q] for r in v)[len(v)//2]
    print(f'{k:9s} clean {sum(not r["bad"] for r in v)}/{len(v)}', *(f'{q} {med(q):.2f}' for q in ('cent', 'sub', 'move', 'dyn', 'wide', 'widelow', 'tail', 'fifth', 'lufs')), dict(collections.Counter(x for r in v for x in r['bad'])))
