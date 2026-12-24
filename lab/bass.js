/* THE BASS RECIPES (Gad, 2026-12-24: "Start with bass").
   Each one is an INSTRUMENT with a job, not a set of dials: what is written as a
   number is what makes it that instrument and stays put, what is written as a
   range is where two of them may differ. Loaded into a running TEN by
   lab/render.js. Nothing here is on the shelf or in the dice yet: Gad picks
   first, then the ranges tighten around what he kept. */
window.LAB = window.LAB || {};
LAB.tools = rnd => {
  const R = (a, b) => a + rnd() * (b - a), r = (a, b, d = 2) => +R(a, b).toFixed(d);
  const pick = a => a[Math.floor(rnd() * a.length)], P = x => rnd() < x;
  const X = n => XTYPES.indexOf(n), F = n => FTYPES.indexOf(n), W = n => WAVES.indexOf(n);
  const D = n => DTYPES.indexOf(n) - 1, K = n => XFT.indexOf(n), T = n => WTNAMES.indexOf(n);
  /* a fresh patch with NOTHING in it: basePreset arrives with a saw, a lowpass
     at 9k and an amp envelope, and every one of those was once a bug here */
  const make = cat => {
    const p = basePreset('LAB'); p.cat = cat;
    p.osc.forEach(o => { o.amt = 0; }); p.flt.forEach(f => { f.typ = 0; });
    p.env.forEach(e => { e.dst = 0; e.amt = 0; }); p.lfo.forEach(l => { l.dst = 0; l.amt = 0; });
    p.mod.forEach(m => { m.src = 0; });
    p.vox.mode = 1; p._folded = true; p._addr = true;
    const next = (rack, test) => p[rack].findIndex(test);
    const A = {
      amp: ['voice', 0, 'amp', 'amp'], pitch: ['voice', 0, 'pitch', 'pitch'],
      cut: i => ['flt', i || 0, 'frq', 'freq'], spr: i => ['flt', i || 0, 'spr', 'spread'],
      lvl: i => ['osc', i, 'amt', 'level'], rat: i => ['osc', i, 'rat', 'ratio'], pw: i => ['osc', i, 'pw', 'width'],
      wt: (i, k) => ['osc', i, k, { posa: 'pos a', posb: 'pos b', mrph: 'morph', fold: 'fold' }[k]],
      fx: (i, k, l) => ['fx', i, k, l] };
    const slot = (src, o, routes) => {
      const i = next('mod', m => !m.src); if (i < 0) return;
      Object.assign(p.mod[i], { src, rsel: 0 }, o, { routes: routes.map(([a, amt]) =>
        ({ dst: 0, idx: 0, amt, tgt: null, addr: { rack: a[0], slot: a[1], key: a[2], lbl: a[3] } })) });
    };
    return { p, A,
      /* RATIOS ARE WRITTEN AGAINST THE NOTE HERE AND STORED AGAINST THE ROOT, because
         the engine multiplies operators 1-9 by operator 0's own ratio. Measured: root 0.5
         with a sine at 0.25 played C4 gave 32Hz, not 65. Written raw, every second
         oscillator in this file sat an octave under where it was meant to be. */
      osc: (i, wav, rat, amt, o) => Object.assign(p.osc[i], { wav: W(wav), rat: i ? +(rat / p.osc[0].rat).toFixed(3) : rat, amt, mode: 0, dst: 0, fine: 0, ph: 0, phm: 1, pw: 0.5 }, o),
      flt: (typ, frq, q, o) => { const i = next('flt', f => !f.typ); Object.assign(p.flt[i], { typ: F(typ), frq: Math.round(frq), q }, o); return i; },
      fx: (typ, o) => { const i = next('fx', f => !f.typ); Object.assign(p.fx[i], { p1: 0.3, p2: 0.3, p3: 0.5, p4: 0.3, p5: 0, p6: 0.5, p7: 0.7, p8: 0.45, mix: 0.3, rv: 0 }, { typ: X(typ) }, o); return i; },
      sat: (curve, drive, mix, tone = 0.85, o) => { const i = next('fx', f => !f.typ); Object.assign(p.fx[i], { typ: X('sat'), p1: drive, p2: tone, p3: D(curve), p5: 0.5, p7: 0.5, mix, rv: 0 }, o); return i; },
      env: (a, d, s, rl, crv, ...routes) => slot(1, { a, d, s, r: rl, crv }, routes),
      lfo: (o, ...routes) => slot(2, Object.assign({ wav: 0, rate: 1, ltr: 1, syn: 0 }, o), routes),
      vel: (...routes) => slot(3, {}, routes), key: (...routes) => slot(4, {}, routes),
      press: (...routes) => slot(6, { pg: 0.04 }, routes),
      vox: o => Object.assign(p.vox, o) };
  };
  return { R, r, pick, P, X, K, D, T, make };
};
/* C3 is the home key, 130.8Hz. ratio 0.5 is an octave under the key, for every oscillator. */
LAB.bass = {
 /* the floor under everything: dub, garage, r&b. Felt first, but with enough
    second and third harmonic to survive a phone */
 weight: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, 'sin', 0.5, 1); s.osc(1, 'tri', 1, h.r(0.06, 0.2));
   s.env(0.004, h.r(0.5, 1.4), h.r(0.55, 0.85), h.r(0.07, 0.16), 0, [A.amp, 100]);
   s.env(0.001, h.r(0.02, 0.05, 3), 0, 0.05, 40, [A.pitch, h.r(14, 26, 0)]);          // the tick that says when
   s.flt('lp', h.R(420, 1100), h.r(0.7, 1.1, 1), { pol: 1 });
   s.sat(h.pick(['tube', 'sat', 'asym']), h.r(0.25, 0.5), h.r(0.45, 0.8), h.r(0.45, 0.7));
   s.vel([A.cut(0), h.r(30, 55, 0)], [A.lvl(1), 30]); s.press([A.cut(0), 60]);
   s.vox({ glide: h.pick([0, 0.03, 0.06]) }); return s.p; },
 /* the long one that slides. Trap, but tuned and driven so the note is clear */
 slide: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, 'sin', 0.5, 1, { phm: 0, ph: 0 }); s.osc(1, 'sin', 1, h.r(0.04, 0.14), { phm: 0 });   // locked: free phase moved the drive's colour 30% from hit to hit
   s.env(0.001, h.r(1.6, 3.2), 0, h.r(0.12, 0.3), h.r(20, 80, 0), [A.amp, 100]);
   s.env(0.001, h.r(0.03, 0.07, 3), 0, 0.05, 70, [A.pitch, h.r(34, 56, 0)]);
   s.sat(h.pick(['soft', 'tube', 'hard', 'sat']), h.r(0.4, 0.75), h.r(0.6, 1), h.r(0.4, 0.65));
   if (h.P(0.5)) s.fx('filt', { p1: h.r(0.42, 0.5), p2: 0.15, p3: h.K('peq'), p4: h.r(0.56, 0.64), mix: 1 });
   s.vel([A.lvl(1), 45], [A.pitch, 4]); s.press([A.lvl(1), 60]);
   s.vox({ glide: h.r(0.07, 0.15) }); return s.p; },
 /* one oscillator, a steep filter that sings, and drive AFTER it */
 acid: h => { const s = h.make('bass'), A = s.A, sq = h.P(0.4);
   s.osc(0, sq ? 'sqr' : 'saw', 0.5, 1, { pw: sq ? h.r(0.4, 0.5) : 0.5 });
   s.flt('lp', h.R(170, 420), h.r(7, 13, 1), { pol: 1 });
   s.env(0.002, h.r(0.35, 0.8), h.r(0.3, 0.6), 0.05, 0, [A.amp, 100]);
   s.env(0.001, h.r(0.12, 0.42), h.r(0, 0.12), 0.1, h.r(20, 80, 0), [A.cut(0), h.r(58, 82, 0)]);
   s.sat(h.pick(['tube', 'asym', 'hard', 'fuzz']), h.r(0.35, 0.65), h.r(0.55, 0.95), h.r(0.7, 0.9));
   s.vel([A.cut(0), h.r(45, 65, 0)]); s.press([A.cut(0), 70]); s.key([A.cut(0), 35]);
   s.vox({ glide: h.r(0.04, 0.08) }); return s.p; },
 /* detuned saws beating against each other over a sine that does not move */
 reese: h => { const s = h.make('bass'), A = s.A, d = h.r(9, 22, 0);
   s.osc(0, 'sin', 0.5, h.r(0.7, 1)); s.osc(1, 'saw', 0.5, h.r(0.6, 0.9), { fine: -d }); s.osc(2, 'saw', 0.5, h.r(0.6, 0.9), { fine: d });
   if (h.P(0.5)) s.osc(3, h.pick(['saw', 'sqr']), 1, h.r(0.2, 0.45), { fine: h.pick([-7, 6]) });
   s.flt('lp', h.R(380, 1100), h.r(1, 2.8, 1), { pol: 1 });
   s.env(0.006, 0.6, h.r(0.75, 0.95), h.r(0.1, 0.25), 0, [A.amp, 100]);
   s.lfo({ wav: h.pick([0, 1, 5]), rate: h.r(0.12, 0.6), ltr: 0 }, [A.cut(0), h.r(28, 52, 0)]);
   s.sat(h.pick(['tube', 'asym', 'sat']), h.r(0.35, 0.6), h.r(0.4, 0.75), h.r(0.6, 0.85));
   if (h.P(0.6)) s.fx('pha', { p1: h.r(0.02, 0.14), p2: h.r(0.4, 0.8), p3: h.r(0.1, 0.35), mix: h.r(0.25, 0.5) });
   s.vel([A.cut(0), 38]); s.press([A.cut(0), 65]); s.vox({ glide: h.pick([0, 0.05, 0.09]) }); return s.p; },
 /* the reese after two amplifiers and a mouth. Moves in time with the track */
 neuro: h => { const s = h.make('bass'), A = s.A, d = h.r(6, 16, 0);
   s.osc(0, 'sin', 0.5, h.r(0.7, 0.95)); s.osc(1, 'saw', 0.5, h.r(0.6, 0.9), { fine: d }); s.osc(2, 'sqr', 0.5, h.r(0.4, 0.8), { fine: -d, pw: h.r(0.25, 0.45) });
   s.flt(h.pick(['vowl', 'fmnt', 'twin', 'comb']), h.R(300, 620), h.r(1.5, 5, 1), { spr: h.r(0.15, 0.6), par: 1, lvl: h.r(0.9, 1.4) });
   s.flt('lp', h.R(260, 600), 1, { par: 1, lvl: 1, pol: 1 });                            // the floor goes round the mouth, not through it
   s.env(0.003, 0.5, h.r(0.75, 0.95), 0.08, 0, [A.amp, 100]);
   s.lfo({ wav: h.pick([0, 1, 3]), syn: 1, rdiv: h.pick([6, 7, 9, 5]), ltr: 1 }, [A.cut(0), h.r(35, 60, 0)], [A.spr(0), h.r(20, 60, 0)]);
   s.sat(h.pick(['fuzz', 'asym', 'hard']), h.r(0.45, 0.75), h.r(0.5, 0.85), h.r(0.65, 0.85));
   s.sat(h.pick(['tube', 'soft']), h.r(0.3, 0.5), h.r(0.4, 0.7), h.r(0.6, 0.8));
   s.vel([A.cut(0), 35], [A.lvl(2), 25]); s.press([A.spr(0), 80]); return s.p; },
 /* ZIPPL's family: the harmonic relationship itself bends during the note */
 wonk: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, 'sin', 0.5, 1); s.osc(1, 'sin', h.pick([1.5, 2, 2.5, 3, 4]), h.r(0.25, 0.6), { mode: 1 });
   s.env(h.r(0.003, 0.015, 3), h.r(0.25, 0.7), h.r(0, 0.4), h.r(0.07, 0.14), 0, [A.amp, 100]);
   s.env(h.pick([0.002, 0.05, 0.11, 0.17]), h.r(0.15, 0.4), 0, 0.15, 0, [A.lvl(1), h.r(55, 95, 0)]);
   s.env(0.004, h.r(0.1, 0.3), 0, 0.2, 0, [A.rat(1), h.pick([-1, 1]) * h.r(5, 16, 0)]);
   s.fx('filt', { p1: h.r(0.55, 0.78), p2: h.r(0.15, 0.4), p3: h.K(h.pick(['lp', 'vowel', 'peq'])), p4: 0.64, mix: h.r(0.5, 0.9) });
   s.sat(h.pick(['tube', 'soft', 'fold']), h.r(0.2, 0.45), h.r(0.3, 0.6), 0.75);
   s.vel([A.lvl(1), h.r(30, 60, 0)]); s.press([A.rat(1), 12]);
   s.vox({ glide: h.pick([0, 0.04]), fmw: 1 }); return s.p; },
 /* SAGAC's family: struck, bright at the front, gone soft by the end */
 slap: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, 'sin', 0.5, 1); s.osc(1, 'sin', h.pick([1, 1, 1.5, 2]), h.r(0.5, 0.85), { mode: 1 });      // never the carrier's own ratio: that folds to DC
   s.osc(2, 'sin', h.pick([1.5, 2, 2.5, 3.5]), h.r(0.35, 0.65), { mode: 1, dst: 1 });
   s.env(0.001, h.r(0.7, 1.6), 0, h.r(0.08, 0.2), h.r(0, 60, 0), [A.amp, 100]);
   s.env(0.001, h.r(0.5, 1.2), 0, 0.1, h.r(-20, 20, 0), [A.lvl(1), h.r(72, 94, 0)]);      // an op-level env falls in a third of its number
   s.env(0.001, h.r(0.09, 0.22), 0, 0.05, 0, [A.lvl(2), 100]);
   s.flt('lp', h.R(1800, 5200), h.r(0.7, 1.6, 1));
   s.fx('comp', { p1: 0.62, p2: 0.2, p3: h.r(0.25, 0.4), p4: 0.35, mix: 0.12 });
   if (h.P(0.5)) s.fx('phase', { p1: 0.12, p2: 0.25, p3: 0.4, mix: 0.18 });
   s.vel([A.lvl(1), 45], [A.lvl(2), 60]); s.press([A.lvl(1), 45]); s.vox({ glide: 0.02, fmw: 1 }); return s.p; },
 /* three oscillators into a ladder. Funk, house, anything that walks */
 ladder: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, h.pick(['saw', 'sqr']), 0.5, 1); s.osc(1, 'saw', 0.5, h.r(0.5, 0.8), { fine: h.pick([-8, -5, 5, 8]) });
   s.osc(2, h.pick(['tri', 'sqr', 'sin']), h.pick([0.25, 0.25, 1]), h.r(0.35, 0.65));
   s.flt('lp', h.R(210, 520), h.r(1.4, 4.2, 1), { pol: 1 });
   s.env(0.002, h.r(0.4, 0.9), h.r(0.4, 0.75), h.r(0.06, 0.14), 0, [A.amp, 100]);
   s.env(0.002, h.r(0.14, 0.42), h.r(0.05, 0.25), 0.12, h.r(0, 60, 0), [A.cut(0), h.r(44, 70, 0)]);
   s.sat(h.pick(['tube', 'sat', 'soft']), h.r(0.25, 0.5), h.r(0.35, 0.7), 0.8);
   s.vel([A.cut(0), h.r(35, 55, 0)]); s.press([A.cut(0), 60]); s.key([A.cut(0), 30]);
   s.vox({ glide: h.pick([0, 0.03, 0.05]), slop: 0.015 }); return s.p; },
 /* a pulse that breathes and closes fast. Octaves, italo, synth-pop */
 rubber: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, 'sqr', 0.5, 1, { pw: h.r(0.2, 0.42) }); s.osc(1, h.pick(['sin', 'tri']), 0.5, h.r(0.4, 0.7));
   if (h.P(0.5)) s.osc(2, 'sqr', 1, h.r(0.12, 0.3), { fine: 6 });
   s.flt('lp', h.R(260, 600), h.r(2, 5.5, 1), { pol: 1 });
   s.env(0.001, h.r(0.18, 0.42), h.r(0, 0.25), h.r(0.05, 0.1), 0, [A.amp, 100]);
   s.env(0.001, h.r(0.07, 0.2), 0, 0.08, 30, [A.cut(0), h.r(55, 78, 0)]);
   s.lfo({ wav: 1, rate: h.r(0.2, 1.4), ltr: 0 }, [A.pw(0), h.r(12, 30, 0)]);
   s.fx('phase', { p1: h.r(0.05, 0.2), p2: h.r(0.2, 0.4), p3: 0.5, mix: h.r(0.1, 0.28) });
   s.vel([A.cut(0), 48]); s.press([A.pw(0), 40]); return s.p; },
 /* fingers on a string: a thump, a little skin, then wood */
 finger: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, 'tri', 0.5, 1); s.osc(1, 'sin', 1, h.r(0.2, 0.4)); s.osc(2, 'saw', 0.5, h.r(0.12, 0.3)); s.osc(3, 'pink', 1, 0.02);
   s.env(0.003, h.r(0.7, 1.7), 0, h.r(0.07, 0.15), h.r(30, 100, 0), [A.amp, 100]);
   s.env(0.001, h.r(0.012, 0.035, 3), 0, 0.03, 50, [A.lvl(3), h.r(25, 55, 0)]);
   s.env(0.001, h.r(0.1, 0.3), 0, 0.1, 40, [A.cut(0), h.r(40, 62, 0)]);
   s.env(0.001, 0.03, 0, 0.03, 50, [A.pitch, h.r(6, 12, 0)]);
   s.flt('lp', h.R(330, 780), h.r(0.8, 1.6, 1), { pol: 1 });
   s.flt('peq', h.R(140, 260), 1.2, { gn: h.r(2, 5, 0) });
   s.sat('tube', h.r(0.15, 0.32), h.r(0.3, 0.5), 0.7);
   s.fx('verb', { rv: 3, p1: h.r(0.1, 0.25), p2: 0.5, p3: 0.4, mix: h.r(0.04, 0.1) });
   s.vel([A.cut(0), 50], [A.lvl(3), 20]); s.key([A.cut(0), 30]); s.press([A.pitch, 5]);
   s.vox({ glide: 0.02, slop: 0.02 }); return s.p; },
 /* drawbars played short. House and garage, and it knocks */
 organ: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, 'sin', 0.5, 1); s.osc(1, 'sin', 1, h.r(0.35, 0.7)); s.osc(2, 'sin', 1.5, h.r(0.15, 0.45)); s.osc(3, 'sin', h.pick([2, 3, 4]), h.r(0.08, 0.25));
   s.osc(4, 'sin', h.pick([1, 1.5, 3]), h.r(0.05, 0.15), { mode: 1, dst: 1 });
   s.env(0.001, h.r(0.22, 0.55), h.r(0, 0.45), h.r(0.04, 0.09), 0, [A.amp, 100]);
   s.env(0.001, h.r(0.025, 0.08, 3), 0, 0.05, 50, [A.lvl(4), h.r(50, 100, 0)]);        // the knock
   s.sat(h.pick(['tube', 'sat']), h.r(0.25, 0.45), h.r(0.35, 0.65), 0.72);
   if (h.P(0.4)) s.fx('phase', { p1: h.pick([0.1, 0.9]), p2: 0.2, p3: 0.4, mix: 0.18 });
   s.vel([A.lvl(4), 50], [A.lvl(3), 30]); s.press([A.lvl(3), 50]); return s.p; },
 /* a wavetable walked through by its own envelope, over a clean sub */
 growl: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, 'sin', 0.5, h.r(0.7, 1));
   s.osc(1, 'wt', 0.5, h.r(0.6, 0.9), { wta: h.T(h.pick(['grit', 'dist', 'fm', 'vox', 'raw', 'snip', 'crush'])), wtb: h.T(h.pick(['brass', 'gap', 'pulse', 'vgame', 'c604'])),
     posa: h.r(0, 0.35), posb: h.r(0.1, 0.6), mrph: h.r(0.1, 0.6), fold: h.r(0, 0.3) });
   s.flt('lp', h.R(700, 2400), h.r(0.9, 2.6, 1), { pol: 1 });
   s.env(0.003, 0.6, h.r(0.6, 0.9), 0.1, 0, [A.amp, 100]);
   s.env(h.pick([0.002, 0.06, 0.14]), h.r(0.2, 0.6), h.r(0, 0.3), 0.15, 0, [A.wt(1, 'posa'), h.r(40, 95, 0)], [A.cut(0), h.r(25, 48, 0)]);
   if (h.P(0.55)) s.lfo({ wav: h.pick([0, 1]), syn: 1, rdiv: h.pick([6, 7, 9]), ltr: 1 }, [A.wt(1, 'mrph'), h.r(30, 70, 0)]);
   s.sat(h.pick(['tube', 'hard', 'asym', 'soft']), h.r(0.3, 0.6), h.r(0.4, 0.75), 0.8);
   s.vel([A.wt(1, 'fold'), 30], [A.cut(0), 35]); s.press([A.wt(1, 'mrph'), 90]); s.vox({ glide: h.pick([0, 0.04]) }); return s.p; },
 /* hard sync with the ratio falling: teeth at the front, body behind */
 bite: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, 'saw', 0.5, h.r(0.5, 0.8)); s.osc(1, 'saw', h.pick([0.75, 1.25, 1.5, 2.25]), h.r(0.6, 0.95), { mode: 3 }); s.osc(2, 'sin', 0.5, h.r(0.6, 0.95));
   s.flt('lp', h.R(700, 2200), h.r(1, 2.8, 1), { pol: 1 });
   s.env(0.002, h.r(0.35, 0.8), h.r(0.35, 0.7), 0.08, 0, [A.amp, 100]);
   s.env(0.001, h.r(0.12, 0.4), 0, 0.1, 30, [A.rat(1), h.r(18, 42, 0)]);
   s.env(0.001, h.r(0.15, 0.4), h.r(0, 0.2), 0.1, 30, [A.cut(0), h.r(30, 55, 0)]);
   s.sat(h.pick(['hard', 'asym', 'tube']), h.r(0.3, 0.55), h.r(0.35, 0.65), 0.8);
   s.vel([A.cut(0), 40], [A.rat(1), 10]); s.press([A.rat(1), 25]); return s.p; },
 /* it blooms instead of hitting, and leans into the next note */
 fretless: h => { const s = h.make('bass'), A = s.A;
   s.osc(0, 'tri', 0.5, 1); s.osc(1, 'saw', 0.5, h.r(0.3, 0.55), { fine: h.pick([-5, 5]) }); s.osc(2, 'sin', 1, h.r(0.15, 0.3));
   s.flt('lp', h.R(260, 520), h.r(1.4, 3, 1), { pol: 1 });
   s.env(h.r(0.008, 0.02, 3), h.r(1.2, 2.4), h.r(0.3, 0.6), h.r(0.12, 0.25), 0, [A.amp, 100]);
   s.env(h.r(0.05, 0.12), h.r(0.4, 0.9), h.r(0.1, 0.3), 0.2, 0, [A.cut(0), h.r(40, 60, 0)]);    // mwah
   s.lfo({ wav: 0, rate: h.r(4.2, 5.4, 1), ltr: 1 }, [A.pitch, h.r(3, 5, 0)]);
   s.sat('tube', h.r(0.15, 0.3), h.r(0.3, 0.5), 0.75);
   s.fx('phase', { p1: h.r(0.05, 0.15), p2: h.r(0.25, 0.45), p3: 0.7, mix: h.r(0.18, 0.35) });
   s.vel([A.cut(0), 42]); s.key([A.cut(0), 30]); s.press([A.cut(0), 50]); s.vox({ glide: h.r(0.06, 0.12) }); return s.p; },
};
LAB.roll = (cat, id, seed) => { const rnd = mulberry32(seed); return LAB[cat][id](LAB.tools(rnd)); };
