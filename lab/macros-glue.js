/* ---- THE FOUR MACROS (sounds/macros.js works them out; this turns them and tells the engine) ----
   Right ⌥ on the main screen: ↑↓ energy, ←→ tone, [ ] length, ; ' space, ⌫ all four home. */
const MACN=['tone','energy','length','space'], MACK={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowDown:[1,-1],ArrowUp:[1,1],BracketLeft:[2,-1],BracketRight:[2,1],Semicolon:[3,-1],Quote:[3,1]};
const macInv=f=>Math.log(f/20)/Math.log(1000), MACRB={};
const macOf=pi=>window.TENMACRO?TENMACRO.of(S.presets[pi]):[0,0,0,0];
const macCan=pi=>!!window.TENMACRO&&!isAudioCh(pi)&&!isCodeCh(pi);
/* an effect that cannot glide is built again, at most eight times a second and always once more at the end */
function macRebuild(pi){
  const q=MACRB[pi]=MACRB[pi]||{at:0,t:0}, go=()=>{q.t=0; q.at=performance.now(); engine.rebuildRack(pi);};
  const w=125-(performance.now()-q.at); if(q.t)return; if(w<=0)go(); else q.t=setTimeout(go,w);
}
function macSet(pi,v){
  const p=S.presets[pi]; if(!macCan(pi))return;
  const mv=TENMACRO.turn(p,v,macInv);
  if(isKit(p))for(const k of p.kit||[])if(k){ const fx=k.fx; k.fx=[]; const c=k.cat; if(!c||c==='misc')k.cat='perc'; try{TENMACRO.turn(k,v,macInv);}finally{k.fx=fx; k.cat=c;} }
  let build=false, mod=false; const osc=new Set();
  for(const m of mv){
    if(m.rack==='fx'){ if(m.typ||!engine.fxLive(pi,m.slot,m.key))build=true; }
    else if(m.rack==='flt')m.key==='frq'?engine.cutLive(pi,m.slot):engine.dialLive(pi,'flt',m.slot,m.key,p.flt[m.slot][m.key]);
    else if(m.rack==='mod')mod=true; else if(m.rack==='osc')osc.add(m.key);
  }
  if(mod){engine.refresh(pi); engine.lfoLive(pi); engine.envLive(pi); engine.modReaim(pi);}
  for(const k of osc)engine.oscLive(pi,k);
  if(build)macRebuild(pi);
  dirty=true; dirtySave=true;
}
function macSay(pi,i){ const v=Math.round(macOf(pi)[i]*100); flash(MACN[i][0].toUpperCase()+MACN[i].slice(1)+' '+(v?(v>0?'+':'−')+Math.abs(v):'as made')); }
function macKey(c,e){
  const k=MACK[c]; if(!k&&c!=='Backspace')return false;
  e.preventDefault(); const pi=S.curPreset;
  if(S.mSel||!macCan(pi)){flash('the four macros are for sounds'); return true;}
  if(!k){ if(!e.repeat){pushUndo('macros home'); macSet(pi,[0,0,0,0]); flash('all four as made');} return true; }
  const was=macOf(pi)[k[0]]; let x=was+k[1]*(e.shiftKey?.2:.05);
  if(was*x<0||Math.abs(x)<.02)x=0;                            // home is a place you stop at
  if(was===0&&e.repeat&&MACK.held===c)return true;            // and leaning on the key does not run through it
  MACK.held=x===0?c:null;
  pushUndo('macro '+MACN[k[0]]); const v=macOf(pi).slice(); v[k[0]]=clamp(+x.toFixed(3),-1,1); macSet(pi,v); macSay(pi,k[0]);
  return true;
}
