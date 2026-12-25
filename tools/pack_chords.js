/* node tools/pack_chords.js : writes sounds/chords.js (the shelf) and sounds/chords-dice.js (the recipes), from lab/picks.
   Same job as pack_pads.js. Loudness is the louder of held chords and stabs (lab/chord_levels.py), in lab/picks/chords-levels.json. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
/* recipe : name. Nine have another name here than in the rounds: a bass, a key or a pad on the shelf had it first.
   Round 1's gated, mainstage, rave91 and kora are out: brought into the profile in round 2, he killed all four. */
const SHELF = `4.panther PANTHER* 5.garage TWOSTEP 5.filterhouse FILTERHOUSE 5.disco DISCO 5.talkbox TALKBOX 1.skank SKANK 1.basement BASEMENT 2.lowlight LOWLIGHT
 2.anthem2 MAINROOM 2.sunbeam2 SUNBEAM 2.velvet VELVET 2.ribbon RIBBON 2.peacock PEACOCK 2.vapour2 VAPOUR 2.titan TITAN 5.hoover MENTASM 2.jetstream SLIPSTREAM
 3.obsidian OBSIDIAN 3.tarpit TARPIT 3.catacomb CATACOMB 4.undertow RIPTIDE 4.blacksilk BLACKSILK 4.noir SPEAKEASY 4.blackwidow BLACKWIDOW 4.monolith MONOLITH
 3.slinky SLINKY 3.zapp ZAPP 3.mothership MOTHERSHIP 3.velcro VELCRO 3.discothread DISCOTHREAD 3.hornswoggle HORNSWOGGLE 3.wahwah WAHWAH
 3.chrysalis CHRYSALIS 3.kaleido KALEIDO 3.formantia FORMANTIA 3.ascender ASCENDER 3.dawnchorus DAWNCHORUS 3.polarity POLARITY 3.staircase LADDER
 2.ahh AHH 2.pipes PIPES 2.musette BISTRO 2.bronze BRONZE 2.arcade COINOP 2.harpglass2 HARPGLASS 1.orchhit ORCHHIT`.trim().split(/\s+/);
const lu = JSON.parse(rd('lab/picks/chords-levels.json')), all = {}, kept = new Set(), list = [];
for (let r = 1; r <= 5; r++) for (const p of Object.values(JSON.parse(rd(`lab/picks/chords-${r}.json`)).picks)) { const k = r + '.' + p.arch; all[k] = p.data; if (p.v === 'keep' || p.v === 'star') kept.add(k); }
for (let i = 0; i < SHELF.length; i += 2) list.push([SHELF[i], SHELF[i + 1]]);
for (const [k] of list) if (!kept.has(k)) throw new Error('not one he kept: ' + k); else if (lu[k] === undefined) throw new Error('no level: ' + k);
/* measured at fader 0.6. -23 LUFS; past 0.8 the rest comes from a plain gain in the last slot */
const T = -23, SAT = 21, HARD = 1, RACKS = ['osc', 'amp', 'flt', 'env', 'lfo', 'mod', 'fx', 'ply'];
const live = { osc: s => s.amt, amp: s => s.typ, flt: s => s.typ, env: s => s.dst, lfo: s => s.dst, mod: s => s.src, fx: s => s.typ, ply: s => s.typ };
const out = list.map(([id, n]) => { const d = JSON.parse(JSON.stringify(all[id])), name = n.replace('*', ''); let v = 0.6 * 10 ** ((T - lu[id]) / 20);
  d.fx.forEach(f => { if (f.typ === 16) f.typ = 0; });
  if (v > 0.8) { const db = 20 * Math.log10(v / 0.8), f = d.fx.filter(x => !x.typ).pop(); Object.assign(f, { typ: SAT, p1: 0, p2: 1, p3: HARD, p5: 0.251, p7: +Math.min(1, 0.5 + (db + 6) / 24.08).toFixed(3), mix: 1, rv: 0 }); v = 0.8; }
  if (!d.ply.some(s => s.typ === 1 && s.p3 === 1)) throw new Error('not global: ' + name); d.name = name; d.cat = 'chord'; d.mix = { ...d.mix, pan: 0, lvl: +v.toFixed(3) };
  for (const r of RACKS) if (Array.isArray(d[r])) { const o = {}; d[r].forEach((s, i) => { if (s && live[r](s)) o[i] = s; else if (r === 'osc' && s) o[i] = { amt: 0 }; else if ((r === 'flt' || r === 'env' || r === 'lfo') && s && i < 2) o[i] = r === 'flt' ? { typ: 0 } : { dst: 0 }; }); d[r] = o; }
  return { name, cat: 'chord', ...(n.endsWith('*') ? { star: 1 } : {}), data: d }; });
