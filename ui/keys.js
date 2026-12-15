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

   HOLD something and the keys say what they do NOW (Gad, 2026-12-15: "more
   intuitive"): ⌃ names the racks, a held scope puts its dials on the arrows
   and pairs, ⇧ and ⌥ show their settings and tools, a held digit its clips.
   Read off the engine's own tables (OPTRACK, its mag row, MAGPAIR), so a
   binding that moves there moves here; a key with no meaning goes dark.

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
/* on the desk and inside a sound alike, these four are the channel's mix (the
   master's volume on 0), and \\ held is the sound scope */
const MIX = { Minus: ['vol −', '-', 'mix'], Equal: ['vol +', '=', 'mix'], BracketLeft: ['pan L', '[', 'mix'], BracketRight: ['pan R', ']', 'mix'], Backslash: ['sound', '\\', 'mix'] };
const FALLBACK = { Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/' };
let layout = null;   // the browser's code -> printed character, where it gives one
if (navigator.keyboard && navigator.keyboard.getLayoutMap)
  navigator.keyboard.getLayoutMap().then(m => { layout = m; ST.moved(); }).catch(() => {});
const printed = code => (layout && layout.get(code)) || FALLBACK[code]
  || (code.startsWith('Key') ? code.slice(3).toLowerCase() : code.startsWith('Digit') ? code.slice(5) : '');

/* ---- the DOM: built once ---- */
const slot = document.getElementById('st-kb');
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

/* ---- THE LAYERS: what the keys mean while something is held. Each returns
   code → [word, small print, class], a line for the header, and `keep` — the
   keys that still do what they did (notes under a riding or latched scope). ---- */
const W = () => ST.word;
const SCN = { keytrack: 'key track', saturation: 'sat', quality: 'quality', mod: 'mod here', sound: 'osc' };
const scopeWord = T2 => SCN[T2.name] || T2.name;
const SHIFT = { KeyQ: 'snap', KeyO: 'rec mode', KeyB: 'tap tempo', KeyM: 'click', KeyP: 'step edit', Semicolon: 'mute', Quote: 'solo' };
const TOOLS = { KeyC: 'copy', KeyX: 'cut', KeyV: 'paste', KeyZ: 'undo', KeyS: 'save', KeyN: 'new set', KeyL: 'load', KeyE: 'export', KeyI: 'import', KeyK: 'scale', KeyM: 'click', KeyB: 'tap tempo', KeyO: 'rec mode', KeyQ: 'snap', KeyJ: 'copy json' };
/* ⌃'s other letters, from inside a scope: quieter, so the dials of the one you
   hold read first */
const others = (out, kind) => { for (const c in OPTRACK) if (!out[c]) out[c] = [scopeWord(OPTRACK[c]), printed(c), kind]; if (!out.KeyV) out.KeyV = ['feel', printed('KeyV'), kind]; if (!out.KeyN) out.KeyN = ['notes', printed('KeyN'), kind]; return out; };
const racks = out => { for (const c in OPTRACK) if (!out[c]) out[c] = [scopeWord(OPTRACK[c]), printed(c), 'lay']; return out; };
function scopeLayer(H) {
  const T2 = OPTRACK[H.c], out = {}, riding = ALTSUS.has(H.c), latched = HOLD.optLatched, hue = HUE[H.ch];
  const two = (a, b, word, sa, sb) => { if (word) { out[a] = [word, sa, 'lay']; out[b] = [word, sb, 'lay']; } };
  let line = '';
  if (H.nav) {
    const C = magCtx(H); if (!C) return null;
    const w = key => { const F = magSpec(C, magKey(key, C.slot)); return F ? W().param(F.spec.lbl, T2.id) : ''; };
    const up = w(magCur(H, C)), side = w(C.mag.sec);
    if (up) out.ArrowUD = [up, '↑↓', 'lay now']; two('ArrowLeft', 'ArrowRight', side, '←', '→');
    const pairs = [];
    for (const P of MAGPAIR) { const x = w(C.mag[P.cell]); two(P.lo, P.hi, x, '−', '+'); if (x) pairs.push(P.lbl + ' ' + x); }
    /* the letter still down: its sub-fields (env: a d s r). Riding: the next scope */
    if (!riding && !latched && C.mag.keys) for (const c in C.mag.keys) { const x = w(C.mag.keys[c]); if (x) out[c] = [x, printed(c), 'lay' + (C.mag.keys[c] === H.fld ? ' now' : '')]; }
    C.list.slice(0, 9).forEach((si, n) => { out['Digit' + (n + 1)] = [String(n + 1), scopeWord(T2), 'lay' + (si === C.si ? ' now' : '')]; });
    if (C.list.length < 9) out['Digit' + (C.list.length + 1)] = ['+', 'new', 'lay'];
    if (!latched) out.Backspace = ['remove', '⌫', 'lay'];
    line = [up && '↑↓ ' + up, side && '←→ ' + side, ...pairs].filter(Boolean).join('   ');
  } else {
    const D = T2.dial, sl = optSlot(H.ch, H.c, false); if (!sl) return null;
    const at = Math.round(sl[D.p]), dw = T2.name === 'arp' ? 'rate' : 'hits';
    out.ArrowUD = [dw, '↑↓', 'lay now']; two('Minus', 'Equal', dw, '−', '+');
    if (T2.mode) two('ArrowLeft', 'ArrowRight', 'order', '←', '→');
    if (T2.size) two('Comma', 'Period', 'octaves', '−', '+');
    for (let n = 0; n < Math.min(10, D.n()); n++) out['Digit' + (n + 1) % 10] = [String(D.lbl(n)).split(' ')[0], '', 'lay' + (n === at ? ' now' : '')];
    if (!latched) out.Backspace = ['remove', '⌫', 'lay'];
    line = '↑↓ ' + dw + (T2.mode ? '   ←→ order' : '') + (T2.size ? '   , . octaves' : '');
  }
  if (!latched) others(out, riding ? 'lay' : 'lay empty');
  if (riding) { delete out.KeyV; delete out.KeyN; }        // the letters play there
  out[H.c] = [scopeWord(T2), printed(H.c), 'lay now'];
  /* a rack scope swallows every pair, the ones it has no dial for too; the arp
     and euclid leave the rest of the desk alone */
  return { id: 'scope', out, hue, keep: riding || latched, desk: !H.nav, dead: (H.nav ? 'Minus Equal BracketLeft BracketRight Semicolon Quote Comma Period ' : T2.size ? '' : 'Comma Period ') + (latched ? '' : 'Backslash Slash Backspace'), line: scopeWord(T2) + ' · ch ' + H.ch + '   ' + line };
}
function layerNow() {
  if (S.layer < 1) return null;
  if (HOLD.opt) { const l = scopeLayer(HOLD.opt); if (l) return l; }
  if (HOLD.dig >= 0) {
    const pi = HOLD.dig, out = {};
    for (let k = 0; k < 26; k++) { const c = 'Key' + String.fromCharCode(65 + k);
      const has = pi === 0 ? !!(S.scenes && S.scenes[k]) : !!(S.clips && S.clips[pi] && S.clips[pi][k]), at = (pi === 0 ? S.sceneAt | 0 : (S.clipAt && S.clipAt[pi]) | 0) === k;
      out[c] = [CLIPKEYS[k].toUpperCase(), at ? 'here' : has ? 'clip' : '', at ? 'lay now' : has ? 'lay' : 'lay empty']; }
    if (pi) out.Backspace = ['clear notes', '⌫', 'lay'];
    return { id: 'clips', out, hue: HUE[pi], desk: true, line: pi === 0 ? 'a letter sends every channel to that clip · with ⇧, to a scene' : 'a letter starts that clip on ch ' + pi + ' · an empty one records it' };
  }
  if (HOLD.i) { const out = {}, two = (a, b, w) => { out[a] = [w, '‹', 'lay']; out[b] = [w, '›', 'lay']; };
    /* a kit has neither a preset dial nor a type, a take no preset: instAction
       says "no prst on a kit channel". The digits are the library's first ten. */
    const ci = S.curPreset, p = S.presets[ci], kit = isKit(p), pre = !kit && !isAudioCh(ci) && !isGranCh(ci);
    if (pre) two('BracketLeft', 'BracketRight', 'preset'); if (!kit) two('Semicolon', 'Quote', 'type'); two('Comma', 'Period', 'engine');
    libAll().filter(en => en && en.cat === (p.cat || 'misc')).slice(0, 10).forEach((en, n) => { out['Digit' + (n + 1) % 10] = [en.name, String((n + 1) % 10), en.name === p.name ? 'lay now' : 'lay']; });
    if (pre) out.ArrowUD = ['preset', '↑↓', 'lay']; if (!kit) { out.ArrowLeft = ['type', '←', 'lay']; out.ArrowRight = ['type', '→', 'lay']; }
    out.Slash = ['dice', 'sound', 'lay']; out.Backslash = ['sound', '\\', 'lay now'];
    return { id: 'sound', out, hue: HUE[ci], keep: true, dead: 'BracketLeft BracketRight Semicolon Quote ArrowUD ArrowLeft ArrowRight', line: 'the sound of ch ' + ci + '   digits pick a preset' + (kit ? '' : "   ; ' type") + '   , . engine   / dice' }; }
  if (HOLD.v || HOLD.n) { const v = HOLD.v, c = v ? 'KeyV' : 'KeyN', out = { ArrowUD: [v ? 'harder' : 'octave', '↑↓', 'lay now'], ...(v ? {} : { ArrowLeft: ['semitone', '←', 'lay'], ArrowRight: ['semitone', '→', 'lay'] }), Slash: ['dice', v ? 'feel' : 'notes', 'lay'] };
    out[c] = [v ? 'feel' : 'notes', printed(c), 'lay now'];
    if (!v) out.Backspace = ['clear notes', '⌫', 'lay'];
    return { id: v ? 'feel' : 'notes', desk: true, dead: 'Minus Equal Backslash Comma Period' + (v ? ' Backspace ArrowLeft ArrowRight' : ''), out: others(out, 'lay empty'), hue: HUE[S.curPreset], line: (v ? 'how hard ch ' + S.curPreset + ' plays   ↑↓' : 'the pitch of ch ' + S.curPreset + '   ↑↓ octave   ←→ semitone') + '   / dice' }; }
  if (KM.scp) { const out = racks({}); out.KeyV = ['feel', printed('KeyV'), 'lay']; out.KeyN = ['notes', printed('KeyN'), 'lay'];
    return { id: 'racks', desk: true, dead: 'Comma Period Minus Equal Backslash', out, hue: HUE[S.curPreset], line: 'hold a letter to open that part of ch ' + S.curPreset }; }
  if (KM.shl) { const out = {}; for (const c in SHIFT) out[c] = [SHIFT[c], printed(c), 'lay'];
    const pat = S.patterns[S.editPat]; for (const i of CHANS()) if (i) { const m = pat && pat.lanes[i] && pat.lanes[i].mute; out['Digit' + i] = [String(i), m ? 'muted' : 'mute', m ? 'lay now' : 'lay']; }
    out.Comma = ['softer', ',', 'lay']; out.Period = ['harder', '.', 'lay'];
    return { id: 'shift', desk: true, out, hue: '#8CF0D2', line: 'for the whole instrument   digits mute   esc settings' }; }
  if (HOLD.t) { const out = {}; for (const c in TOOLS) out[c] = [TOOLS[c], printed(c), 'lay']; 
    /* tools claims its own letters and lets the rest through: they still play */
    return { id: 'tools', desk: true, play: /^Key/, out, hue: '#FFB547', line: 'tools · with ⇧: redo, save as, whole patch' }; }
  if (S.mSel) { const out = {}; for (const c in DJCODE) out[c] = [W().kind('fx', djName(DJCODE[c])), printed(c), 'lay pad' + (djHeld[DJCODE[c]] || djLatch[DJCODE[c]] ? ' now' : '')];
    for (const c in GMCODE) out[c] = [GMFX[GMCODE[c]].n, printed(c), 'lay pad' + (gmHeld[GMCODE[c]] || gmLatch[GMCODE[c]] ? ' now' : '')];
    return { id: 'pads', desk: true, play: /^Key[QWERTYUIOP]$/, out, hue: '#E8EAF0', stay: true, line: 'hold a pad: effects on the home row, note tricks under it' }; }
  return null;
}
/* for tools/probe.js: the legend as it would be drawn right now */
ST.keyLayer = layerNow;
/* a tap is not a hold: the legend waits a moment, so playing fast never
   flickers it. Once one is up, the next replaces it at once. */
const HOLDMS = 160;
let LY = null, seenAt = 0, shown = false;
function layerTick() {
  const l = layerNow(), t = performance.now();
  if (!l) { LY = null; seenAt = 0; shown = false; return; }
  if (!seenAt) seenAt = t;
  if (shown || l.stay || t - seenAt >= HOLDMS) { shown = true; LY = l; }
}

/* ---- text: what each key is, at ≤30 Hz, written only on change ---- */
ST.texts.push(() => {
  layerTick();
  const root = CFG.scaleOn ? (CFG.key | 0) : 0;
  CTRL.ArrowUD[2] = S.layer >= 2 ? 'arrow' : 'plain';     // on the desk ↑↓ has nothing to turn
  CTRL.Enter[0] = S.layer === 1 ? 'shape' : '';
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
    else if (MIX[c] && S.layer >= 1 && !(S.mSel && /^Bracket/.test(c))) [top, sub, kind] = MIX[c];
    else { top = printed(c); sub = ''; }
    if (LY) {
      const a = LY.out[c];
      if (a) { [top, sub, kind] = a; hue = LY.hue || hue; }
      else if (/^(Shift|Control|Alt|Meta)/.test(c) || (LY.keep && !/^Digit/.test(c) && !(LY.dead || '').includes(c)) || (LY.digits && /^Digit/.test(c)) || (LY.play && LY.play.test(c)) || (LY.desk && !isNote(c) && !(LY.dead || '').includes(c)) || /^(Space|Tab|Enter)$/.test(c)) { /* as it was */ }
      else { top = isNote(c) || !CTRL[c] ? printed(c) : top; sub = ''; kind = 'dark'; }
    }
    put(k.top, top, 'top' + c); put(k.sub, sub, 'sub' + c);
    put(k.n, 'sk k-' + kind.split(' ').join(' k-'), 'class');
    if (hue && k.hue !== hue) { k.hue = hue; k.n.style.setProperty('--hue', hue); }
  }
  const o = S.oct | 0;
  const said = performance.now() < flashUntil ? flashMsg : '';
  put(info, said || (LY && LY.line) || (kbFull() ? 'full keyboard' : 'piano layout') + ' · octave ' + (o > 0 ? '+' + o : o)
    + (CFG.scaleOn ? ' · ' + KEYN[CFG.key | 0] + ' ' + SCALES[CFG.scale | 0][0] : ' · chromatic'));
  put(info, said ? 'said' : LY ? 'lay' : '', 'class');
  put(host, LY ? 'layer' : '', 'class');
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
  /* height is what runs out, not width: a key is as wide as a word needs */
  host.style.setProperty('--uw', Math.min((b.width - 14 * 6) / 15, u * 1.42).toFixed(1) + 'px');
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
