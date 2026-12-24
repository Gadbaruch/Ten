/* node tools/pack_bass.js : writes sounds/bass.js (the shelf) and sounds/bass-dice.js (the recipes).
   The shelf is what Gad kept in the blind rounds (lab/picks), named and levelled here. The recipes are the lab's own
   files, so the dice and the lab cannot drift apart. Levels: lab/out/bass-levels.json, measured in the real engine. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
/* id in the picks : name on the shelf. Starred ones first, then by what they are for */
const SHELF = {
  'w-choir-1': 'CHOIR*', 'w-glass-1': 'GLASS*', 'w-colour-1': 'COMB*', 'u-colour-2': 'STRING*', 'u-scream-0': 'SCREAM*',
  'q-model-0': 'MODEL', 'q-juno-2': 'JUNE', 'q-acid-3': 'ACID', 'q-organ-1': 'ORGAN', 'q-garage-1': 'GARAGE', 'q-warp-3': 'WARP', 'q-reese-2': 'REESE', 'q-dread-3': 'DREAD',
  'q-hoover-1': 'HOOVER', 'q-thump-0': 'THUMP', 'q-roll-2': 'ROLLING', 'q-eight-0': 'EIGHT', 'q-tech-1': 'TECH', 'q-wave-0': 'NIGHT', 'q-rubber-0': 'RUBBER', 'p-rubber-1': 'BOUNCE',
  'q-slap-1': 'SLAP', 'n-slap-2': 'POP', 'n-fretless-6': 'FRETLESS', 'd-2': 'FIRST', 'q-growl-1': 'WALKER',
  'u-deep-1': 'DEEP', 'u-foghorn-2': 'FOGHORN', 'u-roller-1': 'ROLLER', 'u-donk-0': 'DONK', 'u-donk-2': 'KNOCK', 'w-pipe-2': 'PIPE', 'w-statement-3': 'WIDE',
  'u-reese-1': 'NEURO', 'u-machine-1': 'MACHINE', 'w-machine-3': 'ENGINE', 'u-growl-0': 'GROWL', 'u-yoi-1': 'YOI', 'w-preacher-2': 'PREACH', 'u-stepper-3': 'ROBOT', 'u-riddim-2': 'RIDDIM',
  'u-ring-0': 'RING', 'u-folder-2': 'FOLD', 'w-mirror-3': 'MIRROR', 'w-gravel-1': 'GRAVEL', 'w-grinder-1': 'GRINDER', 'w-chainsaw-2': 'CHAINSAW', 'w-scream-2': 'SHRIEK', 'w-burn-2': 'BURN', 'w-blown-2': 'BLOWN', 'w-warehouse-3': 'HANGAR' };
const all = {}; for (const f of fs.readdirSync(path.join(R, 'lab/picks')).sort()) if (/^bass-\d+\.json$/.test(f)) for (const p of Object.values(JSON.parse(rd('lab/picks/' + f)).picks)) if (p.data) all[p.id] = all[p.id] || p.data;
let lv = {}; try { lv = JSON.parse(rd('lab/out/bass-levels.json')); } catch (_) {}
const old = {}; try { const w = {}; new Function('window', rd('sounds/bass.js'))(w); for (const e of w.TENSHELF) old[e.name] = e.data.mix.lvl; } catch (_) {}
/* only what differs from an empty slot, as the library itself stores it */
const RACKS = ['osc', 'amp', 'flt', 'env', 'lfo', 'mod', 'fx', 'ply'];
const slim = d => {
  const live = { osc: s => s.amt, amp: s => s.typ, flt: s => s.typ, env: s => s.dst, lfo: s => s.dst, mod: s => s.src, fx: s => s.typ, ply: s => s.typ };
  for (const r of RACKS) if (Array.isArray(d[r])) { const o = {}; d[r].forEach((s, i) => { if (s && live[r](s)) o[i] = s; else if (r === 'osc' && s) o[i] = { amt: 0 }; else if ((r === 'flt' || r === 'env' || r === 'lfo') && s && i < 2) o[i] = r === 'flt' ? { typ: 0 } : { dst: 0 }; }); d[r] = o; }
};
const out = Object.entries(SHELF).map(([id, n]) => {
  if (!all[id]) throw new Error('no picks data for ' + id);
  const d = JSON.parse(JSON.stringify(all[id])), name = n.replace('*', '');
  d.fx.forEach(f => { if (f.typ === 16) f.typ = 0; });      // the lab played them without the duck, so that is what was judged
  d.name = name; d.cat = 'bass'; d.mix = { ...d.mix, pan: 0, lvl: lv[id] ?? old[name] ?? 0.4 };
  slim(d);
  return { name, cat: 'bass', ...(n.endsWith('*') ? { star: 1 } : {}), data: d };
});
/* MOBFM, Gad's own (2026-12-24, "Tighten and add"): one voice, not three, because their beating moved the sub by 10dB in a held note;
   the width is made from the highs only; velocity goes to the triangle and the saw. Last in the list, so no number moves. */
{ const d = JSON.parse(rd('lab/picks/given-mobfm.json')); slim(d); out.push({ name: 'MOBFM', cat: 'bass', data: d }); }
if (new Set(out.map(e => e.name)).size !== out.length) throw new Error('two sounds with one name');
fs.writeFileSync(path.join(R, 'sounds/bass.js'), '/* BASSES GAD KEPT, from the blind rounds of 2026-12-24. Written by tools/pack_bass.js: do not edit by hand. */\nwindow.TENSHELF=(window.TENSHELF||[]).concat([\n' + out.map(e => JSON.stringify(e)).join(',\n') + '\n]);\n');
const b1 = rd('lab/bass.js'), tools = b1.slice(b1.indexOf('LAB.tools ='), b1.indexOf('/* C3 is the home key'));
fs.writeFileSync(path.join(R, 'sounds/bass-dice.js'), '/* THE BASS RECIPES THE DICE ROLL. Written by tools/pack_bass.js from lab/bass3.js, 4 and 5: edit those. */\nwindow.TENBASS=(()=>{const LAB={lines:{}};\n' + tools + [3, 4, 5].map(n => rd(`lab/bass${n}.js`)).join('\n') + '\n' + rd('lab/dice.js') + '\nreturn LAB;})();\n');
console.log(out.length, 'on the shelf', out.filter(e => e.star).length, 'starred', Math.round(fs.statSync(path.join(R, 'sounds/bass.js')).size / 1024) + 'KB', 'dice', Math.round(fs.statSync(path.join(R, 'sounds/bass-dice.js')).size / 1024) + 'KB');
module.exports = { SHELF };
