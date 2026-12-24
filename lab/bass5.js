/* ROUND 5, DIRT AND FINISH. Gad on round 4 (15 of 18 kept, 2 starred): "keeps getting better, less cheap, could go
   dirtier at times, and see if u can make thm sound even more expensive and polished".
   The pairs: all three smooth-curve versions kept, two of the three `tube` ones killed. So no `tube` here either.
   EXPENSIVE, measured on 346 bass one shots in Gad's own sample folders (lab/ref.py) against round 4, medians:
       2-5k  -28dB, ours -43 · 5-10k  -39, ours -70 · sides up high  -26 (wide ones -12), ours none at all.
     Both stars were among the only three wide sounds. So the FINISH is air made from the sound's own harmonics
     (not hiss), width above 300Hz only, and a slow compressor that lets the front through.
   DIRT: two different stages with a filter between them, the sub kept out of both. One stage pushed harder only
     gets flatter; the second one distorts what the first one made. */
(() => {
const lg = hz => Math.log10(hz / 20) / 3;
const kit = h => {
  const s = h.make('bass'), A = s.A; let n = 0;
  return Object.assign(s, {
    o: (wav, rat, amt, x = {}) => { s.osc(n, wav, rat, amt, { phm: 0, ...x, dst: x.dst === undefined ? 0 : x.dst + 1 }); return n++; },
    fm: (rat, amt, dst) => s.o('sin', rat, amt, { mode: 1, dst }),
    wt: (a, b, amt = 0.9) => s.o('wt', 0.5, amt, { wta: h.T(a), wtb: h.T(b), posa: 0.45, posb: 0.4, mrph: 0.2, fold: 0 }),
    eq: (typ, hz, db, q = 0.12) => s.fx('filt', { p1: lg(hz), p2: q, p3: h.K(typ), p4: 0.5 + db / 36, mix: 1 }),
    curve: (c, d, tone = 0.95, mix = 1) => s.sat(c, d, mix, tone, { p5: 0.42, p7: +(0.5 - 0.3 * Math.log(1 + 25 * d) / Math.log(4)).toFixed(3) }),
    grit: (c, d, { hz = 140, db = 12, tone = 0.95 } = {}) => { s.eq('lsh', hz, -db); const i = s.curve(c, d, tone); s.eq('lsh', hz, db); return i; },
    /* two stages, a bump between them for the second one to chew on */
    dirt: (c1, d1, c2, d2, { hz = 150, db = 14, at = 900, bump = 7, tone = 0.85 } = {}) => { s.eq('lsh', hz, -db); s.curve(c1, d1); const b = s.eq('peq', at, bump, 0.15); s.curve(c2, d2, tone); s.eq('lsh', hz, db); return b; },
    amp: (a, d, su, r, crv = 0) => s.env(a, d, su, r, crv, [A.amp, 100]),
    lf: (wav, rdiv, ...r) => s.lfo({ wav, syn: 1, rdiv, ltr: 0 }, ...r),
    floor: (hz = 105, lvl = 1) => s.flt('lp', hz, 0.7, { pol: 1, par: 1, lvl }),
    /* a front: a few ms of something brighter than the note */
    tick: (amt = 0.3, ms = 9) => { const i = s.o('sin', h.pick([9, 11, 13]), amt); s.env(0.001, ms / 1000, 0, 0.01, 0, [A.lvl(i), 100]); return i; },
    finish: (o = {}) => LAB.finish(s.p, { X: XTYPES, K: h.K, D: h.D, drift: h.r(0.25, 0.6), ...o }) });
};
/* The finish, on any patch: air, width, front. air is how hard the top is asked for more top, in dB */
LAB.finish = (p, { air = 10, wide = 0.24, ms = 11, drift = 0.4, punch = 0.12 } = {}) => {
  const add = (t, o) => { const i = p.fx.findIndex(f => !f.typ); if (i < 0) return -1; Object.assign(p.fx[i], { p1: 0.3, p2: 0.1, p3: 0, p4: 0.5, p5: 0, p6: 0.5, p7: 0.5, p8: 0.45, mix: 1, rv: 0 }, { typ: XTYPES.indexOf(t) }, o); return i; };
  const K = n => XFT.indexOf(n);
  if (air) { add('filt', { p1: lg(1100), p3: K('hsh'), p4: 0.5 + air / 36 }); add('sat', { p1: 0.07, p2: 1, p3: DTYPES.indexOf('asym') - 1, p5: 0.45, p7: 0.45 }); }
  if (punch) add('comp', { p1: 0.62, p2: 0.16, p3: 0.4, p4: 0.35, mix: punch });
  if (wide) { const i = add('dly', { p1: ms / 1300, p2: 0, p3: 2, p5: 0.62, mix: wide }), m = p.mod.findIndex(x => !x.src);
    if (i >= 0 && m >= 0) Object.assign(p.mod[m], { src: 2, rsel: 0, wav: 0, rate: drift, syn: 0, ltr: 1, routes: [{ dst: 0, idx: 0, amt: 0.14, tgt: null, addr: { rack: 'fx', slot: i, key: 'p1', lbl: 'time' } }] }); }
  return p;
};
LAB.bass5 = {
 /* SCREAM II (his star): fm into fm, now with a second voice answering a fifth of a beat later */
 scream: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.75); const c = s.o('sin', 1, 0.5), m = s.fm(h.pick([1, 0.5]), h.r(0.45, 0.65), c), m2 = s.fm(h.pick([2, 3, 4]), h.r(0.35, 0.6), m); s.floor(110);
   const f = s.flt(h.pick(['bp', 'twin']), h.R(700, 1500), h.r(0.8, 1.6, 1), { par: 1, lvl: h.r(0.7, 1), spr: 0.4 });
   s.amp(0.001, 1, 0.9, 0.05); s.lf(h.pick([3, 1, 0]), h.pick([6, 7, 9, 5]), [A.lvl(m2), h.r(60, 90, 0)], [A.cut(f), h.r(22, 40, 0)]); s.env(0.001, h.r(0.04, 0.09), 0, 0.04, 0, [A.pitch, h.r(6, 14, 0)]);
   s.grit('soft', h.r(0.12, 0.26), { tone: 0.68 }); s.finish({ air: 0 }); s.vel([A.lvl(m), 25]); s.press([A.lvl(m2), 40]); s.vox({ fmw: 1 }); return s.p; },
 /* COLOUR II (his other star): a comb rung by a struck saw, slow and wide */
 colour: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.75); s.o('saw', 0.5, 0.5, { fine: -4 }); s.o('saw', 1, 0.3, { fine: 5 }); const n = s.o('nse', 1, h.r(0.12, 0.28)); s.floor(120);
   const f = s.flt(h.pick(['comb', 'rake']), h.R(262, 523), h.r(5, 11, 1), { par: 1, lvl: h.r(1.3, 1.8), spr: h.r(0.35, 0.6) });
   s.amp(0.001, 1.2, 0.75, 0.12); s.env(0.001, h.r(0.08, 0.2), h.r(0.1, 0.25), 0.1, 0, [A.lvl(n), 80]); s.lf(1, h.pick([4, 5, 6]), [A.spr(f), h.r(16, 34, 0)], [A.cut(f), h.r(6, 16, 0)]); s.key([A.cut(f), 25]);
   s.grit('soft', h.r(0.06, 0.16)); s.finish({ wide: h.r(0.24, 0.34) }); s.vel([A.lvl(n), 30]); s.press([A.cut(f), 30]); return s.p; },
 /* GLASS: the comb plucked, for lines that run */
 glass: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.8); s.o('tri', 0.5, 0.3); const n = s.o('pink', 1, h.r(0.5, 0.8)); s.floor(130); const f = s.flt('comb', h.R(262, 392), h.r(9, 16, 1), { par: 1, lvl: h.r(1.8, 2.4), spr: h.r(0.48, 0.58) });
   s.amp(0.001, h.r(0.45, 0.8), h.r(0.15, 0.35), 0.12); s.env(0.001, h.r(0.02, 0.05, 3), 0.05, 0.03, 0, [A.lvl(n), 96]); s.key([A.cut(f), 45]); s.env(0.001, 0.25, 0, 0.1, 0, [A.spr(f), h.r(8, 18, 0)]);
   s.grit('asym', h.r(0.05, 0.1), { tone: 0.8 }); s.finish({ wide: 0.28, air: 4 }); s.vel([A.lvl(n), 45]); s.press([A.spr(f), 25]); return s.p; },
 /* GRINDER: dirty neuro reese. Drive, notch, drive again, so the notch gets teeth */
 grinder: h => { const s = kit(h), A = s.A, d = h.r(7, 13, 0);
   s.o('sin', 0.5, 0.65); s.o('saw', 0.5, 0.55, { fine: -d }); s.o('saw', 0.5, 0.55, { fine: d }); s.o('sqr', 1, 0.22, { fine: 3 }); const f = s.flt('lp', h.R(900, 1800), h.r(1, 2, 1));
   s.amp(0.003, 1, 0.95, 0.07); const b = s.dirt('asym', h.r(0.2, 0.35), 'soft', h.r(0.12, 0.25), { at: h.R(600, 900), bump: -h.r(12, 16, 0), tone: 0.86 });
   s.lfo({ wav: 0, syn: 1, rdiv: h.pick([2, 4]), ltr: 1 }, [A.fx(b, 'p1', 'freq'), h.r(24, 40, 0)]); s.lf(1, h.pick([4, 6]), [A.cut(f), h.r(14, 26, 0)]);
   s.finish({ air: 5, wide: 0.26 }); s.vel([A.cut(f), 20]); s.press([A.cut(f), 40]); s.vox({ glide: 0.05 }); return s.p; },
 /* CHAINSAW: noise bends the pitch, so the note itself is torn, not covered in hiss */
 chainsaw: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.75); const c = s.o('saw', 0.5, 0.5), m = s.fm(h.pick([1, 2]), h.r(0.3, 0.5), c), n = s.o('nse', 1, h.r(0.06, 0.13), { mode: 1, dst: c }); s.floor(110); const f = s.flt('bp', h.R(700, 1200), h.r(0.7, 1.2, 1), { par: 1, lvl: h.r(1.3, 1.8) });
   s.amp(0.002, 1, 0.95, 0.05); s.lf(h.pick([3, 1]), h.pick([6, 7, 9]), [A.cut(f), h.r(22, 38, 0)], [A.lvl(m), h.r(50, 80, 0)]);
   s.dirt('soft', h.r(0.18, 0.32), 'asym', h.r(0.1, 0.2), { at: h.R(700, 1200), bump: 6, tone: 0.7 }); s.finish({ air: 0 }); s.vel([A.lvl(m), 25]); s.press([A.lvl(n), 40]); return s.p; },
 /* RUIN: the foghorn through a blown amplifier */
 ruin: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.7); const c = s.o('sin', 0.5, 0.8), m = s.fm(0.5, h.r(0.35, 0.55), c); s.o('sqr', 0.5, h.r(0.2, 0.35), { fine: 5 }); const f = s.flt('lp', h.R(500, 900), h.r(1.5, 3, 1));
   s.amp(h.r(0.004, 0.012, 3), 1.2, 0.88, 0.1); s.env(0.001, h.r(0.08, 0.16), 0, 0.05, 0, [A.pitch, -h.r(4, 9, 0)]); s.env(h.r(0.05, 0.12), 0.6, 0.5, 0.1, 0, [A.lvl(m), h.r(40, 65, 0)], [A.cut(f), h.r(16, 32, 0)]);
   s.dirt('asym', h.r(0.25, 0.45), 'fuzz', h.r(0.08, 0.18), { at: h.R(500, 900), bump: 6, tone: 0.72 }); s.finish({ air: 5 }); s.vel([A.lvl(m), 25]); s.press([A.lvl(m), 45]); s.vox({ glide: h.r(0.06, 0.1) }); return s.p; },
 /* BLOWN 808: the trap one that is all speaker */
 blown: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 1); s.o('sin', 1, h.r(0.2, 0.35)); s.tick(0.25); s.amp(0.001, h.r(1.4, 2.4), 0.2, h.r(0.1, 0.18), h.r(0, 40, 0)); s.env(0.001, h.r(0.03, 0.06, 3), 0, 0.03, 60, [A.pitch, h.r(26, 40, 0)]);
   s.dirt('soft', h.r(0.3, 0.55), 'asym', h.r(0.1, 0.2), { hz: 90, db: 3, at: h.R(400, 700), bump: 9, tone: 0.82 }); s.finish({ air: 9, wide: 0.18 }); s.press([A.pitch, 3]); s.vox({ glide: h.r(0.07, 0.13) }); return s.p; },
 /* ACID BURN: the filter screaming into a pedal, the resonance is what gets distorted */
 burn: h => { const s = kit(h), A = s.A, q = h.P(0.5);
   s.o(q ? 'sqr' : 'saw', 0.5, 0.85); s.o('sin', 0.5, 0.3); const f = s.flt('lp', h.R(220, 380), h.r(11, 18, 1), { pol: 1 });
   s.amp(0.001, 1.2, h.r(0.65, 0.85), 0.03); s.env(0.001, h.r(0.14, 0.32), h.r(0.05, 0.15), 0.08, h.r(0, 40, 0), [A.cut(f), h.r(60, 80, 0)]);
   s.dirt('asym', h.r(0.25, 0.5), 'soft', h.r(0.08, 0.16), { hz: 120, db: 9, at: 1500, bump: 5, tone: 0.9 }); s.finish({ air: 4, wide: 0.16 }); s.vel([A.cut(f), h.r(35, 50, 0)]); s.press([A.cut(f), 60]); s.vox({ glide: 0.055 }); return s.p; },
 /* WAREHOUSE: industrial techno. A square and a detuned friend, beaten into a wall */
 warehouse: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.6); s.o('sqr', 0.5, 0.6); s.o('sqr', 0.5, 0.4, { fine: h.r(8, 14, 0), pw: 0.4 }); const f = s.flt('lp', h.R(350, 600), h.r(3, 6, 1), { pol: 1 }); s.tick(0.3);
   s.amp(0.001, h.r(0.22, 0.4), h.r(0.3, 0.5), 0.05); s.env(0.001, h.r(0.06, 0.14), 0.1, 0.05, 0, [A.cut(f), h.r(40, 62, 0)]); s.lfo({ wav: 5, rate: h.r(0.3, 0.7), ltr: 1 }, [A.cut(f), h.r(8, 16, 0)]);
   s.dirt('soft', h.r(0.25, 0.45), 'hard', h.r(0.03, 0.08), { at: h.R(700, 1200), bump: 6, tone: 0.9 }); s.finish({ air: 9, wide: 0.2 }); s.vel([A.cut(f), 30]); s.press([A.cut(f), 45]); return s.p; },
 /* GRAVEL: two pitches multiplied, then crushed by an amp. Halftime */
 gravel: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.6); const c = s.o('saw', 0.5, 0.8), r = s.o('sin', h.pick([1.5, 2.5, 3.5]), h.r(0.6, 0.9), { mode: 2, dst: c }); const f = s.flt('lp', h.R(900, 1800), h.r(1, 2, 1));
   s.amp(0.001, h.r(0.8, 1.3), 0.6, 0.08); s.lf(h.pick([3, 4]), h.pick([9, 7]), [A.cut(f), h.r(22, 40, 0)]); s.env(0.001, h.r(0.3, 0.7), 0.3, 0.08, 0, [A.lvl(r), 60]);
   s.dirt('asym', h.r(0.1, 0.2), 'soft', h.r(0.05, 0.1), { at: h.R(700, 1300) }); s.finish({ air: 7 }); s.vel([A.cut(f), 60]); s.press([A.lvl(r), 45]); return s.p; },
 /* CHOIR: a table of voices that is wide and expensive on its own, over a plain sub */
 choir: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.7); const v = s.wt('vox', h.pick(['brass', 'glass', 'gap']), 0.8); s.floor(115); const f = s.flt('fmnt', h.R(420, 700), h.r(0.8, 1.6, 1), { par: 1, lvl: h.r(1.4, 1.9), spr: h.r(0.3, 0.5) });
   s.amp(0.006, 1, 0.92, 0.12); s.lf(1, h.pick([4, 6]), [A.wt(v, 'posa'), h.r(50, 80, 0)], [A.cut(f), h.r(12, 24, 0)]); s.env(h.r(0.05, 0.15), 0.6, 0.4, 0.1, 0, [A.wt(v, 'mrph'), h.r(40, 70, 0)]);
   s.grit('asym', h.r(0.05, 0.12)); s.finish({ wide: h.r(0.3, 0.38) }); s.vel([A.cut(f), 18]); s.press([A.wt(v, 'mrph'), 50]); s.vox({ glide: 0.05 }); return s.p; },
 /* STATEMENT: the big modern reese, clean in the middle and as wide as a pad */
 statement: h => { const s = kit(h), A = s.A, d = h.r(8, 14, 0);
   s.o('sin', 0.5, 0.8); s.o('saw', 0.5, 0.45, { fine: -d, phm: 1 }); s.o('saw', 0.5, 0.45, { fine: d, phm: 1 }); s.o('saw', 1, 0.22, { fine: 5, phm: 1 }); const f = s.flt('lp', h.R(700, 1300), h.r(0.8, 1.4, 1)); s.tick(0.2);
   s.amp(0.003, 1, 0.92, 0.14); s.env(0.002, h.r(0.3, 0.7), h.r(0.2, 0.4), 0.15, 0, [A.cut(f), h.r(25, 42, 0)]); s.lfo({ wav: 0, rate: h.r(0.1, 0.22), ltr: 1 }, [A.cut(f), h.r(8, 16, 0)]);
   s.grit('asym', h.r(0.05, 0.1)); s.finish({ wide: h.r(0.32, 0.42), ms: 14, air: 8 }); s.vel([A.cut(f), 25]); s.press([A.cut(f), 40]); s.vox({ glide: 0.05 }); return s.p; },
 /* PIPE: the donk he kept twice, harder at the front and brighter behind */
 pipe: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 0.5, 1), m = s.fm(h.pick([1, 1.5, 2]), h.r(0.5, 0.75), c), k = s.fm(h.pick([3, 5]), h.r(0.3, 0.45), c); s.o('tri', h.pick([1.5, 2]), h.r(0.25, 0.4)); s.tick(0.35, 7);
   s.amp(0.001, h.r(0.25, 0.45), h.r(0, 0.15), 0.06); s.env(0.001, h.r(0.1, 0.2), 0.1, 0.03, 0, [A.lvl(m), h.r(65, 80, 0)], [A.lvl(k), 100]); s.env(0.001, h.r(0.018, 0.035, 3), 0, 0.02, 0, [A.pitch, h.r(18, 30, 0)]);
   s.grit('asym', h.r(0.12, 0.24)); s.finish({ wide: 0.2, air: 9 }); s.vel([A.lvl(m), 40], [A.lvl(k), 40]); s.press([A.lvl(m), 40]); return s.p; },
 /* MACHINE II: table and twin peaks at two speeds, dirty between them */
 machine: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.6); const v = s.wt(h.pick(['fm', 'raw', 'dist', 'grit']), h.pick(['vox', 'snip', 'metal']), 0.95); s.floor(110);
   const f = s.flt('twin', h.R(450, 900), h.r(1.5, 3, 1), { par: 1, lvl: h.r(1.2, 1.6), spr: h.r(0.3, 0.6) });
   s.amp(0.001, 1, 0.95, 0.05); s.lf(h.pick([1, 3]), h.pick([9, 11, 12]), [A.wt(v, 'posa'), h.r(60, 90, 0)]); s.lf(0, h.pick([3, 5]), [A.cut(f), h.r(24, 42, 0)], [A.wt(v, 'mrph'), h.r(50, 80, 0)]);
   s.dirt('soft', h.r(0.14, 0.28), 'asym', h.r(0.1, 0.2), { at: h.R(900, 1500), bump: 5 }); s.finish({ air: 4 }); s.vel([A.cut(f), 16]); s.press([A.wt(v, 'mrph'), 50]); return s.p; },
 /* MIRROR: folded twice. The second fold turns the first one's edges into metal */
 mirror: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.85); s.o('tri', 1, h.r(0.08, 0.18)); s.amp(0.002, 1.2, h.r(0.65, 0.88), 0.07); s.eq('lsh', 120, -5);
   const i = s.sat('fold', h.r(0.2, 0.32), 1, 0.8, { p5: 0.45, p7: 0.42 }); s.sat('asym', h.r(0.1, 0.2), 1, 0.85, { p5: 0.45, p7: 0.42 }); s.eq('lsh', 120, 8);
   s.lf(h.pick([0, 1]), h.pick([4, 6, 7]), [A.fx(i, 'p5', 'in'), h.r(34, 55, 0)]); s.finish({ air: 5 }); s.vox({ glide: 0.05 }); s.vel([A.pitch, 1]); return s.p; },
 /* PREACHER: the yoi with a bigger mouth and a dirtier throat */
 preacher: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.8); const c = s.o('saw', 0.5, 0.55), m = s.fm(h.pick([1, 0.5]), h.r(0.3, 0.45), c); s.floor(110);
   const v = s.flt('vowl', h.R(320, 480), h.r(3, 5, 1), { par: 1, lvl: h.r(1.5, 2), spr: h.r(0.75, 0.95) });
   s.amp(0.002, 1, 0.92, 0.06); s.env(h.r(0.08, 0.2), h.r(0.2, 0.45), h.r(0.3, 0.5), 0.1, 0, [A.spr(v), -h.r(65, 90, 0)], [A.cut(v), h.r(10, 24, 0)]);
   s.dirt('asym', h.r(0.16, 0.3), 'soft', h.r(0.08, 0.16), { at: h.R(1200, 2000), bump: 5 }); s.finish({ air: 5 }); s.vel([A.lvl(m), 30]); s.press([A.lvl(m), 45]); s.vox({ glide: h.r(0.04, 0.08) }); return s.p; },
};
const R4 = LAB.riffs4, own = { scream: 'scream', colour: 'colour', glass: 'donk', grinder: 'reese', chainsaw: 'growl', ruin: 'foghorn', blown: 'deep', burn: 0, warehouse: 'roller', gravel: 'colour', choir: 'reese', statement: 'reese', pipe: 'donk', machine: 'machine', mirror: 'folder', preacher: 'yoi' };
LAB.riff5 = a => own[a] ? 'own4-' + own[a] : 'own-acid';
})();
