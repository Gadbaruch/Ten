#!/usr/bin/env node
/* EVERY MESSAGE THE ENGINE CAN SHOW, CHECKED FOR WORDS.
   Pulls each flash(…) out of index.html, runs its own expression with stand-in
   values (several, so both sides of a ?: come up), and puts the text through
   ui/words.js + ui/says.js. Fails if what a player would read still has a
   glyph, a channel number or one of the old names in it.
     node tools/says.js        the ones that fail
     node tools/says.js all    every message, before and after */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const names = ['', 'Kick', 'Snare', 'Hats', 'Perc', 'Bass', 'Chords', 'Keys', 'Lead', 'Cloud'];
Object.assign(globalThis, { window: globalThis, STUDIO: {}, S: { presets: names.map(n => n ? { name: n, mix: { pan: 0.3 } } : null), curPreset: 4 }, T: { playing: false }, flashUntil: 0, focusCh: () => 4, procPresets: () => [], document: { getElementById: () => null } });
for (const f of ['words', 'says']) (0, eval)(fs.readFileSync(path.join(root, 'ui/' + f + '.js'), 'utf8').replace('"use strict";', ''));
/* the hardware pages: a board's own diagnostics, read by whoever is wiring one up */
const HARD = /^(hid|LEARN|learn |CALIBRATE|calibration|soft |now 10|hard |those two passes|◎ (calibrated|hid)|yellow = |lights back|write failed|fun60|led write|window — velocity|floor — |the board sent|code error|retune|auto-roll stopped|unhandled|slot 65|· \S+ (→|—)|focused|timeline O)/;
const BAD = /[◉☆▣⟲⟳~⚡●✂◎♪⚙◆◄↩✎▦▶↕◂▸✓▲▼]|\bch \d|(?<!←)→|—|\S·\S|\b(modcap|snapshot|slot|rack|scope|prep|lane|quantize|automation|retro|cmd|undefined|NaN|velocity \d)\b/;
const magic = v => { const p = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => v : k === 'length' ? +v || 2 : k === 'toFixed' || k === 'toUpperCase' || k === 'toLowerCase' || k === 'trim' ? () => v : k === Symbol.iterator ? function* () { yield v; } : p, apply: () => p, has: () => true }); return p; };
const always = v => new Proxy({}, { get: () => v });
const REAL = { Math, JSON, Object, Number, String, Array, destLabel: () => 'filter1·freq', MSRC: always('lfo'), gridName: () => '16ths', UNIT_NAMES: always('bar'), CLIPKEYS: always('b'), CATS: always('bass'), fmtLen: () => '2 bar', NN: always('D#') };
let n = 0, bad = 0; const seen = new Set(), re = /(?<![\w.])flash\(/g; let m;
while ((m = re.exec(src))) {
  let i = re.lastIndex, d = 1, q = null; const st = i;
  for (; d && i < src.length; i++) { const c = src[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; } if (c === "'" || c === '`' || c === '"') q = c; else if (c === '(') d++; else if (c === ')') d--; }
  const body = src.slice(st, i - 1), line = src.slice(0, st).split('\n').length;
  if (!/['`"]/.test(body)) continue;
  for (const v of ['4', '0', '1', 'filter']) {
    const w = new Proxy({}, { has: () => true, get: (t, k) => k === Symbol.unscopables ? undefined : k in REAL ? REAL[k] : k === 'undefined' ? undefined : magic(v) });
    let out; try { out = new Function('w', 'with(w){return [' + body + '][0]}')(w); out = '' + out; } catch (_) { continue; }
    if (seen.has(out) || HARD.test(out) || /native code|^lane (.+) \1 \1|NaN|\[object|undefined/.test(out) || out.split('filter').length > 3 || (v === 'filter' && /\b(ch|channel|slot|cue|set|take|last|snapped) ?filter|filter(bpm|ms|b\b|\d| bars?\b|×)/.test(out)) || (v === '0' && /\bch(annel)? 0/.test(out))) continue; seen.add(out); n++;
    const said = STUDIO.word.flash(out), no = BAD.test(said);
    if (no) bad++; if (no || process.argv[2] === 'all') console.log((no ? '✗ ' : '  ') + line + ': ' + JSON.stringify(out) + '\n      ' + said);
  }
}
console.log(n + ' messages, ' + bad + ' not in words'); process.exit(bad ? 1 : 0);
