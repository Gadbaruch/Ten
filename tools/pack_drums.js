/* node tools/pack_drums.js : writes sounds/drums.js (the shelf) and sounds/drums-dice.js (the dice), from lab/picks/drums-shelf.json.
   That file holds the version Gad chose of each: clipped where he picked clipped, as it was where he did not (lab/drum_levels.py). */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const L = JSON.parse(rd('lab/picks/drums-shelf.json')), NAME = { clockwork: 'WINDUP' };   // CLOCKWORK is a kept key already
const ORDER = ['kik', 'snr', 'hh', 'cymb', 'perc', 'tom', 'wood'];
/* one hard hit: LUFS and peak in dB. About where the drums already on the shelf sit, so changing one does not jump */
const T = { kik: [-15, -1.5], snr: [-18, -3], hh: [-33, -12], cymb: [-24, -6], perc: [-31, -9], tom: [-20, -4], wood: [-25, -5] };
const RACKS = ['osc', 'amp', 'flt', 'env', 'lfo', 'mod', 'fx', 'ply'], FADER = 0.75;
const live = { osc: s => s.amt, amp: s => s.typ, flt: s => s.typ, env: s => s.dst, lfo: s => s.dst, mod: s => s.src, fx: s => s.typ, ply: s => s.typ };
const short = [], lift = [], DT = rd('index.html').match(/DTYPES *= *(\[[^\]]*\])/), HARD = eval(DT[1]).indexOf('hard') - 1;
const out = L.sort((a, b) => ORDER.indexOf(a.cat) - ORDER.indexOf(b.cat) || b.star - a.star).map(e => { const d = JSON.parse(JSON.stringify(e.data)), name = NAME[e.arch] || e.name, [lu, pk] = T[e.cat];
  const g = Math.min(lu - e.lu, pk - e.pk), sat = d.fx.filter(f => f.typ === 21 && !f.off).pop(); let v = 0.6 * 10 ** (g / 20);
  /* the drive's own output knob does the lifting where there is a drive (it is a plain gain, behind the curve), so every fader is alike */
  if (sat && sat.mix >= 0.99) { sat.p7 = +Math.min(1, (sat.p7 ?? 0.5) + 20 * Math.log10(v / FADER) / 24.08).toFixed(3); v = FADER; }
  /* no drive, and the fader cannot reach: a plain gain, the clipper at no drive, fed as loud as stays under full scale */
  if (v > 0.95 * 10 ** (1 / 20)) { const f = d.fx.filter(x => !x.typ).pop(), db = 20 * Math.log10(v / FADER), i = Math.min(12, db, -4.4 - e.pk); if (!f) throw new Error('no slot for the gain: ' + name);
    Object.assign(f, { typ: 21, p1: 0, p2: 1, p3: HARD, p5: +(0.5 + i / 24.08).toFixed(3), p7: +Math.min(1, 0.5 + (db - i) / 24.08).toFixed(3), mix: 1, rv: 0 }); v = FADER; lift.push(name); }
  if (v > 0.95) { short.push(name + ' ' + (20 * Math.log10(v / 0.95)).toFixed(1)); v = 0.95; }
  /* hk: the key it is tuned on. A rolled beat used to strike every drum on C4 */
  d.name = name; d.cat = e.cat; d.trs = 0; d.vox = { ...d.vox, hk: 48 }; d.mix = { ...d.mix, pan: 0, lvl: +v.toFixed(3) }; delete d._sid;
  for (const r of RACKS) if (Array.isArray(d[r])) { const o = {}; d[r].forEach((s, i) => { if (s && live[r](s)) o[i] = s; else if (r === 'osc' && s) o[i] = { amt: 0 }; else if ((r === 'flt' || r === 'env' || r === 'lfo') && s && i < 2) o[i] = r === 'flt' ? { typ: 0 } : { dst: 0 }; }); d[r] = o; }
  return { name, cat: e.cat, ...(e.star ? { star: 1 } : {}), data: d }; });
if (new Set(out.map(e => e.name)).size !== out.length) throw new Error('two sounds with one name');
fs.writeFileSync(path.join(R, 'sounds/drums.js'), '/* DRUMS GAD KEPT, from the blind rounds of 2026-12-26. Written by tools/pack_drums.js: do not edit by hand. */\nwindow.TENSHELF=(window.TENSHELF||[]).concat([\n' + out.map(e => JSON.stringify(e)).join(',\n') + '\n]);\n');
fs.writeFileSync(path.join(R, 'sounds/drums-dice.js'), '/* WHAT THE DRUM DICE ROLL. Written by tools/pack_drums.js from lab/drums-dice.js: edit that. */\n' + rd('lab/drums-dice.js'));
console.log(out.length, ORDER.map(c => c + ' ' + out.filter(e => e.cat === c).length).join(', '), '| quieter than meant, dB:', short.join(', ') || 'none', '| given a plain gain:', lift.join(' '));
for (const f of ['drums', 'drums-dice']) console.log(f, Math.round(fs.statSync(path.join(R, `sounds/${f}.js`)).size / 1024) + 'KB');
