/* ROUND 4, MODERN. Gad on round 3 (17 of 20 kept): "a big step up, still something sounds too cheap digital,
   maybe a distortion layer that is subtle but cheapen it, i love good distortion tho... something sounds plasticy.
   also more advanced techniques: neurofunk dnb, brostep, more experimental and new bass music."
   PLASTIC, measured: the `tube` curve is two different slopes that meet at zero, so it has a CORNER there. A corner
     buzzes at -54dB under the note however quiet the note gets, where a real tube cleans up as it fades. 10 of the 17
     keeps have it. Nothing here uses it: `asym` is the smooth lopsided curve, the same even harmonics, no corner.
   DRIVE ROUND THE SUB: lows down before the curve and back up after it, so the voice can be driven properly and the
     sub stays a sine. That is what the guides mean by splitting the bass before distorting it.
   MOVEMENT RESTARTS WITH THE NOTE: ltr 0 is retrig, 1 is free. Round 3's growl was free by mistake, so it said a
     different word on every note.
   Techniques from Vital banks Gad owns, as statistics only (Billain, Mr Bill, Halcyon, Databroth) and from
   BassGorilla, MusicRadar, Sound On Sound. No patch is copied. */
(() => {
const lg = hz => Math.log10(hz / 20) / 3;
const kit = h => {
  const s = h.make('bass'), A = s.A; let n = 0;
  return Object.assign(s, {
    o: (wav, rat, amt, x = {}) => { s.osc(n, wav, rat, amt, { phm: 0, ...x, dst: x.dst === undefined ? 0 : x.dst + 1 }); return n++; },
    fm: (rat, amt, dst) => s.o('sin', rat, amt, { mode: 1, dst }),
    wt: (a, b, amt = 0.9, x = {}) => s.o('wt', 0.5, amt, { wta: h.T(a), wtb: h.T(b), posa: 0.45, posb: 0.4, mrph: 0.2, fold: 0, ...x }),
    shelf: (hz, db, typ = 'lsh') => s.fx('filt', { p1: lg(hz), p2: 0.1, p3: h.K(typ), p4: 0.5 + db / 36, mix: 1 }),
    bell: (hz, db, q = 0.15) => s.fx('filt', { p1: lg(hz), p2: q, p3: h.K('peq'), p4: 0.5 + db / 36, mix: 1 }),
    /* back = what the curve's own gain added, given back, so more drive is more colour and not more level */
    grit: (curve, d, o = {}) => { const { hz = 140, db = 12, tone = 0.8, mix = 1 } = o, k = 1 + 25 * d; if (db) s.shelf(hz, -db);
      const i = s.sat(curve, d, mix, tone, { p5: 0.42, p7: +(0.5 - 0.3 * Math.log(k) / Math.log(4)).toFixed(3) }); if (db) s.shelf(hz, db); return i; },
    amp: (a, d, su, r, crv = 0) => s.env(a, d, su, r, crv, [A.amp, 100]),
    lf: (wav, rdiv, ...r) => s.lfo({ wav, syn: 1, rdiv, ltr: 0 }, ...r),
    drift: (hz, ...r) => s.lfo({ wav: 0, rate: hz, ltr: 1 }, ...r),
    /* the floor goes round the filter that talks, not through it */
    floor: (hz = 105, lvl = 1) => s.flt('lp', hz, 0.7, { pol: 1, par: 1, lvl }),
    glue: (mix = 0.12) => s.fx('comp', { p1: 0.6, p2: 0.2, p3: 0.3, p4: 0.3, mix }),
    side: (mix, ms = 11) => s.fx('dly', { p1: ms / 1300, p2: 0, p3: 2, p5: 0.62, mix }) });
};
LAB.bass4 = {
 /* GROWL (brostep): fm that deepens as a mouth opens, one shape, restarted by every note */
 growl: h => { const s = kit(h), A = s.A;
   const b = s.o('sin', 0.5, 0.85), c = s.o('sin', 0.5, 0.75), m = s.fm(h.pick([0.5, 1]), h.r(0.42, 0.58), c), m2 = s.fm(h.pick([1.5, 2, 3]), h.r(0.36, 0.52), c); s.floor();   // the normal engine: the phase one hardly answers a moving index
   const v = s.flt('vowl', h.R(330, 520), h.r(2, 4, 1), { par: 1, lvl: h.r(0.9, 1.3), spr: h.r(0.4, 0.55) });
   s.amp(0.002, 1, 0.95, 0.05); s.lf(h.pick([0, 1]), h.pick([6, 7, 9]), [A.spr(v), h.r(70, 95, 0)], [A.lvl(m2), h.r(60, 85, 0)], [A.cut(v), h.r(24, 40, 0)]);
   s.grit('soft', h.r(0.14, 0.3), { tone: 0.75 }); s.glue(); s.vel([A.lvl(m), 25]); s.press([A.lvl(m2), 50]); s.vox({ glide: 0.04 }); return s.p; },
 /* YOI: one word per note, closed to open, said by an envelope */
 yoi: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 0.5, 1), m = s.fm(1, h.r(0.55, 0.8), c); s.fm(h.pick([2, 4]), h.r(0.2, 0.35), m); s.floor();
   const v = s.flt('vowl', h.R(300, 420), h.r(3, 5, 1), { par: 1, lvl: h.r(1.3, 1.7), spr: 0.95 });
   s.amp(0.002, 1, 0.9, 0.06); s.env(h.r(0.09, 0.2), h.r(0.2, 0.4), h.r(0.3, 0.5), 0.1, 0, [A.spr(v), -h.r(70, 95, 0)], [A.cut(v), h.r(10, 24, 0)]);
   s.grit('asym', h.r(0.1, 0.22), { tone: 0.78 }); s.glue(); s.vel([A.lvl(m), 30]); s.press([A.lvl(m), 45]); s.vox({ glide: h.r(0.04, 0.08), fmw: 1 }); return s.p; },
 /* RIDDIM: hollow, metallic, cut into triplets */
 riddim: h => { const s = kit(h), A = s.A;
   const b = s.o('sin', 0.5, 0.5), c = s.o('sqr', 0.5, 0.7), m = s.fm(h.pick([4, 6, 8]), h.r(0.25, 0.45), c); const f = s.flt('lp', h.R(700, 1200), h.r(2, 4, 1), { pol: 1 });
   s.amp(0.001, 1, 0.95, 0.03); s.lf(3, h.pick([8, 11, 9]), [A.cut(f), h.r(45, 70, 0)], [A.lvl(m), h.r(50, 80, 0)]);
   s.grit('soft', h.r(0.08, 0.18), { tone: 0.72 }); s.vel([A.cut(f), 20]); s.press([A.lvl(m), 45]); return s.p; },
 /* NEURO REESE: saws, driven, and only THEN two notches crossing through what the drive made */
 reese: h => { const s = kit(h), A = s.A, d = h.r(7, 14, 0);
   s.o('sin', 0.5, 0.6); s.o('saw', 0.5, 0.55, { fine: -d }); s.o('saw', 0.5, 0.55, { fine: d }); s.o('sqr', 1, 0.2, { fine: 3 }); const f = s.flt('lp', h.R(500, 900), h.r(1, 2, 1), { pol: 1 });
   s.amp(0.004, 1, 0.95, 0.08); s.grit('asym', h.r(0.14, 0.26), { tone: 0.66 });
   const a = s.fx('filt', { p1: lg(420), p2: 0.35, p3: h.K('ntc'), mix: 1 }), b = s.fx('filt', { p1: lg(1200), p2: 0.35, p3: h.K('ntc'), mix: 1 });
   s.lfo({ wav: 0, syn: 1, rdiv: h.pick([2, 4]), ltr: 1 }, [A.fx(a, 'p1', 'freq'), h.r(16, 28, 0)], [A.fx(b, 'p1', 'freq'), -h.r(16, 28, 0)]); s.lf(1, h.pick([4, 6]), [A.cut(f), h.r(14, 26, 0)]);
   s.vel([A.cut(f), 20]); s.press([A.cut(f), 45]); s.vox({ glide: 0.05 }); return s.p; },
 /* NEURO MACHINE: a table walked fast, a twin peak walked slowly, so no two sixteenths match */
 machine: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.45); const v = s.wt(h.pick(['fm', 'raw', 'dist']), h.pick(['vox', 'snip', 'brass']), 0.95); s.floor(110);
   const f = s.flt('twin', h.R(380, 700), h.r(1.5, 3, 1), { par: 1, lvl: h.r(1.1, 1.5), spr: h.r(0.3, 0.6) });
   s.amp(0.002, 1, 0.95, 0.05); s.lf(h.pick([1, 3]), h.pick([9, 11, 12]), [A.wt(v, 'posa'), h.r(50, 85, 0)]); s.lf(0, h.pick([3, 5]), [A.cut(f), h.r(22, 40, 0)], [A.wt(v, 'mrph'), h.r(40, 70, 0)]);
   s.grit('soft', h.r(0.12, 0.24), { tone: 0.72 }); s.glue(); s.vel([A.cut(f), 16]); s.press([A.wt(v, 'mrph'), 50]); return s.p; },
 /* FOGHORN: enormous and nearly plain. The bend into the note and the weight of the drive are the sound */
 foghorn: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 0.5, 1), m = s.fm(0.5, h.r(0.35, 0.55), c); s.o('sqr', 0.5, h.r(0.15, 0.3)); const f = s.flt('lp', h.R(380, 640), h.r(1.5, 3, 1), { pol: 1 });
   s.amp(h.r(0.006, 0.02, 3), 1.2, 0.85, 0.1); s.env(0.001, h.r(0.08, 0.16), 0, 0.05, 0, [A.pitch, -h.r(4, 9, 0)]); s.env(h.r(0.06, 0.14), 0.6, 0.5, 0.1, 0, [A.lvl(m), h.r(50, 75, 0)], [A.cut(f), h.r(16, 30, 0)]);
   s.grit('asym', h.r(0.14, 0.28), { db: 9, tone: 0.6 }); s.vel([A.lvl(m), 25]); s.press([A.lvl(m), 45]); s.vox({ glide: h.r(0.06, 0.1) }); return s.p; },
 /* JUMP UP: a wobble whose wave changes with its filter */
 jump: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.4); const p = s.o('sqr', 0.5, 0.7, { pw: 0.3 }); s.o('saw', 0.5, 0.35, { fine: 6 }); const f = s.flt('lp', h.R(190, 300), h.r(4, 8, 1), { pol: 1 });
   s.amp(0.002, 1, 0.95, 0.04); s.lf(h.pick([0, 1, 3]), h.pick([9, 11, 7]), [A.cut(f), h.r(50, 75, 0)], [A.pw(p), h.r(20, 36, 0)]);
   s.grit('asym', h.r(0.08, 0.18), { tone: 0.72 }); s.vel([A.cut(f), 22]); s.press([A.cut(f), 45]); s.vox({ glide: 0.04 }); return s.p; },
 /* TEAR-OUT: hard sync dragged down through its own harmonics */
 tear: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.65); const y = s.o('saw', h.r(1.2, 1.8), 0.6, { mode: 3 }); const f = s.flt('lp', h.R(900, 1700), h.r(1, 2, 1));
   s.amp(0.001, 1, 0.85, 0.05); s.env(0.001, h.r(0.18, 0.4), h.r(0, 0.2), 0.08, h.r(0, 30, 0), [A.rat(y), h.r(45, 80, 0)], [A.cut(f), h.r(12, 26, 0)]);
   s.grit('soft', h.r(0.08, 0.18), { tone: 0.7 }); s.vel([A.rat(y), 20], [A.cut(f), 20]); s.press([A.rat(y), 30]); return s.p; },
 /* DONK: struck pipe. The chirp is a drop in pitch so fast it is heard as a material */
 donk: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 0.5, 1), m = s.fm(h.pick([1, 1.5, 2]), h.r(0.5, 0.75), c), k = s.fm(h.pick([3, 5]), h.r(0.25, 0.4), c);
   s.amp(0.001, h.r(0.22, 0.4), h.r(0, 0.15), 0.06); s.o('sin', h.pick([1.5, 2]), h.r(0.25, 0.4)); s.env(0.001, h.r(0.1, 0.2), 0.1, 0.03, 0, [A.lvl(m), h.r(65, 80, 0)], [A.lvl(k), 100]); s.env(0.001, h.r(0.018, 0.035, 3), 0, 0.02, 0, [A.pitch, h.r(18, 32, 0)]);
   s.grit('asym', h.r(0.05, 0.12), { tone: 0.8 }); s.fx('pha', { p1: 0, p2: 0, p3: 0, mix: 0.5 }); s.vel([A.lvl(m), 40], [A.lvl(k), 40]); s.press([A.lvl(m), 40]); s.vox({ fmw: 1 }); return s.p; },
 /* COLOUR: a comb tuned to the note, so the noise and saw through it ring as harmonics */
 colour: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.7); s.o('saw', 0.5, 0.4); s.o('saw', 1, 0.25, { fine: 5 }); const n = s.o('pink', 1, h.r(0.12, 0.25)); s.floor(120);
   const f = s.flt('comb', h.R(262, 392), h.r(5, 10, 1), { par: 1, lvl: h.r(1.1, 1.5), spr: h.r(0.4, 0.6) });
   s.amp(0.002, 1.2, 0.7, 0.12); s.env(0.001, h.r(0.12, 0.3), 0.25, 0.1, 0, [A.lvl(n), 70]); s.lf(1, h.pick([4, 6]), [A.spr(f), h.r(12, 26, 0)], [A.cut(f), h.r(6, 14, 0)]); s.key([A.cut(f), 25]);
   s.grit('soft', h.r(0.05, 0.12), { tone: 0.8 }); s.side(h.r(0.14, 0.22)); s.vel([A.lvl(n), 30]); s.press([A.cut(f), 30]); return s.p; },
 /* DEEP 140: nearly all floor. A shape in the dark, in triplets, and room around it */
 deep: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.9); const c = s.o('tri', 0.5, 0.5), m = s.fm(1, h.r(0.4, 0.6), c); const f = s.flt('lp', h.R(170, 260), h.r(2, 4, 1), { pol: 1 });
   s.amp(0.006, 1, 0.9, 0.09); s.lf(h.pick([0, 1]), h.pick([8, 11, 7]), [A.cut(f), h.r(34, 54, 0)], [A.lvl(m), h.r(40, 70, 0)]);
   s.grit('asym', h.r(0.08, 0.16), { db: 6, tone: 0.55 }); s.vel([A.cut(f), 25]); s.press([A.cut(f), 45]); s.vox({ glide: h.r(0.05, 0.09) }); return s.p; },
 /* RING: two pitches multiplied, ringing down into a clean note. Halftime */
 ring: h => { const s = kit(h), A = s.A;
   const c = s.o('saw', 0.5, 1), r = s.o('sin', h.pick([2.5, 3.5, 4.5]), h.r(0.75, 1), { mode: 2, dst: c }); s.o('sin', 0.5, 0.35);
   s.amp(0.001, h.r(0.7, 1.3), 0.3, 0.1); s.env(0.001, h.r(0.3, 0.7), 0.1, 0.08, h.r(0, 40, 0), [A.lvl(r), 90]); const f = s.flt('lp', h.R(1100, 2200), 1); s.env(0.001, 0.3, 0.2, 0.1, 0, [A.cut(f), 25]);
   s.grit('soft', h.r(0.06, 0.14), { tone: 0.75 }); s.side(h.r(0.1, 0.18), 14); s.vel([A.lvl(r), 45]); s.press([A.lvl(r), 45]); return s.p; },
 /* one modulator per fx dial: a second one on the same dial (velocity, press) wins and the LFO is never heard */
 /* FOLDER: a sine pushed through a mirror. The envelope is how far it folds */
 folder: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.8); s.o('tri', 1, h.r(0.08, 0.18));
   s.amp(0.002, 1.2, h.r(0.6, 0.85), 0.07); s.shelf(120, -4); const d = h.r(0.2, 0.32), i = s.sat('fold', d, 1, 0.66, { p5: 0.45, p7: 0.36 }); s.shelf(120, 6);
   s.lf(h.pick([0, 1]), h.pick([4, 6, 7]), [A.fx(i, 'p5', 'in'), h.r(34, 55, 0)]); const f = s.fx('filt', { p1: lg(h.R(1400, 2600)), p2: 0.2, p3: h.K('lp'), mix: 1 });
   s.press([A.fx(f, 'p1', 'freq'), 20]); s.vox({ glide: 0.05 }); return s.p; },
 /* STEPPER: a robot reading syllables off a grid. Sample and hold on the mouth */
 stepper: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.45); const v = s.wt(h.pick(['raw', 'fm', 'gap']), h.pick(['vox', 'dist']), 0.9); s.floor(110);
   const f = s.flt(h.pick(['vowl', 'fmnt']), h.R(380, 600), h.r(2, 4, 1), { par: 1, lvl: h.r(1.6, 2), spr: 0.45 });
   s.amp(0.002, 1, 0.95, 0.04); s.lf(4, h.pick([9, 12]), [A.spr(f), h.r(70, 95, 0)], [A.wt(v, 'posa'), h.r(80, 100, 0)], [A.cut(f), h.r(28, 45, 0)]);
   s.grit('soft', h.r(0.08, 0.18), { tone: 0.74 }); s.glue(); s.vel([A.cut(f), 16]); s.press([A.wt(v, 'mrph'), 50]); return s.p; },
 /* ROLLER: minimal drum and bass. A tight fm knock over the sub, everything else is the gap */
 roller: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.8); const c = s.o('sin', 1, 0.45), m = s.fm(h.pick([0.5, 1]), h.r(0.5, 0.75), c), q = s.fm(h.pick([2.5, 3]), h.r(0.15, 0.3), c);
   s.amp(0.001, h.r(0.4, 0.7), h.r(0.4, 0.65), 0.05); s.env(0.001, h.r(0.07, 0.16), h.r(0.05, 0.2), 0.05, 0, [A.lvl(m), h.r(70, 90, 0)], [A.lvl(q), 100]); s.drift(0.13, [A.lvl(m), 18]);
   s.grit('asym', h.r(0.12, 0.22), { tone: 0.66 }); s.vel([A.lvl(m), 40]); s.press([A.lvl(m), 45]); s.vox({ glide: 0.03, fmw: 1 }); return s.p; },
 /* SCREAM: fm feeding fm, the brightest thing here, over a sub that does not move */
 scream: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.7); const c = s.o('sin', 1, 0.5), m = s.fm(1, h.r(0.5, 0.7), c), m2 = s.fm(h.pick([2, 3]), h.r(0.35, 0.6), m); s.floor(110);
   const f = s.flt('bp', h.R(900, 1500), h.r(0.8, 1.4, 1), { par: 1, lvl: h.r(1.2, 1.6) });
   s.amp(0.002, 1, 0.9, 0.05); s.lf(3, h.pick([6, 7, 9]), [A.lvl(m2), h.r(60, 90, 0)], [A.cut(f), h.r(18, 32, 0)]); s.env(0.001, h.r(0.05, 0.1), 0, 0.04, 0, [A.pitch, h.r(5, 12, 0)]);
   s.grit('soft', h.r(0.1, 0.2), { tone: 0.72 }); s.glue(); s.side(0.12, 9); s.vel([A.lvl(m), 25]); s.press([A.lvl(m2), 40]); s.vox({ fmw: 1 }); return s.p; },
};
const L = t => t.trim().split(/\s+/).map(x => x.split(',').map(Number));
const drop = L('0,.9,41,1 1,.45,41,.85 1.5,.45,53,.95 2,.95,44,.95 3,.3,43,.8 3.5,.45,48,.9 4,1.4,41,1 5.5,.45,41,.85 6,.3,53,.9 6.5,.45,46,.95 7,.95,40,1'),
 roll = L('0,.35,41,1 .75,.2,41,.7 1.25,.2,53,.85 1.75,.6,41,.9 2.75,.2,44,.75 3.25,.6,43,.95 4,.35,41,1 4.75,.2,41,.7 5.25,.2,56,.85 5.75,.6,41,.9 6.75,.2,48,.75 7.25,.6,40,.95'),
 half = L('0,1.8,41,1 2.5,.4,53,.8 3,.9,44,.95 4,1.8,41,1 6,.4,48,.85 6.5,.4,46,.8 7,.95,40,1'),
 hop = L('.5,.25,45,1 .75,.2,45,.6 1.5,.25,57,.9 2.25,.2,45,.7 2.5,.25,48,1 3.5,.25,43,.9 4.5,.25,45,1 4.75,.2,45,.6 5.5,.25,57,.9 6.25,.2,52,.7 6.5,.25,50,1 7.25,.2,43,.7 7.5,.25,47,.9');
const RIFF = { growl: drop, yoi: drop, riddim: half, reese: half, machine: roll, foghorn: half, jump: roll, tear: drop, donk: hop, colour: half, deep: half, ring: hop, folder: half, stepper: drop, roller: roll, scream: drop };
for (const k in RIFF) LAB.riffs4 = Object.assign(LAB.riffs4 || {}, { ['own4-' + k]: RIFF[k] });
/* the same sound with the corner taken out of its drive: `asym` for `tube`, nothing else */
LAB.uncorner = d => { const e = JSON.parse(JSON.stringify(d)); e.fx.forEach(f => { if (XTYPES[f.typ] === 'sat' && DTYPES[Math.round(f.p3) + 1] === 'tube') f.p3 = DTYPES.indexOf('asym') - 1; }); return e; };
})();
