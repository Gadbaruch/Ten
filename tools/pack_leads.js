/* node tools/pack_leads.js : writes sounds/leads.js (the shelf) and sounds/leads-dice.js (the recipes), from lab/picks.
   Same job as pack_chords.js. Loudness is the loudest of the three lines (lab/lead_levels.py), in lab/picks/leads-levels.json. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
/* recipe, and its name where it is not the recipe's own. A key sound was called WHISTLE first. LUCKYONE won driven and clean: the driven one is here */
const SHELF = `1.silkbow* 2.dusk* 2.dominator*
 2.nightlight 2.lamplight 2.blackbow 2.basalt 2.ghostwire 1.whistle=WESTCOAST 2.lowrider 2.slantsix 2.hydraulic 2.switchblade 2.candypaint
 1.skyline_clean=SKYLINE 1.festival 1.candy 1.nightdrive 2.sunrise 2.ninetynine 2.barrel 2.strobelight 2.hoodwink 2.afterglow 2.squeaker 2.pogo 2.tropic
 1.luckyone 1.honeybee 1.aetherphone 1.acidrain 1.replicant 1.polymod 1.mandala 1.cartridge 1.bellhorn 1.glasswire 1.loudmouth
 1.reedpipe 1.apricot 1.siren 1.feedback 1.stairwell 1.filmstrip 1.longwire 2.lipgloss 2.sugarcrash 2.latex
 2.escalator 2.switchboard 2.moth 2.rewinder 2.forgery 2.shrapnel`.trim().split(/\s+/).map(x => { const star = x.endsWith('*'), [k, n] = x.replace('*', '').split('='); return { k, star, name: n || k.slice(2).toUpperCase() }; });
const lu = JSON.parse(rd('lab/picks/leads-levels.json')), all = {}, kept = new Set(), stars = new Set();
for (const r of [1, 2]) for (const p of Object.values(JSON.parse(rd(`lab/picks/leads-${r}.json`)).picks)) { const k = r + '.' + p.arch; all[k] = p.data; if (p.v === 'keep' || p.v === 'star') kept.add(k); if (p.v === 'star') stars.add(k); }
for (const e of SHELF) { if (!kept.has(e.k)) throw new Error('not one he kept: ' + e.k); if (lu[e.k] === undefined) throw new Error('no level: ' + e.k); if (stars.has(e.k) !== e.star) throw new Error('star wrong: ' + e.k); }
/* measured at fader 0.6. -23 LUFS */
const T = -23, RACKS = ['osc', 'amp', 'flt', 'env', 'lfo', 'mod', 'fx', 'ply'];
const live = { osc: s => s.amt, amp: s => s.typ, flt: s => s.typ, env: s => s.dst, lfo: s => s.dst, mod: s => s.src, fx: s => s.typ, ply: s => s.typ };
const out = SHELF.map(({ k, star, name }) => { const d = JSON.parse(JSON.stringify(all[k])), v = 0.6 * 10 ** ((T - lu[k]) / 20); if (v > 0.8) throw new Error('needs a gain: ' + k);
  d.name = name; d.cat = 'lead'; d.mix = { ...d.mix, pan: 0, lvl: +v.toFixed(3) };
  for (const r of RACKS) if (Array.isArray(d[r])) { const o = {}; d[r].forEach((s, i) => { if (s && live[r](s)) o[i] = s; else if (r === 'osc' && s) o[i] = { amt: 0 }; else if ((r === 'flt' || r === 'env' || r === 'lfo') && s && i < 2) o[i] = r === 'flt' ? { typ: 0 } : { dst: 0 }; }); d[r] = o; }
  return { name, cat: 'lead', ...(star ? { star: 1 } : {}), data: d }; });
if (new Set(out.map(e => e.name)).size !== out.length) throw new Error('two sounds with one name');
fs.writeFileSync(path.join(R, 'sounds/leads.js'), '/* LEADS GAD KEPT, from the blind rounds of 2026-12-25. Written by tools/pack_leads.js: do not edit by hand. */\nwindow.TENSHELF=(window.TENSHELF||[]).concat([\n' + out.map(e => JSON.stringify(e)).join(',\n') + '\n]);\n');
const dice = rd('lab/leads-dice.js'), used = new Set(dice.match(/leads\d\.[a-z]\w*(?=[ '])/g)), trim = {}, judged = u => u === 'leads1.skyline' ? '1.skyline_clean' : u.slice(5);
for (const u of used) { const k = judged(u); if (!kept.has(k)) throw new Error('the dice roll one he did not keep: ' + u); trim[u] = +(20 * Math.log10(0.6 / 0.4) + T - lu[k]).toFixed(1); }
const b1 = rd('lab/bass.js'), tools = b1.slice(b1.indexOf('LAB.tools ='), b1.indexOf('/* C3 is the home key'));
const k2 = rd('lab/keys2.js'), kit = '(() => {\n' + k2.slice(k2.indexOf('const lg ='), k2.indexOf('/* the tine and its pickup')) + 'LAB.kit = kit;\n})();\n';
/* a round's helpers, and only the recipes the dice use */
const round = n => { const L = rd(`lab/leads${n}.js`).split('\n'), a = L.findIndex(l => /^(const N|LAB\.leads2) = \{/.test(l)), z = L.findIndex((l, i) => i > a && l === '};'); if (a < 0 || z < 0) throw new Error('round ' + n);
  const body = L.slice(a + 1, z).filter(l => { const m = l.match(/^ (\w+): /); return m && used.has(`leads${n}.${m[1]}`); }).map(l => l.replace('skyline: skyline(0)', 'skyline: skyline(1)'));
  return L.slice(0, a + 1).concat(body, L[z], n === 1 ? L.filter(l => /^LAB\.(leads1|leadkit) = /.test(l)) : [], '})();').join('\n'); };
fs.writeFileSync(path.join(R, 'sounds/leads-dice.js'), '/* THE LEAD RECIPES THE DICE ROLL. Written by tools/pack_leads.js from lab/leads1, lab/leads2 and lab/leads-dice.js: edit those. */\nwindow.TENLEADS=(()=>{const LAB={lines:{}};\n' + tools + kit + round(1) + '\n' + round(2) + '\n' + dice.replace('{/*TRIM*/}', JSON.stringify(trim)) + '\nreturn LAB;})();\n');
const inDice = new Set([...used].map(judged));
console.log(out.length, 'on the shelf | kept, not on it:', [...kept].filter(k => !SHELF.some(e => e.k === k)).join(' '), '| on the shelf, not in the dice:', SHELF.map(e => e.k).filter(k => !inDice.has(k)).join(' ') || 'none', '| trims', Math.min(...Object.values(trim)), Math.max(...Object.values(trim)));
for (const f of ['leads', 'leads-dice']) console.log(f, Math.round(fs.statSync(path.join(R, `sounds/${f}.js`)).size / 1024) + 'KB');
