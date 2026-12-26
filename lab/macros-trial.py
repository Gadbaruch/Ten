#!/usr/bin/env python3
"""_macros.html: index.html as it is now, plus the three macros. Nothing in index.html changes until Gad says yes."""
import os; os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s=open('index.html').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r('<script src="sounds/drums-dice.js"></script>','<script src="sounds/drums-dice.js"></script>\n<script src="sounds/macros.js"></script>')
r("const deskDialOn=()=>",open('lab/macros-glue.js').read()+"const deskDialOn=()=>")
r("const deskDial=()=>deskDialOn()?","const deskDial=()=>macPicked()&&deskDialOn()?{id:'mac',lbl:MACN[MACSEL],val:macText(S.curPreset,MACSEL),step:false}:deskDialOn()?")
r("function deskTurn(e,c){\n","function deskTurn(e,c){\n  if(macPicked()){macNudge(c==='ArrowUp'?1:-1,e); return;}\n")
r("  if((c==='Semicolon'||c==='Quote')&&window.STUDIO&&S.layer===2&&","""  if((c==='Semicolon'||c==='Quote')&&window.STUDIO&&deskDialOn()&&macCan(S.curPreset)&&!e.shiftKey&&!altOf(e)&&!cmdOf(e)&&!KM.tl&&!KM.top&&!e.metaKey
     &&!isNoteKey(c)&&!HOLD.opt&&!HOLD.tab&&!HOLD.sc&&!HOLD.ms&&!HOLD.n&&!HOLD.v&&!HOLD.r&&!HOLD.q&&HOLD.dig<0&&!PICK&&!DPICK){
    e.preventDefault(); if(!e.repeat)macPick(c==='Quote'?1:-1); return;
  }
  if((c==='Semicolon'||c==='Quote')&&window.STUDIO&&S.layer===2&&""")
r("const s=document.createElement('script'); s.src='ui/studio.js'; document.body.appendChild(s);","const s=document.createElement('script'); s.src='ui/studio.js'; document.body.appendChild(s);\n  const m=document.createElement('script'); m.src='lab/macros-face.js'; document.body.appendChild(m);")
# where the three stand goes with the sound: a reload, a clip, a copied channel, a saved sound
r("p.tr=sp.tr||0; p.trs=sp.trs||0; p.prep=sp.prep||null;","p.tr=sp.tr||0; p.trs=sp.trs||0; p.prep=sp.prep||null; if(sp.mx)p.mx=JSON.parse(JSON.stringify(sp.mx));")
r("  if(data&&Array.isArray(data.cp))p.cp=data.cp.slice(0,8);\n  for(const M of MODULES){","  if(data&&Array.isArray(data.cp))p.cp=data.cp.slice(0,8);\n  if(data&&data.mx)p.mx=JSON.parse(JSON.stringify(data.mx));\n  for(const M of MODULES){")
open('_macros.html','w').write(s)
