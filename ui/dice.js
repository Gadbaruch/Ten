"use strict";
/* =====================================================================
   TEN · Studio — step 5: the dice, in the top bar. Collapsed it is one chip
   (die · what `/` hits now); hover opens the full bar under it. A click on
   the chip itself is the Vary throw, the same as pressing `/`.
   It says, at every moment, what `/` will do if you press it now: which
   way it throws and what it is aimed at. The aim comes from the same place
   rollKey() reads it — the scope you are holding (`\` sound, ⌃n notes,
   ⌃v feel), else what the layer you are on generates (the beat on layer 0,
   this channel's notes above it). A held scope lights its chip.

   The mouse: an aim chip picks what a CLICKED throw is aimed at (it does not
   change what the key does), and a throw button calls the very function the
   key calls — roll(), rollSlot(), genSong() — each of which takes its own
   undo point. That is the one kind of write the face makes: it presses the
   engine's own buttons, never sets its state.
   ===================================================================== */
(function(){
const ST = window.STUDIO, put = ST.put;
const host = document.createElement('section');
host.id = 'st-dice'; host.setAttribute('aria-label', 'Dice');
const DIE = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="8" r="1.8" fill="currentColor"/><circle cx="16" cy="16" r="1.8" fill="currentColor"/><circle cx="16" cy="8" r="1.8" fill="currentColor"/><circle cx="8" cy="16" r="1.8" fill="currentColor"/></svg>';
const THROWS = [['var', 'Vary', '/'], ['fresh', 'New', 'R⇧ /'], ['wild', 'Wild', '⇧⌥ /']];
const AIMS = [['beat', 'Beat', 'every channel'], ['notes', 'Notes', '⌃n'], ['sound', 'Sound', '`'], ['vel', 'Feel', '⌃v'], ['slot', 'Slot', 'the open tile'], ['song', 'Song', 'a whole song']];
host.innerHTML = `<button type="button" class="dz-chip" id="dz-chip" title="dice — click to vary, hover for more"><span class="dz-die" id="dz-die">${DIE}</span><b>Dice</b><span id="dz-now"></span><span class="st-cap">/</span></button>`
  + `<div class="dz-pop">`
  + THROWS.map(([m, n, k]) => `<button type="button" class="dz-t" id="dz-t-${m}" data-mode="${m}"><b>${n}</b><span class="st-cap">${k}</span></button>`).join('')
  + `<span class="dz-sep"></span><span class="dz-at">at</span>`
  + AIMS.map(([a, n, k]) => `<button type="button" class="dz-a" id="dz-a-${a}" data-aim="${a}" title="${k}"><b>${n}</b><span>${k}</span></button>`).join('')
  + `<span class="dz-sep"></span><span class="dz-auto" id="dz-auto"></span><span class="dz-last" id="dz-last"></span></div>`;
document.getElementById('st-top').insertBefore(host, document.getElementById('st-rec'));

/* what the key would aim at right now — rollKey's own rule, read not copied
   loosely: a held scope wins, then the layer decides */
function keyAim() {
  if (S.layer === -1) return 'song';
  if (HOLD.i) return 'sound';
  if (HOLD.v) return 'vel';
  if (HOLD.n) return 'notes';
  return S.layer === 0 ? 'beat' : 'notes';
}
let pick = null;                 // the mouse's aim; null = follow the key
const aimNow = () => pick || keyAim();
const usable = a => a === 'slot' ? S.layer >= 2 && !S.mSel : a === 'beat' ? S.layer === 0 || pick === 'beat' : true;

host.addEventListener('click', e => {
  const a = e.target.closest('.dz-a'), t = e.target.closest('.dz-t') || e.target.closest('.dz-chip');
  if (a) { pick = pick === a.dataset.aim ? null : a.dataset.aim; ST.moved(); return; }
  if (!t) return;
  const mode = t.dataset.mode || 'var', aim = aimNow();
  if (aim === 'slot') { if (S.layer >= 2) rollSlot(); else flash('slot dice: go into a rack first (return)'); }
  else if (aim === 'song') { pushUndo('song gen'); genSong(mode === 'wild'); }
  else roll(mode, aim === 'beat' ? null : aim);
  rolled = performance.now();
});

/* the last throw is whatever the engine flashed that starts with a die's mark */
let lastRoll = '', rolled = -1, seenFlash = '';
ST.texts.push(() => {
  const now = aimNow();
  for (const [a] of AIMS) {
    const held = (a === 'sound' && HOLD.i) || (a === 'vel' && HOLD.v) || (a === 'notes' && HOLD.n);
    put(document.getElementById('dz-a-' + a), 'dz-a' + (a === now ? ' on' : '') + (held ? ' held' : '') + (pick === a ? ' picked' : '') + (usable(a) ? '' : ' off'), 'class');
  }
  if (flashMsg !== seenFlash) {
    seenFlash = flashMsg;
    if (/^[~☆⚡⟳]|roll|generated|variations/.test(flashMsg)) { lastRoll = flashMsg; rolled = performance.now(); }
  }
  put(document.getElementById('dz-last'), lastRoll);
  put(document.getElementById('dz-now'), AIMS.find(x => x[0] === now)[1]);
  put(document.getElementById('dz-auto'), AUTORND.on ? '⟳ every loop · ch ' + AUTORND.ch + ' · ' + AUTORND.scope : '');
  put(host, 'st-dice' + (AUTORND.on ? ' auto' : ''), 'class');
});

/* a throw spins the die and flashes the bar, on the canvas-free path: one
   transform for 600ms, nothing rebuilt */
const die = document.getElementById('dz-die');
ST.draws.push(() => {
  const t = rolled < 0 ? 1 : Math.min(1, (performance.now() - rolled) / 600);
  const s = t < 1 ? 1 - Math.pow(1 - t, 3) : 1;
  const tf = t < 1 ? 'rotate(' + (s * 360).toFixed(1) + 'deg) scale(' + (1 + 0.35 * Math.sin(Math.PI * t)).toFixed(3) + ')' : '';
  if (die.style.transform !== tf) die.style.transform = tf;
});
ST.moved();
})();
