"use strict";
/* =====================================================================
   TEN · Studio — plain words for the engine's short ones.
   The engine's names (`nse`, `sprd`, `dly`) were cut to fit three columns of
   a text screen. This face has the room, so it says the word. DISPLAY ONLY:
   nothing is looked up, saved or compared by these, and a name that is not in
   the list is shown as the engine has it.
   ===================================================================== */
(function(){
const ST = window.STUDIO;
/* what a slot IS, by rack */
const KIND = {
  osc: { sin: 'Sine', tri: 'Triangle', saw: 'Saw', sqr: 'Square', nse: 'Noise', org: 'Organ', bel: 'Bell', vox: 'Voice', mtl: 'Metal', smp: 'Sample', pink: 'Pink', brwn: 'Brown', blue: 'Blue', dust: 'Dust', wt: 'Wavetable', none: 'None', 's&h': 'Random', drft: 'Drift' },
  flt: { off: 'Off', lp: 'Low-pass', hp: 'High-pass', bp: 'Band-pass', ntc: 'Notch', peq: 'Peak', lsh: 'Low shelf', hsh: 'High shelf', fmnt: 'Formant', vowl: 'Vowel', vowel: 'Vowel', twin: 'Twin', trip: 'Triple', comb: 'Comb', rake: 'Rake', tilt: 'Tilt' },
  mod: { off: 'Off', env: 'Envelope', lfo: 'LFO', vel: 'Velocity', key: 'Key', rnd: 'Random', press: 'Pressure', flw: 'Follow', macro: 'Macro' },
  fx: { off: 'Off', dly: 'Delay', phase: 'Phase', fla: 'Flanger', pha: 'Phaser', trm: 'Tremolo', drv: 'Drive', crush: 'Crush', verb: 'Reverb', comp: 'Comp', gate: 'Gate', roll: 'Roll', tape: 'Tape', send: 'Send', limit: 'Limiter', duck: 'Duck', hp: 'High-pass', lp: 'Low-pass', sat: 'Saturate', grain: 'Grain', filt: 'Filter', clip: 'Clip', plate: 'Plate', dub: 'Dub', res: 'Resonator', wob: 'Wobble', qual: 'Quality', buf: 'Buffer', bld: 'Build-up' },
  vox: { voice: 'Voice' },
  ply: { off: 'Off', chord: 'Chord', arp: 'Arp', grv: 'Groove', prep: 'Prep', rev: 'Reverse', rndp: 'Random pitch', vel: 'Velocity', chc: 'Chance', euc: 'Euclid', nudge: 'Nudge', hmnz: 'Humanize', flam: 'Flam', rpit: 'Detune', len: 'Length', rtc: 'Ratchet', cyc: 'Cycle', spry: 'Spray' }
};
const SRC = { env: 'Env', lfo: 'LFO', vel: 'Vel', key: 'Key', rnd: 'Rnd', press: 'Press', flw: 'Follow', macro: 'Macro' };
/* what a param is called */
const PARAM = { amt: 'amount', atk: 'attack', dec: 'decay', sus: 'sustain', rel: 'release', sprd: 'spread', uni: 'unison', fdbk: 'feedback', thresh: 'threshold', div: 'division',
  inv: 'inversion', ext: 'extension', prst: 'preset', pre: 'pre-delay', pat: 'pattern', ceil: 'ceiling', bnce: 'bounce', 'fm eng': 'fm engine', rand: 'random', trig: 'trigger',
  src: 'source', dest: 'moves', reso: 'resonance', freq: 'cutoff', strum: 'strum', rico: 'ricochet', dens: 'density', snap: 'snap' };
/* an option in a menu or on its button, by the param that owns it */
const OPT = { trig: { rtrg: 'retrig' }, route: { ser: 'in line', par: 'parallel' } };
const optKind = (rid, lbl) => lbl === 'wave' ? 'osc' : lbl === 'src' && rid === 'mod' ? 'mod' : (lbl === 'type' || lbl === 'fx') && KIND[rid] && rid !== 'osc' && rid !== 'mod' ? rid : null;
ST.word = {
  kind: (rid, s) => (KIND[rid] && KIND[rid][s]) || s,
  /* 'env→amp': short source on a tile, the whole word where there is room */
  title: (rid, s, full) => { s = String(s || ''); const i = s.indexOf('→'); if (rid === 'mod' && i > 0) { const a = s.slice(0, i); return ((full ? KIND.mod : SRC)[a] || a) + ' → ' + s.slice(i + 1); } return (KIND[rid] && KIND[rid][s]) || s; },
  /* a shelf or a peak turns its own `freq`, which is not a cutoff */
  param: (s, rid) => s === 'freq' && rid !== 'flt' ? 'freq' : s === 'dest' && rid === 'osc' ? 'into' : PARAM[s] || s,
  opt: (rid, lbl, s) => { const k = optKind(rid, lbl); return (k && KIND[k][s]) || (OPT[lbl] && OPT[lbl][s]) || s; }
};
})();
