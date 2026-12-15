"use strict";
/* =====================================================================
   TEN · Studio — FIRST STEPS.

   Gad, 2026-12-15: "easy to discover how to start". Six things, one at a time, on
   the line above the keys: what to press, with the key ringed on the board and
   the same thing ringed for the mouse. It is never a window and never in the
   way: anything else that has something to say takes the line.

   A step is done when the ENGINE shows it was done, however you did it, so
   somebody who already knows skips through by playing. Done once, it is gone;
   Settings brings it back. Reads only. What is done is kept in
   localStorage 'ten-start', which is this face's own.
   ===================================================================== */
(function(){
const ST = window.STUDIO, KEY = 'ten-start';
const kb = s => '<kbd>' + s + '</kbd>';
const STEPS = [
  { id: 'beat', keys: ['Space'], el: '#st-play', say: () => kb('space') + ' starts the beat' },
  { id: 'play', keys: ['KeyA', 'KeyS', 'KeyD', 'KeyF'], say: () => 'Now play along on ' + kb('A') + kb('S') + kb('D') + kb('F') + ', your ' + (isKit(S.presets[S.curPreset]) ? 'drums' : 'notes') },
  { id: 'keep', keys: ['Tab'], el: '#st-rec', say: () => ST.unkept() ? 'The outlined notes are yours: ' + kb('tab') + ' puts them in the loop' : 'Play a few notes, then ' + kb('tab') + ' puts them in the loop' },
  { id: 'pick', keys: ['Digit5', 'Digit6', 'Digit7', 'Digit8'], say: () => 'Pick another sound: ' + kb('1') + ' to ' + kb('9') + ', or click a channel' },
  { id: 'dice', keys: ['Slash'], el: '#st-dice', say: () => 'Out of ideas? ' + kb('/') + ' writes a part for you' },
  { id: 'sound', keys: ['Enter'], el: '#ss-fold', say: () => kb('return') + ' opens the sound, so you can change it' },
  { id: 'rest', get keys() { return S.layer >= 2 ? ['Escape'] : []; }, el: '#st-nav-find', say: () => S.layer >= 2 ? kb('esc') + ' goes back to the notes' : kb('⌘') + kb('F') + ' finds everything else. Rest the mouse on anything to see its key' }
];
let done = {}; try { done = JSON.parse(localStorage[KEY] || '{}') || {}; } catch (_) {}
const keep = () => { try { localStorage[KEY] = JSON.stringify(done); } catch (_) {} };
const mark = id => { if (!done[id]) { done[id] = 1; keep(); } };
ST.firstSteps = on => { done = {}; if (!on) for (const s of STEPS) done[s.id] = 1; keep(); at = null; was = null; ST.moved(); };

const head = document.querySelector('#st-keys .sk-head'), box = document.createElement('span'); box.id = 'st-start'; head.appendChild(box);
let at = null, was = null, html = '', ringed = null, openAt = 0;
box.addEventListener('click', e => { if (e.target.closest('button')) ST.firstSteps(false); });

/* what happened since the last look: each asks the engine, not the key */
addEventListener('keydown', e => { if (e.code === 'Slash' && !e.repeat && S.layer >= 1 && at && at.id === 'dice' && !document.querySelector('#st-find.open')) mark('dice'); }, true);
addEventListener('click', e => { if (at && at.id === 'dice' && e.target.closest('#st-dice button')) mark('dice'); }, true);
const sum = pi => { const l = S.patterns[S.editPat] && S.patterns[S.editPat].lanes[pi]; return l ? l.events.length + '|' + l.events.reduce((a, e) => a + e.t, 0) : ''; };
function watch() {
  const uk = ST.unkept(), pi = S.layer >= 2 ? S.editSnd : S.curPreset, now = { pi, uk: !!uk, sum: sum(pi) };
  if (T.playing) mark('beat');
  if (uk) mark('play');
  if (was && was.pi === pi && was.uk && !uk && was.sum !== now.sum) { mark('play'); mark('keep'); }
  if (at && at.id === 'pick' && was && was.pi !== pi) mark('pick');
  if (S.layer >= 2) mark('sound');
  if (at && at.id === 'rest') { openAt = openAt || performance.now(); if (document.querySelector('#st-find.open') || (S.layer === 1 && performance.now() - openAt > 12000)) mark('rest'); } else openAt = 0;
  was = now;
}
ST.texts.push(() => {
  if (STEPS.some(s => !done[s.id])) watch();
  /* notes waiting to be kept are the news, whatever step this is */
  const i = !done.keep && ST.unkept() ? 2 : STEPS.findIndex(s => !done[s.id]); at = i < 0 ? null : STEPS[i];
  const on = !!at && ST.idle && S.layer >= 1 && !PICK && !S.mSel;
  ST.next = on ? at.keys : null;
  const h = on ? '<i>' + STEPS.map((_, n) => '<u' + (n === i ? ' class="now"' : done[STEPS[n].id] ? ' class="did"' : '') + '></u>').join('') + '</i><span>' + at.say() + '</span><button type="button">skip</button>' : '';
  if (h !== html) { html = h; box.innerHTML = h; head.classList.toggle('starting', on); ST.moved(); }
  const el = on && at.el ? document.querySelector(at.el) : null;
  if (el !== ringed) { if (ringed) ringed.removeAttribute('data-next'); if (el) el.setAttribute('data-next', ''); ringed = el; }
});
})();
