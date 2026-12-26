/* ---- THE THREE MACROS (sounds/macros.js works them out; this turns them and tells the engine) ----
   On the main screen ; and ' choose what ↑↓ turns: the dial you last touched, Energy, Length, Space. Nothing is held,
   the choice stays from channel to channel, and the ends are ends: three times ' is always Space, three times ; is always your dial. */
const MACN=['energy','length','space']; let MACSEL=-1, MACHELD='';
const macInv=f=>Math.log(f/20)/Math.log(1000), MACRB={};
const macOf=pi=>window.TENMACRO?TENMACRO.of(S.presets[pi]):[0,0,0];
const macCan=pi=>!!window.TENMACRO&&!isAudioCh(pi)&&!isCodeCh(pi);
/* an effect that cannot glide is built again, at most eight times a second and always once more at the end */
function macRebuild(pi){
  const q=MACRB[pi]=MACRB[pi]||{at:0,t:0}, go=()=>{q.t=0; q.at=performance.now(); engine.rebuildRack(pi);};
  const w=125-(performance.now()-q.at); if(q.t)return; if(w<=0)go(); else q.t=setTimeout(go,w);
}
function macSet(pi,v){
  const p=S.presets[pi]; if(!macCan(pi))return;
  const mv=TENMACRO.turn(p,v,macInv);
  if(isKit(p))for(const k of p.kit||[])if(k){ const fx=k.fx; k.fx=[]; const c=k.cat; if(!c||c==='misc')k.cat='perc'; try{TENMACRO.turn(k,[v[0],v[1],0],macInv);}finally{k.fx=fx; k.cat=c;} }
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
const macHome=pi=>[0,0,window.TENMACRO?TENMACRO.home(S.presets[pi]):0];
const macPicked=()=>MACSEL>=0&&S.layer===1&&!S.mSel&&!inEdit()&&macCan(S.curPreset);
function macText(pi,i){ const v=macOf(pi)[i], h=macHome(pi)[i];
  if(i===2)return Math.round(v*100)+(v===h?' as made':''); const x=Math.round(v*100); return x?(x>0?'+':'−')+Math.abs(x):'as made'; }
function macSay(pi,i){ flash(MACN[i][0].toUpperCase()+MACN[i].slice(1)+' '+macText(pi,i)); }
function macPick(d){ MACSEL=clamp(MACSEL+d,-1,2); if(MACSEL<0)flash('↑↓ turns the dial you last touched'); else macSay(S.curPreset,MACSEL); dirty=true; }
function macNudge(d,e){
  const pi=S.curPreset, i=MACSEL, h=macHome(pi)[i], was=macOf(pi)[i];
  const run=e.repeat||(e.isTrusted===false&&!!AREP.code);      // a hall board repeats by itself, and its repeats do not say so
  if(was===h&&run&&MACHELD===i+'|'+d)return;              // leaning on the key stops at home and does not run through it
  let x=was+d*(e.metaKey?.01:e.shiftKey?.2:run&&!e.repeat?.02:.05);
  if((was-h)*(x-h)<0||(Math.abs(x-h)<.015&&!e.metaKey))x=h;
  MACHELD=x===h?i+'|'+d:'';
  pushUndo('macro '+MACN[i]); const v=macOf(pi).slice(); v[i]=clamp(+x.toFixed(3),i===2?0:-1,1); macSet(pi,v); macSay(pi,i);
}
