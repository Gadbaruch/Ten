#!/usr/bin/env python3
"""_macros.html: index.html as it is now, plus the four macros. Nothing in index.html changes until Gad says yes."""
import os; os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s=open('index.html').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r('<script src="sounds/drums-dice.js"></script>','<script src="sounds/drums-dice.js"></script>\n<script src="sounds/macros.js"></script>')
r("function topKey(c,e){\n",open('lab/macros-glue.js').read()+"function topKey(c,e){\n  if(S.layer===1&&!inEdit()&&(S.mSel||macCan(S.curPreset))&&macKey(c,e))return true;\n")
r("const s=document.createElement('script'); s.src='ui/studio.js'; document.body.appendChild(s);","const s=document.createElement('script'); s.src='ui/studio.js'; document.body.appendChild(s);\n  const m=document.createElement('script'); m.src='lab/macros-face.js'; document.body.appendChild(m);")
# where the four stand goes with the sound: a reload, a clip, a copied channel, a saved sound
r("p.tr=sp.tr||0; p.trs=sp.trs||0; p.prep=sp.prep||null;","p.tr=sp.tr||0; p.trs=sp.trs||0; p.prep=sp.prep||null; if(sp.mx)p.mx=JSON.parse(JSON.stringify(sp.mx));")
r("  if(data&&Array.isArray(data.cp))p.cp=data.cp.slice(0,8);\n  for(const M of MODULES){","  if(data&&Array.isArray(data.cp))p.cp=data.cp.slice(0,8);\n  if(data&&data.mx)p.mx=JSON.parse(JSON.stringify(data.mx));\n  for(const M of MODULES){")
open('_macros.html','w').write(s)
