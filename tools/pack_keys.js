/* node tools/pack_keys.js : writes sounds/keys.js (the shelf) and sounds/keys-dice.js (the recipes), from lab/picks.
   Same job as pack_bass.js. Loudness was measured when the rounds were cut (lab/out/keys-N-key.json) and is kept in
   lab/picks/keys-levels.json, so this runs without the renders. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
/* id in the picks : name. Stars first, then by what they are. Left out, too near another kept one to be worth a line in the
   list: tape-2, marimba-1, broken-2, celeste-1-dry, wurli-1, k-glass-1. KE06 was TEN's own and is there already. */
const SHELF = {
  'k-felt-2': 'FELT*', 'k-tongue-3': 'TONGUE*', 'kr5-village-0': 'VILLAGE*', 'kr5-temper-0': 'TEMPER*',
  'k-piano-1': 'PIANO', 'l-upright-0': 'UPRIGHT', 'l-upright-0-soft': 'PARLOR', 'l-tape-0': 'TAPE', 'l-prepared-0': 'BOLT', 'l-toy-0': 'TOY', 'k-tine-2-dry': 'TINE', 'l-wurli-2': 'REED', 'l-clav-0': 'CLAV', 'k-clav-2': 'FUNK', 'l-broken-0': 'BROKEN', 'm-stab-0': 'STAB',
  'k-celeste-1': 'CELESTE', 'l-vibes-0': 'VIBES', 'l-marimba-2': 'MARIMBA', 'l-musicbox-0': 'MUSICBOX', 'l-thumb-0': 'KALIMBA', 'l-thumb-1-soft': 'THUMB', 'l-handpan-0': 'HANDPAN', 'l-glass-0': 'CRYSTAL', 'kr4-handbell-0': 'HANDBELL', 'kr4-triangle-0': 'TRIANGLE', 'kr4-gongs-0': 'GONG', 'kr4-icicles-0': 'ICICLES', 'kr4-pearl-0': 'PEARL', 'm-droplets-0': 'DROPLETS',
  'k-tonewheel-1': 'DRAWBAR', 'k-harmonium-0': 'HARMONIUM', 'l-house-0': 'HOUSE', 'l-combo-0': 'COMBO', 'l-pipes-0': 'CHAPEL', 'm-musette-0': 'MUSETTE', 'm-console-0': 'CONSOLE',
  'k-voices-3': 'VOICES', 'l-voices-0': 'HUM', 'kr4-singer-0': 'SINGER', 'm-talk-0': 'TALK', 'm-breath-0': 'BREATH', 'm-flutes-0': 'FLUTES', 'kr4-whistle-0': 'WHISTLE', 'kr4-shawm-0': 'SHAWM',
  'k-sixty-0': 'SIXTY', 'l-poly-0': 'POLY', 'm-brass-0': 'BRASS', 'm-ensemble-0': 'ENSEMBLE', 'm-halo-0': 'HALO', 'm-casio-1': 'CASIO', 'kr4-superpluck-0': 'SUPER', 'kr4-wah-0': 'WAH', 'kr4-quint-0': 'QUINT', 'kr4-octaves-0': 'OCTAVES', 'kr4-rubber-0': 'ELASTIC',
  'l-harp-0': 'HARP', 'k-rake-1': 'RAKE', 'l-rake-0': 'STRUM', 'm-dulcimer-0': 'DULCIMER', 'm-koto-0': 'KOTO', 'm-quills-0': 'QUILLS', 'm-palm-0': 'PALM', 'kr4-steelstring-0': 'STEEL', 'kr4-flageolet-0': 'HARMONIC', 'kr4-ebow-0': 'EBOW',
  'kr4-congas-0': 'CONGAS', 'kr4-tabla-0': 'TABLA', 'kr4-toms-0': 'TOMS', 'kr4-cowbells-0': 'COWBELL', 'kr4-shaken-0': 'SHAKEN',
  'm-tube-0': 'TUBE', 'm-static-0': 'STATIC', 'm-folded-0': 'PLEAT', 'm-scatter-0': 'SCATTER', 'm-shuffle-0': 'SHUFFLE', 'm-rain-0': 'RAIN', 'm-sampler-0': 'SAMPLER', 'm-seasick-0': 'SEASICK', 'kr4-spring-0': 'SPRING', 'kr4-telephone-0': 'PHONE', 'kr4-aliased-0': 'ALIAS', 'kr4-cartoon-0': 'CARTOON', 'kr4-split-0': 'SPLIT', 'kr4-dealt-0': 'DEALT', 'kr4-bloom-0': 'BLOOM', 'kr4-unfold-0': 'UNFOLD',
  'kr5-vespers-0': 'VESPERS', 'kr5-fanfare-0': 'FANFARE', 'kr5-carousel-0': 'CAROUSEL', 'kr5-lullaby-0': 'LULLABY', 'kr5-kite-0': 'KITE', 'kr5-clockwork-0': 'CLOCK', 'kr5-porcelain-0': 'PORCELAIN', 'kr5-origami-0': 'ORIGAMI', 'kr5-shelter-0': 'SHELTER', 'kr5-oracle-0': 'ORACLE', 'kr5-seance-0': 'SEANCE', 'kr5-ritual-0': 'RITUAL', 'kr5-tide-0': 'TIDE', 'kr5-borealis-0': 'BOREALIS', 'kr5-answer-0': 'ANSWER', 'kr5-interlock-0': 'INTERLOCK', 'kr5-longbow-0': 'LONGBOW', 'kr5-cabinet-0': 'ARCADE', 'kr5-crickets-0': 'CRICKETS', 'kr5-aviary-0': 'AVIARY', 'kr5-swarm-0': 'SWARM', 'kr5-kettle-0': 'KETTLE', 'kr5-lantern-0': 'LANTERN', 'kr5-descent-0': 'DESCENT', 'kr5-receipt-0': 'RECEIPT' };