if (new Set(out.map(e => e.name)).size !== out.length) throw new Error('two sounds with one name');
fs.writeFileSync(path.join(R, 'sounds/chords.js'), '/* CHORDS GAD KEPT, from the blind rounds of 2026-12-25. Written by tools/pack_chords.js: do not edit by hand. */\nwindow.TENSHELF=(window.TENSHELF||[]).concat([\n' + out.map(e => JSON.stringify(e)).join(',\n') + '\n]);\n');
const dice = rd('lab/chords-dice.js'), used = new Set(dice.match(/chords\d\.[a-z]\w*(?=[ '])/g)), trim = {};
/* the file a recipe lives in, and the take that was judged */
const JUDGED = { '1.anthem': '2.anthem2', '1.sunbeam': '2.sunbeam2', '1.vapour': '2.vapour2', '1.harpglass': '2.harpglass2', '3.undertow': '4.undertow', '3.blacksilk': '4.blacksilk' };
for (const u of used) { const k = JUDGED[u.slice(6)] || u.slice(6); if (!kept.has(k)) throw new Error('the dice roll one he did not keep: ' + u); trim[u] = +(20 * Math.log10(0.6 / 0.4) + T - lu[k]).toFixed(1); }
const b1 = rd('lab/bass.js'), tools = b1.slice(b1.indexOf('LAB.tools ='), b1.indexOf('/* C3 is the home key'));
const k2 = rd('lab/keys2.js'), kit = '(() => {\n' + k2.slice(k2.indexOf('const lg ='), k2.indexOf('/* the tine and its pickup')) + 'LAB.kit = kit;\n})();\n';
/* a round's helpers and only the recipes the dice (or round 5) use, whole, however many lines each takes */
const NEED = k => used.has('chords' + k) || (k.startsWith('1.') && used.has('chords5.' + k.slice(2)));
const round = (n, end) => { const L = rd(`lab/chords${n}.js`).split('\n'), a = L.findIndex(l => /^(const N|LAB\.chords1) = \{/.test(l)), z = L.findIndex((l, i) => i > a && l === '};'); if (a < 0 || z < 0) throw new Error('round ' + n);
  let on = false; const body = L.slice(a + 1, z).filter(l => { const m = l.match(/^ (\w+): h =>/); if (m) on = NEED(n + '.' + m[1]); else if (/^ \/\*/.test(l)) on = false; return on; });
  return L.slice(0, a + 1).concat(body, L[z], end, '})();').join('\n'); };
const T1 = f => `Object.fromEntries(Object.entries(N).map(([k, f]) => [k, ${f}(f)]))`;
/* round 1's four were judged as round 2 tightened them: same settings as lab/chords2.js */
const parts = [round(1, ''), round(2, 'LAB.chords2 = ' + T1('tight') + ';\nconst K = LAB.chords1; Object.assign(K, { anthem: tight(K.anthem), sunbeam: tight(K.sunbeam), vapour: tight(K.vapour, { a: 0.05 }), harpglass: tight(K.harpglass, { su: 0.7, d: 1.2 }) });'),
  round(3, 'LAB.chords3 = ' + T1('LAB.tight') + ';'), round(4, 'LAB.chords4 = ' + T1('LAB.tight') + ';'), rd('lab/chords5.js')];
fs.writeFileSync(path.join(R, 'sounds/chords-dice.js'), '/* THE CHORD RECIPES THE DICE ROLL. Written by tools/pack_chords.js from lab/chords1 to 5 and lab/chords-dice.js: edit those. */\nwindow.TENCHORDS=(()=>{const LAB={lines:{}};\n' + tools + kit + parts.join('\n') + '\n' + dice.replace('{/*TRIM*/}', JSON.stringify(trim)) + '\nreturn LAB;})();\n');
const inDice = new Set([...used].map(u => JUDGED[u.slice(6)] || u.slice(6)));
console.log(out.length, 'on the shelf | kept, not on it:', [...kept].filter(k => !list.some(l => l[0] === k)).join(' '), '| on the shelf, not in the dice:', list.map(l => l[0]).filter(k => !inDice.has(k)).join(' '));
for (const f of ['chords', 'chords-dice']) console.log(f, Math.round(fs.statSync(path.join(R, `sounds/${f}.js`)).size / 1024) + 'KB');
