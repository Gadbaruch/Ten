/* The four macros under the channel's bar: one line each, home in the middle. Trial only, loaded by _macros.html. */
(function(){
const NM = ['Tone', 'Energy', 'Length', 'Space'], KY = ['← →', '↑ ↓', '[ ]', "; '"], SAY = ['dark to bright', 'calm to hard', 'short to long', 'dry to far away'];
const st = document.createElement('style');
st.textContent = `#mac{position:fixed;z-index:5;display:flex;gap:18px;align-items:center;justify-content:flex-end;font-family:var(--sans)}
#mac[hidden]{display:none}
#mac div{display:grid;grid-template-columns:auto auto;gap:4px 8px;width:112px;cursor:ew-resize;touch-action:none;user-select:none;font-size:12px;font-weight:600;color:var(--t2)}
#mac em{font:500 11px var(--mono);color:var(--t4);text-align:right}#mac.on em{color:var(--ink)}
#mac i{grid-column:1/span 2;position:relative;height:6px;border-radius:3px;background:var(--well)}
#mac i::after{content:"";position:absolute;left:50%;top:-2px;width:2px;height:10px;margin-left:-1px;background:var(--t5)}
#mac b{position:absolute;top:0;bottom:0;border-radius:3px;background:var(--mh)}`;
document.head.appendChild(st);
const box = document.createElement('section'); box.id = 'mac'; box.setAttribute('aria-label', 'Macros');
box.innerHTML = NM.map((n, i) => `<div data-i="${i}" title="${n}: ${SAY[i]}. Double click: as made"><span>${n}</span><em></em><i><b></b></i></div>`).join('');
document.body.appendChild(box);
let was = '';
function draw(){
  requestAnimationFrame(draw);
  const pi = S.curPreset, ok = S.layer === 1 && !S.mSel && !inEdit() && macCan(pi) && !PICK, v = ok ? macOf(pi) : [0, 0, 0, 0];
  const bar = document.getElementById('st-strip'), r = bar && bar.getBoundingClientRect();
  const key = [ok, KM.top, pi, v.join(), r ? [r.right, r.bottom].map(Math.round).join() : ''].join('|'); if (key === was) return; was = key;
  box.hidden = !ok || !r; if (box.hidden) return;
  box.className = KM.top ? 'on' : ''; box.style.right = innerWidth - r.right + 'px'; box.style.top = r.bottom + 12 + 'px'; box.style.setProperty('--mh', STUDIO.HUE[pi]);
  [...box.children].forEach((d, i) => { const x = Math.round(v[i] * 100), b = d.querySelector('b');
    d.querySelector('em').textContent = KM.top ? KY[i] : x ? (x > 0 ? '+' : '−') + Math.abs(x) : '';
    b.style.left = 50 + Math.min(0, x) / 2 + '%'; b.style.width = Math.abs(x) / 2 + '%'; });
}
box.addEventListener('pointerdown', e => { const d = e.target.closest('div'); if (!d) return; e.preventDefault(); d.setPointerCapture(e.pointerId);
  const i = +d.dataset.i, pi = S.curPreset, x0 = e.clientX, v0 = macOf(pi)[i]; let took = false;
  const mv = q => { let x = v0 + (q.clientX - x0) / 56; if (Math.abs(x) < .05) x = 0; const v = macOf(pi).slice(); x = clamp(+x.toFixed(2), -1, 1); if (v[i] === x) return;
    if (!took) { took = true; pushUndo('macro ' + MACN[i]); } v[i] = x; macSet(pi, v); macSay(pi, i); };
  const up = () => { d.removeEventListener('pointermove', mv); d.removeEventListener('pointerup', up); d.removeEventListener('pointercancel', up); };
  d.addEventListener('pointermove', mv); d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up); });
box.addEventListener('dblclick', e => { const d = e.target.closest('div'); if (!d) return; const pi = S.curPreset, v = macOf(pi).slice(); if (!v[+d.dataset.i]) return; pushUndo('macro home'); v[+d.dataset.i] = 0; macSet(pi, v); macSay(pi, +d.dataset.i); });
draw();
})();
/* The first time only: nine very different sounds, five of them already in a loop. Whatever was stored here is kept beside it. */
(function seed(){
  const go = () => { try { return fxwReady && libAll().some(x => x.name === 'TUVTR'); } catch (_) { return false; } };
  if (localStorage.getItem('mac-seeded')) return; if (!go()) return void setTimeout(seed, 150);
  const old = localStorage.getItem('ten-v1'); if (old) try { localStorage.setItem('ten-v1-before-macros', old); } catch (_) {}
  const b4 = [0, 4], N = { 1: [...Array(8).keys()].map(t => [t, 48, .95, .2]), 2: [1, 3, 5, 7].map(t => [t, 48, .9, .2]), 3: [.5, 1.25, 2.5, 3.75, 4.5, 5.25, 6.5, 7.25].map((t, i) => [t, 48, i % 2 ? .55 : .85, .1]),
    5: [[0, 45, .9, .7], [1.5, 45, .7, .3], [2.5, 48, .85, .4], [4, 41, .9, .7], [5.5, 41, .7, .3], [6.5, 43, .9, .9]], 6: [[.5, 57, .8, .4], [2, 57, .7, .3], [4.5, 53, .8, .4], [6, 55, .75, .8]] };
  ['TUVTR', 'RINSEOUT', 'TWOSTICKS', 'ICECUBE', 'SCREAM', 'PANTHER', 'FELT', 'DOMINATOR', 'SOLINA'].forEach((nm, k) => { const pi = k + 1, e = libAll().find(x => x.name === nm && x.factory); if (!e) return;
    setPresetData(pi, nm, e.cat, JSON.parse(JSON.stringify(e.data))); engine.rebuildRack(pi); engine.refresh(pi);
    for (const pt of S.patterns) { const l = pt && pt.lanes && pt.lanes[pi]; if (!l) continue; l.unit = 'B'; l.count = 2; l.auto = false; l.events = (N[pi] || []).map(([t, midi, vel, dur]) => ({ t, midi, vel, dur })); } });
  localStorage.setItem('mac-seeded', '1'); S.curPreset = 5; S.mSel = false; dirty = true; dirtySave = true;
})();