const LF = 'lab/picks/keys-levels.json', all = {}, kept = new Set(); let lu = {}; try { lu = JSON.parse(rd(LF)); } catch (_) {}
for (let r = 1; r <= 5; r++) { for (const p of Object.values(JSON.parse(rd(`lab/picks/keys-${r}.json`)).picks)) if (p.data) { all[p.id] = p.data; if (p.v === 'keep' || p.v === 'star') kept.add(p.id); }
  try { for (const k of JSON.parse(rd(`lab/out/keys-${r}-key.json`))) lu[k.id] = +(10 * Math.log10((10 ** (k.lufs[1] / 10) + 10 ** (k.lufs[2] / 10)) / 2)).toFixed(1); } catch (_) {} }
lu['m-tube-0'] = -22.3;   // measured again: its resonator ran away in the tail when it was judged, and that read as loudness
fs.writeFileSync(path.join(R, LF), JSON.stringify(lu));
for (const id in SHELF) if (!kept.has(id)) throw new Error('not one he kept: ' + id);
/* the rounds played at fader 0.6. -23 LUFS on chords and single notes; past 0.8 the rest comes from a plain gain in the last slot */
const T = -23, SAT = 21, HARD = 1, RACKS = ['osc', 'amp', 'flt', 'env', 'lfo', 'mod', 'fx', 'ply'];
const live = { osc: s => s.amt, amp: s => s.typ, flt: s => s.typ, env: s => s.dst, lfo: s => s.dst, mod: s => s.src, fx: s => s.typ, ply: s => s.typ };
const out = Object.entries(SHELF).map(([id, n]) => { const d = JSON.parse(JSON.stringify(all[id])), name = n.replace('*', ''); let v = 0.6 * 10 ** ((T - lu[id]) / 20);
  d.fx.forEach(f => { if (f.typ === 16) f.typ = 0; });
  if (v > 0.8) { const db = 20 * Math.log10(v / 0.8), f = d.fx.filter(x => !x.typ).pop(); Object.assign(f, { typ: SAT, p1: 0, p2: 1, p3: HARD, p5: 0.251, p7: +Math.min(1, 0.5 + (db + 6) / 24.08).toFixed(3), mix: 1, rv: 0 }); v = 0.8; }
  d.name = name; d.cat = 'keys'; d.mix = { ...d.mix, pan: 0, lvl: +v.toFixed(3) };
  for (const r of RACKS) if (Array.isArray(d[r])) { const o = {}; d[r].forEach((s, i) => { if (s && live[r](s)) o[i] = s; else if (r === 'osc' && s) o[i] = { amt: 0 }; else if ((r === 'flt' || r === 'env' || r === 'lfo') && s && i < 2) o[i] = r === 'flt' ? { typ: 0 } : { dst: 0 }; }); d[r] = o; }
  return { name, cat: 'keys', ...(n.endsWith('*') ? { star: 1 } : {}), data: d }; });
if (new Set(out.map(e => e.name)).size !== out.length) throw new Error('two sounds with one name');
fs.writeFileSync(path.join(R, 'sounds/keys.js'), '/* KEYS GAD KEPT, from the blind rounds of 2026-12-24. Written by tools/pack_keys.js: do not edit by hand. */\nwindow.TENSHELF=(window.TENSHELF||[]).concat([\n' + out.map(e => JSON.stringify(e)).join(',\n') + '\n]);\n');
const dice = rd('lab/keys-dice.js'), pre = { k: 1, l: 2, m: 3, kr4: 4, kr5: 5 }, trim = {}, sum = {};
for (const id of kept) { const [p, a] = id.split('-'); if (pre[p] && lu[id] !== undefined) (sum[`keys${pre[p]}.${a}`] ||= []).push(20 * Math.log10(0.6 / 0.4) + T - lu[id]); }
for (const k in sum) trim[k] = +(sum[k].reduce((a, b) => a + b) / sum[k].length).toFixed(1);
for (const k of new Set(dice.match(/keys\d\.[a-z]+(?=[ '])/g))) if (!(k in trim)) throw new Error('the dice roll one he did not keep: ' + k);
const missing = Object.keys(trim).filter(k => !dice.includes(k)); 
const b1 = rd('lab/bass.js'), tools = b1.slice(b1.indexOf('LAB.tools ='), b1.indexOf('/* C3 is the home key'));
fs.writeFileSync(path.join(R, 'sounds/keys-dice.js'), '/* THE KEYS RECIPES THE DICE ROLL. Written by tools/pack_keys.js from lab/keys1 to 5 and lab/keys-dice.js: edit those. */\nwindow.TENKEYS=(()=>{const LAB={lines:{}};\n' + tools + [1, 2, 3, 4, 5].map(n => rd(`lab/keys${n}.js`)).join('\n') + '\n' + dice.replace('{/*TRIM*/}', JSON.stringify(trim)) + '\nreturn LAB;})();\n');
console.log(out.length, 'on the shelf', out.filter(e => e.star).length, 'starred', 'kept but not on it:', [...kept].filter(k => !SHELF[k]).join(' '), '| kept but not in the dice:', missing.join(' '));
for (const f of ['keys', 'keys-dice']) console.log(f, Math.round(fs.statSync(path.join(R, `sounds/${f}.js`)).size / 1024) + 'KB');
