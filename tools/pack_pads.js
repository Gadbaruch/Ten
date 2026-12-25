/* node tools/pack_pads.js : writes sounds/pads.js (the shelf) and sounds/pads-dice.js (the recipes), from lab/picks.
   Same job as pack_keys.js. Loudness is of ONE long chord (C3 E3... held 13s), all measured the same way, in lab/picks/pads-levels.json:
   the rounds' own numbers will not do, since round 1 was cut at 4 seconds a note. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
/* recipe : name. The star first, then strings, voices, pure, warm, places, moving, strange */
const SHELF = `1.solina SOLINA* 2.orchestra ORCHESTRA 2.violas VIOLAS 1.stringbow BOWED 2.mellotron MELLOTRON 1.sepia SEPIA 2.consort CONSORT 1.sunset SUNSET 1.vangelis VANGELIS 1.anthem ANTHEM
 2.cumulus CUMULUS 1.dawn DAWN 1.wall WALL 1.mall MALL 1.pianopad PIANOPAD 2.organist ORGANIST 2.bellows BELLOWS 2.highlands HIGHLANDS
 1.vowels VOWELS 1.monks MONKS 2.plainsong PLAINSONG 3.organum ORGANUM 3.ghosts GHOSTS 2.whispers WHISPERS 1.breathing BREATHING
 2.candle CANDLE 2.hollow HOLLOW 2.flute FLUTE 2.fifths FIFTHS 2.crystal CRYSTAL 1.armonica ARMONICA 1.shimmer SHIMMER 3.aurora AURORA 3.eventide EVENTIDE 3.landing LANDING 2.staircase STAIRCASE
 2.winter WINTER 1.shoreline SHORELINE 2.harbour HARBOUR 2.temple TEMPLE 2.undertow UNDERTOW 3.fourwinds FOURWINDS 3.monsoon MONSOON 1.insects INSECTS 1.eclipse ECLIPSE
 2.lens LENS 2.software SOFTWARE 2.tworooms TWOROOMS 1.rake RAKE 3.prism PRISM 3.jetstream JETSTREAM 3.orbit ORBIT 3.spokes SPOKES 3.noir NOIR 1.machine MACHINE 2.receiver RECEIVER 2.dice SEVENS
 3.clockwork CLOCKWORK 3.frozen FROZEN 3.warpfield WARPFIELD 3.memory MEMORY 3.dubplate DUBPLATE 3.rewind REWIND 3.shatter SHATTER 3.disintegrate DECAY 3.bitcathedral BITHALL`.trim().split(/\s+/);
const lu = JSON.parse(rd('lab/picks/pads-levels.json')), all = {}, kept = new Set(), list = [];
for (let r = 1; r <= 3; r++) for (const p of Object.values(JSON.parse(rd(`lab/picks/pads-${r}.json`)).picks)) { const k = r + '.' + p.id.split('-')[1]; all[k] = p.data; if (p.v === 'keep' || p.v === 'star') kept.add(k); }
for (let i = 0; i < SHELF.length; i += 2) list.push([SHELF[i], SHELF[i + 1]]);
for (const [k] of list) if (!kept.has(k)) throw new Error('not one he kept: ' + k); else if (lu[k] === undefined) throw new Error('no level: ' + k);
/* measured at fader 0.6. -23 LUFS; past 0.8 the rest comes from a plain gain in the last slot */
const T = -23, SAT = 21, HARD = 1, RACKS = ['osc', 'amp', 'flt', 'env', 'lfo', 'mod', 'fx', 'ply'];
const live = { osc: s => s.amt, amp: s => s.typ, flt: s => s.typ, env: s => s.dst, lfo: s => s.dst, mod: s => s.src, fx: s => s.typ, ply: s => s.typ };
const out = list.map(([id, n]) => { const d = JSON.parse(JSON.stringify(all[id])), name = n.replace('*', ''); let v = 0.6 * 10 ** ((T - lu[id]) / 20);
  d.fx.forEach(f => { if (f.typ === 16) f.typ = 0; });
  if (v > 0.8) { const db = 20 * Math.log10(v / 0.8), f = d.fx.filter(x => !x.typ).pop(); Object.assign(f, { typ: SAT, p1: 0, p2: 1, p3: HARD, p5: 0.251, p7: +Math.min(1, 0.5 + (db + 6) / 24.08).toFixed(3), mix: 1, rv: 0 }); v = 0.8; }
  d.name = name; d.cat = 'pad'; d.mix = { ...d.mix, pan: 0, lvl: +v.toFixed(3) };
  for (const r of RACKS) if (Array.isArray(d[r])) { const o = {}; d[r].forEach((s, i) => { if (s && live[r](s)) o[i] = s; else if (r === 'osc' && s) o[i] = { amt: 0 }; else if ((r === 'flt' || r === 'env' || r === 'lfo') && s && i < 2) o[i] = r === 'flt' ? { typ: 0 } : { dst: 0 }; }); d[r] = o; }
  return { name, cat: 'pad', ...(n.endsWith('*') ? { star: 1 } : {}), data: d }; });
if (new Set(out.map(e => e.name)).size !== out.length) throw new Error('two sounds with one name');
fs.writeFileSync(path.join(R, 'sounds/pads.js'), '/* PADS GAD KEPT, from the blind rounds of 2026-12-24. Written by tools/pack_pads.js: do not edit by hand. */\nwindow.TENSHELF=(window.TENSHELF||[]).concat([\n' + out.map(e => JSON.stringify(e)).join(',\n') + '\n]);\n');
const dice = rd('lab/pads-dice.js'), used = new Set(dice.match(/pads\d\.[a-z]+(?=[ '])/g)), trim = {};
for (const u of used) { const k = u.slice(4); if (!kept.has(k)) throw new Error('the dice roll one he did not keep: ' + u); trim[u] = +(20 * Math.log10(0.6 / 0.4) + T - lu[k]).toFixed(1); }
/* the tools, the kit the keys rounds made, and the three rounds without the recipes he killed */
const b1 = rd('lab/bass.js'), tools = b1.slice(b1.indexOf('LAB.tools ='), b1.indexOf('/* C3 is the home key'));
const k2 = rd('lab/keys2.js'), kit = '(() => {\n' + k2.slice(k2.indexOf('const lg ='), k2.indexOf('/* the tine and its pickup')) + 'LAB.kit = kit;\n})();\n';
const round = n => rd(`lab/pads${n}.js`).split('\n').filter(l => { const m = l.match(/^ (\w+): h => \{/); return !m || kept.has(n + '.' + m[1]); }).join('\n').replace(/(LAB\.pads\d = \{[\s\S]*?\n\};\n)[\s\S]*$/, '$1})();\n');
fs.writeFileSync(path.join(R, 'sounds/pads-dice.js'), '/* THE PAD RECIPES THE DICE ROLL. Written by tools/pack_pads.js from lab/pads1 to 3 and lab/pads-dice.js: edit those. */\nwindow.TENPADS=(()=>{const LAB={lines:{}};\n' + tools + kit + [1, 2, 3].map(round).join('\n') + '\n' + dice.replace('{/*TRIM*/}', JSON.stringify(trim)) + '\nreturn LAB;})();\n');
console.log(out.length, 'on the shelf | kept but not on it:', [...kept].filter(k => !list.some(l => l[0] === k)).join(' '), '| kept but not in the dice:', [...kept].filter(k => !used.has('pads' + k)).join(' '));
for (const f of ['pads', 'pads-dice']) console.log(f, Math.round(fs.statSync(path.join(R, `sounds/${f}.js`)).size / 1024) + 'KB');
