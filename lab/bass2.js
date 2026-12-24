/* ROUND 2, PRODUCED. Gad on round 1: "no finness, all too dry, sometimes seem polyphonic,
   too avg sounding, underproduced". So every sound here is built like a record:
     a SUB, one sine locked in phase, that nothing widens or smears
     a VOICE above it that says which bass this is, and changes inside the note
     a DETAIL, small and early: a pick, a breath, a click
     a FINISH: width and space on the voice only, then glue
   Measured (sine + saw): the ping-pong delay with its highpass up gives sides at -8dB above
   300Hz and -34 below 130. The plate leaks to -20 down there, so it stays under 12%.
   No detuned stacks and nothing under the sub: that was the fifth inside one note. */
(() => {
const kit = h => {
  const s = h.make('bass'), A = s.A; let n = 0;
  A.time = i => A.fx(i, 'p1', 'time'); A.mix = i => A.fx(i, 'mix', 'mix');
  return Object.assign(s, {
    /* dst here is the oscillator's own index. The engine counts from 1 and keeps 0 for "the one
       before me", so an index passed straight through lands one too low, on the sub */
    o: (wav, rat, amt, x = {}) => { s.osc(n, wav, rat, amt, { phm: 0, ...x, dst: x.dst === undefined ? 0 : x.dst + 1 }); return n++; },
    sub: (amt = 1) => s.o('sin', 0.5, amt),
    /* two short taps, left then right, lows cut. drift makes it a chorus the sub never hears */
    wide: (mix, ms, cut, drift) => { const i = s.fx('dly', { p1: ms / 1300, p2: 0, p3: 2, p5: cut, mix });
      if (drift) s.lfo({ wav: 0, rate: h.r(0.18, 0.55), ltr: 0 }, [A.time(i), drift]); return i; },
    /* echoes on the grid. 0.27 a dotted eighth at 120, 0.18 an eighth */
    echo: (mix, t, fb, cut = 0.6) => s.fx('dly', { p1: t, p2: fb, p3: 3, p5: cut, mix }),
    plate: (mix, size, damp) => s.fx('verb', { rv: 1, p1: size, p2: damp, p3: 1, p5: h.r(0.05, 0.2), mix }),
    spring: (mix, size) => s.fx('verb', { rv: 2, p1: size, p2: 0.5, p3: 1, mix }),
    eq: (hz, db, q = 0.1) => s.fx('filt', { p1: Math.log10(hz / 20) / 3, p2: q, p3: h.K('peq'), p4: 0.5 + db / 36, mix: 1 }),
    glue: () => s.fx('clip', { p1: h.r(0.12, 0.24), p2: 0.8, p3: 0.35, mix: 1 }) });
};
LAB.bass2 = {
 /* a struck tine over a sub. Glassy at the front, round behind, echoes answer it */
 tine: h => { const s = kit(h), A = s.A;
   s.sub(); const v = s.o('sin', 0.5, h.r(0.5, 0.75)), m = s.o('sin', h.pick([1, 2]), h.r(0.5, 0.75), { mode: 1, dst: v }), t = s.o('sin', h.pick([3.5, 5]), h.r(0.3, 0.5), { mode: 1, dst: v });
   s.env(0.001, h.r(0.9, 1.8), 0, h.r(0.1, 0.2), h.r(10, 50, 0), [A.amp, 100]);
   s.env(0.001, h.r(0.5, 1.1), 0, 0.1, 0, [A.lvl(m), h.r(70, 90, 0)]); s.env(0.001, h.r(0.12, 0.3), 0, 0.05, 0, [A.lvl(t), 100]);
   s.sat('tube', 0.25, 0.35, 0.8); s.eq(h.R(900, 1600), h.r(2, 4)); s.wide(h.r(0.12, 0.2), h.r(8, 16), 0.58, 0.12);
   s.echo(h.r(0.07, 0.14), h.pick([0.18, 0.27]), 0.3); s.plate(h.r(0.05, 0.1), 0.35, 0.5); s.glue();
   s.vel([A.lvl(m), 45], [A.lvl(t), 60]); s.press([A.lvl(m), 45]); s.vox({ glide: 0.02, fmw: 1 }); return s.p; },
 /* the long slide, with a voice you can follow on a phone and air round it */
 glide: h => { const s = kit(h), A = s.A;
   s.sub(); const v = s.o('tri', 1, h.r(0.12, 0.26)), m = s.o('sin', 1, h.r(0.3, 0.5), { mode: 1, dst: v }), c = s.o('pink', 1, 0.02);
   s.env(0.001, h.r(1.8, 3.2), 0, h.r(0.14, 0.28), h.r(20, 70, 0), [A.amp, 100]); s.env(0.001, h.r(0.03, 0.06, 3), 0, 0.05, 70, [A.pitch, h.r(26, 48, 0)]);
   s.env(0.001, 0.05, 0, 0.03, 0, [A.lvl(c), h.r(30, 60, 0)]); s.env(0.004, h.r(0.9, 2), 0.1, 0.2, 0, [A.lvl(m), h.r(60, 90, 0)]);
   s.sat(h.pick(['tube', 'soft', 'sat']), h.r(0.35, 0.6), h.r(0.5, 0.8), h.r(0.5, 0.7)); s.wide(h.r(0.22, 0.34), h.r(9, 18), 0.55, 0.16);
   s.plate(h.r(0.06, 0.11), h.r(0.4, 0.6), 0.4); s.glue();
   s.vel([A.lvl(v), 40], [A.pitch, 4]); s.press([A.lvl(v), 60]); s.vox({ glide: h.r(0.07, 0.14), fmw: 0 }); return s.p; },
 /* rubber: a pulse breathing over a locked sine, closing fast, in a small bright room */
 rubber: h => { const s = kit(h), A = s.A;
   s.sub(h.r(0.75, 0.95)); const v = s.o('sqr', 0.5, h.r(0.4, 0.6), { pw: h.r(0.2, 0.36) }), c = s.o('sin', 4, 0.02);
   const f = s.flt('lp', h.R(240, 460), h.r(2, 4.5, 1), { pol: 1 });
   s.env(0.001, h.r(0.24, 0.48), h.r(0, 0.2), h.r(0.06, 0.12), 0, [A.amp, 100]); s.env(0.001, h.r(0.09, 0.22), 0, 0.08, 30, [A.cut(f), h.r(56, 74, 0)]);
   s.env(0.001, 0.02, 0, 0.02, 0, [A.lvl(c), h.r(20, 45, 0)]); s.lfo({ wav: 1, rate: h.r(0.3, 1.1), ltr: 0 }, [A.pw(v), h.r(16, 32, 0)]);
   s.sat('tube', h.r(0.25, 0.4), h.r(0.3, 0.5), 0.85); s.wide(h.r(0.24, 0.36), h.r(7, 14), 0.52, 0.14); s.echo(h.r(0.06, 0.12), h.pick([0.18, 0.27]), 0.25);
   s.plate(h.r(0.05, 0.1), h.r(0.2, 0.4), 0.35); s.glue(); s.vel([A.cut(f), 48]); s.press([A.cut(f), 45]); return s.p; },
 /* fingers: skin, string, wood, and the room the amp stood in */
 finger: h => { const s = kit(h), A = s.A;
   s.o('tri', 0.5, 1); const g = s.o('saw', 0.5, h.r(0.14, 0.28)), b = s.o('sin', 1, h.r(0.18, 0.32)), c = s.o('pink', 1, 0.02), k = s.o('sin', 5, 0.02);
   const f = s.flt('lp', h.R(380, 760), h.r(0.9, 1.6, 1), { pol: 1 });
   s.env(0.002, h.r(0.9, 1.8), 0, h.r(0.09, 0.16), h.r(30, 90, 0), [A.amp, 100]); s.env(0.001, h.r(0.015, 0.035, 3), 0, 0.03, 40, [A.lvl(c), h.r(35, 65, 0)], [A.lvl(k), h.r(10, 24, 0)]);
   s.env(0.001, h.r(0.14, 0.34), 0, 0.1, 30, [A.cut(f), h.r(44, 62, 0)]); s.env(0.001, 0.03, 0, 0.03, 50, [A.pitch, h.r(5, 10, 0)]);
   s.sat('tube', h.r(0.25, 0.4), h.r(0.35, 0.55), 0.75); s.eq(h.R(170, 240), h.r(1.5, 3.5)); s.eq(h.R(1100, 1900), h.r(2, 5));
   s.fx('comp', { p1: 0.6, p2: 0.18, p3: 0.35, p4: 0.35, mix: 0.12 }); s.wide(h.r(0.22, 0.36), h.r(11, 20), 0.55, 0.1); s.plate(h.r(0.06, 0.12), h.r(0.15, 0.35), 0.55); s.glue();
   s.vel([A.cut(f), 50], [A.lvl(c), 20]); s.key([A.cut(f), 30]); s.press([A.pitch, 5]); s.vox({ glide: 0.02, slop: 0.012 }); return s.p; },
 /* fretless through a chorus: the mwah, then the shimmer opens as the note holds */
 fretless: h => { const s = kit(h), A = s.A;
   s.o('tri', 0.5, 1); s.o('saw', 0.5, h.r(0.3, 0.5)); s.o('sin', 1, h.r(0.12, 0.25)); const f = s.flt('lp', h.R(280, 480), h.r(1.6, 3, 1), { pol: 1 });
   s.env(h.r(0.006, 0.016, 3), h.r(1.4, 2.6), h.r(0.35, 0.6), h.r(0.14, 0.26), 0, [A.amp, 100]); s.env(h.r(0.05, 0.11), h.r(0.5, 1), h.r(0.15, 0.3), 0.2, 0, [A.cut(f), h.r(44, 60, 0)]);
   s.lfo({ wav: 0, rate: h.r(4.3, 5.3, 1), ltr: 1, fa: 0.5 }, [A.pitch, h.r(2.5, 4.5, 1)]);
   s.sat('tube', 0.25, h.r(0.3, 0.5), 0.8); s.eq(h.R(700, 1100), h.r(1.5, 3.5)); const w = s.wide(h.r(0.32, 0.42), h.r(10, 18), 0.5, 0.2);
   s.env(0.5, 0.6, 1, 0.3, 0, [A.mix(w), 14]); s.plate(h.r(0.07, 0.12), h.r(0.45, 0.65), 0.45); s.glue();
   s.vel([A.cut(f), 42]); s.key([A.cut(f), 30]); s.press([A.cut(f), 45]); s.vox({ glide: h.r(0.06, 0.12) }); return s.p; },
 /* a wavetable turning slowly over a sub that does not. Dark, wide, never detuned */
 hover: h => { const s = kit(h), A = s.A;
   s.sub(h.r(0.85, 1)); const v = s.o('wt', 1, h.r(0.4, 0.6), { wta: h.T(h.pick(['glass', 'drawn', 'organ', 'vox', 'epno', 'brass'])), wtb: h.T(h.pick(['fm', 'gap', 'sym', 'raw', 'pulse'])), posa: h.r(0.1, 0.4), posb: h.r(0.1, 0.5), mrph: h.r(0.2, 0.5), fold: 0 });
   const f = s.flt('lp', h.R(450, 1000), h.r(0.9, 2, 1), { pol: 1 });
   s.env(0.006, 0.7, h.r(0.7, 0.9), h.r(0.14, 0.26), 0, [A.amp, 100]); s.env(h.r(0.03, 0.2), h.r(0.5, 1.2), h.r(0.2, 0.5), 0.2, 0, [A.cut(f), h.r(24, 42, 0)], [A.wt(v, 'posa'), h.r(30, 60, 0)]);
   s.lfo({ wav: 0, rate: h.r(0.15, 0.6), ltr: 0 }, [A.wt(v, 'mrph'), h.r(25, 50, 0)]);
   s.sat(h.pick(['tube', 'asym']), h.r(0.25, 0.4), h.r(0.3, 0.5), 0.75); s.wide(h.r(0.26, 0.38), h.r(9, 20), 0.52, 0.22); s.echo(h.r(0.06, 0.12), 0.27, 0.35); s.plate(h.r(0.06, 0.11), h.r(0.5, 0.7), 0.4); s.glue();
   s.vel([A.cut(f), 38]); s.press([A.wt(v, 'mrph'), 60]); s.vox({ glide: h.pick([0, 0.05, 0.08]) }); return s.p; },
 /* a mouth. The sub goes round it on its own path, so the vowel can move and the floor cannot */
 talk: h => { const s = kit(h), A = s.A;
   s.sub(h.r(0.8, 1)); s.o('saw', 0.5, h.r(0.5, 0.75)); const m = s.o('sin', 1, h.r(0.2, 0.45), { mode: 1, dst: 1 });
   s.flt('lp', 105, 0.8, { pol: 1, par: 1, lvl: h.r(0.9, 1.1) }); const f = s.flt(h.pick(['vowl', 'fmnt', 'twin']), h.R(340, 560), h.r(1.4, 3, 1), { par: 1, lvl: h.r(0.7, 1), spr: h.r(0.2, 0.5) });
   s.env(0.003, 0.6, h.r(0.7, 0.9), h.r(0.09, 0.16), 0, [A.amp, 100]); s.env(h.pick([0.002, 0.07, 0.13]), h.r(0.25, 0.6), h.r(0.1, 0.35), 0.15, 0, [A.cut(f), h.r(30, 55, 0)], [A.spr(f), h.r(15, 40, 0)]);
   if (h.P(0.5)) s.lfo({ wav: 0, syn: 1, rdiv: h.pick([6, 7]), ltr: 1 }, [A.cut(f), h.r(18, 32, 0)]);
   s.sat(h.pick(['asym', 'tube', 'soft']), h.r(0.3, 0.5), h.r(0.3, 0.5), h.r(0.7, 0.82)); s.wide(h.r(0.24, 0.36), h.r(7, 15), 0.55, 0.12); s.echo(h.r(0.05, 0.1), 0.18, 0.25); s.plate(h.r(0.04, 0.09), 0.3, 0.45); s.glue();
   s.vel([A.cut(f), 35], [A.lvl(m), 30]); s.press([A.spr(f), 60]); s.vox({ glide: h.pick([0, 0.03, 0.05]) }); return s.p; },
 /* one saw, one sine, a ladder and an amp. Nothing fancy, everything in its place */
 moog: h => { const s = kit(h), A = s.A;
   s.sub(h.r(0.6, 0.85)); s.o('saw', 0.5, h.r(0.65, 0.9)); const c = s.o('pink', 1, 0.02), f = s.flt('lp', h.R(190, 380), h.r(1.8, 4, 1), { pol: 1 });
   s.env(0.002, h.r(0.4, 0.9), h.r(0.35, 0.7), h.r(0.07, 0.14), 0, [A.amp, 100]); s.env(0.001, h.r(0.16, 0.42), h.r(0.05, 0.22), 0.12, h.r(0, 50, 0), [A.cut(f), h.r(48, 66, 0)]);
   s.env(0.001, 0.015, 0, 0.02, 0, [A.lvl(c), h.r(20, 45, 0)]); s.sat(h.pick(['tube', 'sat']), h.r(0.35, 0.55), h.r(0.45, 0.7), 0.8); s.eq(h.R(800, 1400), h.r(1.5, 4));
   s.wide(h.r(0.25, 0.4), h.r(9, 16), 0.58, 0.12); s.spring(h.r(0.05, 0.1), h.r(0.2, 0.4)); s.plate(h.r(0.04, 0.08), 0.25, 0.5); s.glue();
   s.vel([A.cut(f), h.r(38, 52, 0)]); s.press([A.cut(f), 55]); s.key([A.cut(f), 30]); s.vox({ glide: h.pick([0, 0.03, 0.05]) }); return s.p; },
 /* dub: almost nothing, and then the echo tells you where the walls are */
 dub: h => { const s = kit(h), A = s.A;
   s.sub(); const v = s.o(h.pick(['tri', 'sqr']), 1, h.r(0.16, 0.32)), c = s.o('brwn', 1, 0.02), f = s.flt('lp', h.R(320, 620), h.r(1, 2.2, 1), { pol: 1 });
   s.env(0.003, h.r(0.35, 0.8), h.r(0.2, 0.55), h.r(0.08, 0.14), 0, [A.amp, 100]); s.env(0.001, h.r(0.08, 0.2), 0, 0.1, 20, [A.cut(f), h.r(40, 62, 0)]); s.env(0.001, 0.03, 0, 0.02, 0, [A.lvl(c), h.r(25, 50, 0)]);
   s.lfo({ wav: 0, rate: h.r(0.1, 0.3), ltr: 0 }, [A.cut(f), h.r(10, 20, 0)]);
   s.sat('tube', h.r(0.3, 0.5), h.r(0.4, 0.6), 0.65); s.echo(h.r(0.16, 0.26), h.pick([0.27, 0.27, 0.18]), h.r(0.42, 0.58), h.r(0.5, 0.58)); s.spring(h.r(0.08, 0.16), h.r(0.4, 0.6)); s.wide(h.r(0.12, 0.22), h.r(8, 14), 0.55, 0.15); s.glue();
   s.vel([A.cut(f), 45], [A.lvl(v), 25]); s.press([A.cut(f), 50]); s.vox({ glide: h.pick([0, 0.04]) }); return s.p; },
 /* the sub stays polite while the layer over it is on fire, on its own path */
 ember: h => { const s = kit(h), A = s.A;
   s.sub(h.r(0.8, 1)); s.o('sin', 1, h.r(0.5, 0.8)); const m = s.o('sin', h.pick([1, 1.5, 3]), h.r(0.6, 0.9), { mode: 1, dst: 1 });
   s.flt('lp', 110, 0.8, { pol: 1, par: 1, lvl: 1 }); const f = s.flt('bp', h.R(500, 1000), h.r(0.6, 1.1, 1), { par: 1, lvl: h.r(0.45, 0.7) });
   s.env(0.002, 0.6, h.r(0.6, 0.85), h.r(0.08, 0.16), 0, [A.amp, 100]); s.env(h.pick([0.001, 0.05]), h.r(0.3, 0.8), h.r(0.15, 0.4), 0.15, 0, [A.lvl(m), h.r(55, 80, 0)], [A.cut(f), h.r(20, 40, 0)]);
   s.sat(h.pick(['asym', 'tube', 'hard']), h.r(0.4, 0.65), h.r(0.35, 0.55), h.r(0.68, 0.8)); s.wide(h.r(0.22, 0.34), h.r(7, 15), 0.55, 0.15); s.echo(h.r(0.05, 0.1), 0.27, 0.3); s.plate(h.r(0.06, 0.1), h.r(0.3, 0.5), 0.45); s.glue();
   s.vel([A.lvl(m), 45], [A.cut(f), 25]); s.press([A.lvl(m), 60]); s.vox({ glide: h.pick([0, 0.04]), fmw: 0 }); return s.p; },
};
})();
