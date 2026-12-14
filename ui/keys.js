"use strict";
/* =====================================================================
   TEN · Studio — step 3: your keyboard, drawn.
   The real map, not a picture of one: every letter shows the note it plays
   right now (scale, key, chord, piano or full layout all go through kbNote),
   the digits are the channels in their colours, and the few controls whose
   bare meaning is fixed say what they do. A key whose bare meaning depends on
   what is open is drawn plain rather than labelled with a guess.

   Labels come from the browser's own layout map where it offers one, so an
   AZERTY or Dvorak board shows its own letters on the keys that play.

   What is held is read from the keyboard events themselves (window, capture
   phase, read-only) so modifiers and controls light too; latched notes come
   from the engine's noteLatch. Lighting is a class flip on change, never a
   rebuild; the afterglow of a press is drawn on the canvas.
   ===================================================================== */
(function(){
const ST = window.STUDIO, put = ST.put, HUE = ST.HUE;

/* ANSI, 15 units a row. [code, width] */
const ROWS = [
  [['Backquote',1],['Digit1',1],['Digit2',1],['Digit3',1],['Digit4',1],['Digit5',1],['Digit6',1],['Digit7',1],['Digit8',1],['Digit9',1],['Digit0',1],['Minus',1],['Equal',1],['Backspace',2]],
  [['Tab',1.5],['KeyQ',1],['KeyW',1],['KeyE',1],['KeyR',1],['KeyT',1],['KeyY',1],['KeyU',1],['KeyI',1],['KeyO',1],['KeyP',1],['BracketLeft',1],['BracketRight',1],['Backslash',1.5]],
  [['CapsLock',1.75],['KeyA',1],['KeyS',1],['KeyD',1],['KeyF',1],['KeyG',1],['KeyH',1],['KeyJ',1],['KeyK',1],['KeyL',1],['Semicolon',1],['Quote',1],['Enter',2.25]],
  [['ShiftLeft',2.25],['KeyZ',1],['KeyX',1],['KeyC',1],['KeyV',1],['KeyB',1],['KeyN',1],['KeyM',1],['Comma',1],['Period',1],['Slash',1],['ShiftRight',2.75]],
  [['ControlLeft',1.25],['AltLeft',1.25],['MetaLeft',1.25],['Space',5.75],['MetaRight',1.25],['AltRight',1.25],['ArrowLeft',1],['ArrowUD',1],['ArrowRight',1]]
];
/* bare keys whose meaning does not move: label = what it does */
const CTRL = {
  Tab: ['rec', 'tab', 'rec'], Space: ['play · stop', 'space', 'go'], Slash: ['dice', '/', 'dice'],
  Comma: ['oct −', ',', 'go'], Period: ['oct +', '.', 'go'], Enter: ['in', 'return', 'go'],
  Backspace: ['', '⌫', 'plain'], ShiftLeft: ['global', '⇧', 'mod'], ShiftRight: ['nav', '⇧', 'mod'],
  ControlLeft: ['', '⌃', 'mod'], AltLeft: ['', '⌥', 'mod'], MetaLeft: ['', '⌘', 'mod'], MetaRight: ['', '⌘', 'mod'],
  AltRight: ['', '⌥', 'mod'], CapsLock: ['', '⇪', 'plain'],
  ArrowLeft: ['', '←', 'arrow'], ArrowRight: ['', '→', 'arrow'], ArrowUD: ['', '↑↓', 'arrow']
};
const FALLBACK = { Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/' };
let layout = null;   // the browser's code -> printed character, where it gives one
if (navigator.keyboard && navigator.keyboard.getLayoutMap)
  navigator.keyboard.getLayoutMap().then(m => { layout = m; ST.moved(); }).catch(() => {});
const printed = code => (layout && layout.get(code)) || FALLBACK[code]
  || (code.startsWith('Key') ? code.slice(3).toLowerCase() : code.startsWith('Digit') ? code.slice(5) : '');

/* ---- the DOM: built once ---- */
const slot = document.querySelector('#st-center > .st-slot');
const host = document.createElement('section');
host.id = 'st-keys'; host.setAttribute('aria-label', 'Your keyboard');
host.innerHTML = `<div class="sk-head"><span class="st-lbl">Your keyboard</span><span id="sk-info"></span></div>
<div class="sk-board">${ROWS.map(r => `<div class="sk-row">${r.map(([c, w]) =>
  `<div class="sk" id="sk-${c}" data-code="${c}" style="--w:${w}"><b></b><span></span></div>`).join('')}</div>`).join('')}</div>`;
slot.replaceWith(host);
const K = {};
for (const r of ROWS) for (const [c] of r) { const n = document.getElementById('sk-' + c); K[c] = { n, top: n.firstChild, sub: n.lastChild }; }
const info = document.getElementById('sk-info');

/* ---- what is physically down: read-only listeners, capture phase ---- */
const down = new Set(), glow = new Map();
const press = c => { if (c === 'ArrowUp' || c === 'ArrowDown') c = 'ArrowUD'; return c; };
addEventListener('keydown', e => { const c = press(e.code); if (!K[c] || down.has(c)) return; down.add(c); glow.set(c, performance.now()); }, true);
addEventListener('keyup', e => { down.delete(press(e.code)); }, true);
addEventListener('blur', () => down.clear());

/* ---- the mouse plays it: press a key and it is pressed, through the real
   handler; slide across and the next one is pressed as the last lets go.
   Modifiers and dead keys are not buttons — a click cannot hold a modifier
   in any useful way. ---- */
const NOCLICK = /^(Shift|Control|Alt|Meta|Caps)/;
let mouseKey = null;
const codeAt = (node, e) => {
  const c = node.dataset.code;
  if (c !== 'ArrowUD') return c;
  const b = node.getBoundingClientRect(); return e.clientY < b.top + b.height / 2 ? 'ArrowUp' : 'ArrowDown';
};
const keyName = c => c === 'Space' ? ' ' : /^(Arrow|Tab|Enter|Backspace)/.test(c) ? c : printed(c) || c;
const mDown = c => { mouseKey = c; ST.keyDown(c, { key: keyName(c) }); };
const mUp = () => { if (mouseKey) { const c = mouseKey; mouseKey = null; ST.keyUp(c, { key: keyName(c) }); } };
host.addEventListener('pointerdown', e => {
  const n = e.target.closest('.sk'); if (!n || e.button !== 0 || NOCLICK.test(n.dataset.code)) return;
  e.preventDefault(); mDown(codeAt(n, e));
});
host.addEventListener('pointerover', e => {
  if (!mouseKey || !(e.buttons & 1)) return;
  const n = e.target.closest('.sk'); if (!n || NOCLICK.test(n.dataset.code)) return;
  const c = codeAt(n, e); if (c === mouseKey) return;
  mUp(); mDown(c);
});
addEventListener('pointerup', mUp); addEventListener('pointercancel', mUp); addEventListener('blur', mUp);

const isNote = code => kbFull() ? KBSEQ.includes(code) : (code in NOTEKEYS_PIANO);
const pitchOf = code => {
  try {
    if (kbFull()) return kbNote(code);
    const o = NOTEKEYS_PIANO[code]; return o == null ? null : o;
  } catch (_) { return null; }
};
const PCN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

/* ---- text: what each key is, at ≤30 Hz, written only on change ---- */
ST.texts.push(() => {
  const root = CFG.scaleOn ? (CFG.key | 0) : 0;
  for (const r of ROWS) for (const [c] of r) {
    const k = K[c];
    let top = '', sub = printed(c), kind = 'plain', hue = '';
    if (isNote(c)) {
      const p = pitchOf(c);
      if (p != null) { const pc = ((p % 12) + 12) % 12; top = PCN[pc]; kind = pc === root ? 'root' : 'note'; }
    } else if (/^Digit\d$/.test(c)) {
      const i = +c.slice(5), pr = i ? S.presets[i] : null;
      top = String(i); sub = i ? ((pr && pr.name) || '') : 'master';
      kind = 'ch' + ((i === 0 ? S.mSel : i === S.curPreset && !S.mSel) ? ' sel' : ''); hue = HUE[i];
    } else if (CTRL[c]) { [top, sub, kind] = CTRL[c]; if (!top) { top = sub; sub = ''; } }
    else { top = printed(c); sub = ''; }
    put(k.top, top, 'top' + c); put(k.sub, sub, 'sub' + c);
    put(k.n, 'sk k-' + kind.split(' ').join(' k-'), 'class');
    if (hue && k.hue !== hue) { k.hue = hue; k.n.style.setProperty('--hue', hue); }
  }
  const o = S.oct | 0;
  put(info, (kbFull() ? 'full keyboard' : 'piano layout') + ' · octave ' + (o > 0 ? '+' + o : o)
    + (CFG.scaleOn ? ' · ' + KEYN[CFG.key | 0] + ' ' + SCALES[CFG.scale | 0][0] : ' · chromatic'));
});

/* put() keys its cache on node.id + prop: the label spans have no id, so give
   every write its own key through the prop argument (done above). Lighting
   happens per frame, as a class flip only when the set changed. */
const lit = new Map();
function light() {
  for (const c in K) {
    const want = (down.has(c) ? 2 : 0) | (noteLatch.has(c) ? 1 : 0);
    if ((lit.get(c) | 0) === want) continue;
    lit.set(c, want);
    K[c].n.classList.toggle('on', !!(want & 2));
    K[c].n.classList.toggle('held', !!(want & 1));
  }
}

/* ---- measure: size the board to its box, find each key for the glow ---- */
let R = {};
ST.measures.push(r => {
  const b = host.getBoundingClientRect();
  const u = Math.max(28, Math.min((b.width - 14 * 6) / 15, (b.height - 40 - 4 * 6) / 5));
  host.style.setProperty('--u', u.toFixed(1) + 'px');
  R = {};
  for (const c in K) R[c] = r(K[c].n);
});

/* ---- draw: the afterglow of a press, every frame ---- */
ST.draws.push(g => {
  light();
  const now = performance.now();
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [c, t0] of glow) {
    const a = 1 - (now - t0) / 450, B = R[c];
    if (a <= 0 || !B) { if (!down.has(c)) glow.delete(c); continue; }
    const col = /^Digit/.test(c) ? HUE[+c.slice(5)] : c === 'Tab' ? '#FF5A50' : c === 'Slash' ? '#A88BFF' : '#4FD8F0';
    const cx = B.x + B.w / 2, cy = B.y + B.h / 2, rad = Math.max(B.w, B.h) * (0.7 + 0.5 * (1 - a));
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
    gr.addColorStop(0, col + Math.round(a * 120).toString(16).padStart(2, '0')); gr.addColorStop(1, col + '00');
    g.fillStyle = gr; g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }
  g.restore();
});

ST.moved();
})();
