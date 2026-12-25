/* node tools/pack_plucks.js : writes sounds/plucks.js (the shelf) and sounds/plucks-dice.js (the recipes), from lab/picks.
   Same job as pack_leads.js. Loudness is the loudest of the three lines (lab/pluck_levels.py), in lab/picks/plucks-levels.json. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
/* recipe, and its name where it is not the recipe's own. STARGAZER and NEONFISH won with echo and without: the shelf has the echo, the dice have both */
const SHELF = `2.velvetrope* 2.icecube*
 1.candlewax 1.raindrop 1.inkdrop 1.oldtape 1.coconut 1.toothpick 2.velours 2.coalmine 2.paperboat 2.cellar
 1.stargazer 1.neonfish 1.confetti 1.sherbet 1.sonar 1.pinball 1.icicle 2.skyscraper 2.lagoon 2.glowstick 2.polaroid 2.riverbed 2.geode 2.skylark
 1.pizzicato 1.lutestring 1.palmwine 1.hammerfall 1.bowery 1.chickenscratch=CHICKEN 2.thumbnail 2.hibiscus 2.innards 2.parlour 2.spindle
 1.domino 1.skipstone 1.afterimage 1.backdraft 1.beadjar 1.vowelpop 1.rustbelt 2.aftershock 2.roulette 2.oilslick 2.choirboy 2.sputnik 2.joystick`.trim().split(/\s+/).map(x => { const star = x.endsWith('*'), [k, n] = x.replace('*', '').split('='); return { k, star, name: n || k.slice(2).toUpperCase() }; });
const lu = JSON.parse(rd('lab/picks/plucks-levels.json')), all = {}, kept = new Set(), stars = new Set();
for (const r of [1, 2]) for (const p of Object.values(JSON.parse(rd(`lab/picks/plucks-${r}.json`)).picks)) { const k = r + '.' + p.arch; all[k] = p.data; if (p.v === 'keep' || p.v === 'star') kept.add(k); if (p.v === 'star') stars.add(k); }
for (const e of SHELF) { if (!kept.has(e.k)) throw new Error('not one he kept: ' + e.k); if (lu[e.k] === undefined) throw new Error('no level: ' + e.k); if (stars.has(e.k) !== e.star) throw new Error('star wrong: ' + e.k); }
/* measured at fader 0.6. -23 LUFS */
const T = -23, RACKS = ['osc', 'amp', 'flt', 'env', 'lfo', 'mod', 'fx', 'ply'];
const DT = rd('index.html').match(/DTYPES *= *(\[[^\]]*\])/), HARD = eval(DT[1]).indexOf('hard') - 1;
const live = { osc: s => s.amt, amp: s => s.typ, flt: s => s.typ, env: s => s.dst, lfo: s => s.dst, mod: s => s.src, fx: s => s.typ, ply: s => s.typ };
const out = SHELF.map(({ k, star, name }) => { const d = JSON.parse(JSON.stringify(all[k])); let v = 0.6 * 10 ** ((T - lu[k]) / 20);
  /* the quiet ones get their gain inside the sound, so the fader is not at the top (the dice's own trim) */
  if (v > 0.75) { const db = 20 * Math.log10(v / 0.6), f = d.fx.filter(x => !x.typ).pop(); if (!f) throw new Error('no slot for the gain: ' + k); Object.assign(f, { typ: 21, p1: 0, p2: 1, p3: HARD, p5: +(0.5 - 6 / 24.08).toFixed(3), p7: +(0.5 + (db + 6) / 24.08).toFixed(3), mix: 1, rv: 0 }); v = 0.6; }
  d.name = name; d.cat = 'plk'; d.mix = { ...d.mix, pan: 0, lvl: +v.toFixed(3) };
  for (const r of RACKS) if (Array.isArray(d[r])) { const o = {}; d[r].forEach((s, i) => { if (s && live[r](s)) o[i] = s; else if (r === 'osc' && s) o[i] = { amt: 0 }; else if ((r === 'flt' || r === 'env' || r === 'lfo') && s && i < 2) o[i] = r === 'flt' ? { typ: 0 } : { dst: 0 }; }); d[r] = o; }
  return { name, cat: 'plk', ...(star ? { star: 1 } : {}), data: d }; });
if (new Set(out.map(e => e.name)).size !== out.length) throw new Error('two sounds with one name');
fs.writeFileSync(path.join(R, 'sounds/plucks.js'), '/* PLUCKS GAD KEPT, from the blind rounds of 2026-12-26. Written by tools/pack_plucks.js: do not edit by hand. */\nwindow.TENSHELF=(window.TENSHELF||[]).concat([\n' + out.map(e => JSON.stringify(e)).join(',\n') + '\n]);\n');
const dice = rd('lab/plucks-dice.js'), used = new Set(dice.match(/pluck(?:s|pairs)\d\.[a-z]\w*(?=[ '])/g)), trim = {}, judged = u => u.startsWith('pluckpairs') ? u.slice(10) + '_clean' : u.slice(6);
for (const u of used) { const k = judged(u); if (!kept.has(k)) throw new Error('the dice roll one he did not keep: ' + u); trim[u] = +(20 * Math.log10(0.6 / 0.4) + T - lu[k]).toFixed(1); }
const b1 = rd('lab/bass.js'), tools = b1.slice(b1.indexOf('LAB.tools ='), b1.indexOf('/* C3 is the home key'));
const k2 = rd('lab/keys2.js'), kit = '(() => {\n' + k2.slice(k2.indexOf('const lg ='), k2.indexOf('/* the tine and its pickup')) + 'LAB.kit = kit;\n})();\n';
/* a round's helpers, and only the recipes the dice use. The lead kit comes along without its recipes: the plucks are built with it */
const round = (set, n, open, last) => { const L = rd(`lab/${set}${n}.js`).split('\n'), a = L.findIndex(l => open.test(l)), z = L.findIndex((l, i) => i > a && l === '};'); if (a < 0 || z < 0) throw new Error('round ' + set + n);
  const body = L.slice(a + 1, z).filter(l => { const m = l.match(/^ (\w+): /); return m && used.has(`${set}${n}.${m[1]}`); });
  return L.slice(0, a + 1).concat(body, L[z], L.filter(l => last.test(l)), '})();').join('\n'); };
fs.writeFileSync(path.join(R, 'sounds/plucks-dice.js'), '/* THE PLUCK RECIPES THE DICE ROLL. Written by tools/pack_plucks.js from lab/plucks1, lab/plucks2 and lab/plucks-dice.js: edit those. */\nwindow.TENPLUCKS=(()=>{const LAB={lines:{}};\n' + tools + kit
  + round('leads', 1, /^const N = \{/, /^LAB\.leadkit = /) + '\n' + round('plucks', 1, /^const N = \{/, /^LAB\.(plucks1|pluckkit|pluckpairs1) = /) + '\n' + round('plucks', 2, /^LAB\.plucks2 = \{/, /^$/) + '\n' + dice.replace('{/*TRIM*/}', JSON.stringify(trim)) + '\nreturn LAB;})();\n');
const inDice = new Set([...used].map(judged));
console.log(out.length, 'on the shelf | kept, not on it:', [...kept].filter(k => !SHELF.some(e => e.k === k)).join(' '), '| on the shelf, not in the dice:', SHELF.map(e => e.k).filter(k => !inDice.has(k)).join(' ') || 'none', '| trims', Math.min(...Object.values(trim)), Math.max(...Object.values(trim)));
for (const f of ['plucks', 'plucks-dice']) console.log(f, Math.round(fs.statSync(path.join(R, `sounds/${f}.js`)).size / 1024) + 'KB');
