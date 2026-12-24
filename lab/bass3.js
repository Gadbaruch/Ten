/* ROUND 3, THE CLASSICS. Gad on round 2: "better but still sounding cheap/basic. too wet often,
   not enough variations, ruff overall. maybe read a serum 2 guide".
   What was wrong, measured:
     ROUGH  the drive dial is k=1+25*p1, so 0.35 hits the curve ten times over. 22 to 32% distortion
            on a loud note, over sub and voice together, then `clip` compressing inside each cycle.
            Here drive is 0.02 to 0.12 and there is no clip.
     WET    every recipe ended in the same width, echo, plate. In the 19 basses of Gad's own Vital
            library the median reverb mix is 1%, delay and chorus 0. Here most are dry.
     BASIC  one sine held 80 to 98% of the sound. Those 19 use two or three oscillators into a
            filter that travels far. Here the BODY is the oscillators, and the sub only helps.
     SAME   ten recipes, one skeleton. Here every recipe is a different instrument, from published
            guides (Attack, MusicRadar, Sound On Sound, Syntorial, Roland, NI), with its own riff.
   NO DETAIL  an envelope on an oscillator's level only takes AWAY: the level in the slot is the peak.
            Round 2 wrote its picks and clicks at 0.02, so they peaked at 0.02 and nobody ever heard one.
   Cutoff envelopes: amt 100 is four octaves. The decay is 95% done at d. */
(() => {
const kit = h => {
  const s = h.make('bass'), A = s.A; let n = 0;
  return Object.assign(s, {
    o: (wav, rat, amt, x = {}) => { s.osc(n, wav, rat, amt, { phm: 0, ...x, dst: x.dst === undefined ? 0 : x.dst + 1 }); return n++; },
    /* the shaper clamps at 1, so trim on the way in and give it back on the way out */
    drive: (curve, d, tone = 0.9, mix = 1) => s.sat(curve, d, mix, tone, { p5: 0.28, p7: 0.6 }),
    amp: (a, d, su, r, crv = 0) => s.env(a, d, su, r, crv, [A.amp, 100]),
    chorus: (mix, ms, drift = 0.14) => { const i = s.fx('dly', { p1: ms / 1300, p2: 0, p3: 2, p5: 0.6, mix }); s.lfo({ wav: 1, rate: h.r(0.4, 0.8), ltr: 0 }, [A.fx(i, 'p1', 'time'), drift]); },
    room: (mix, size = 0.2) => s.fx('verb', { rv: 1, p1: size, p2: 0.6, p3: 0.7, mix }) });
};
LAB.bass3 = {
 /* HOUSE ORGAN (M1 Organ 2): a triangle, a sine a twelfth over it, a knock */
 organ: h => { const s = kit(h), A = s.A;
   s.o('tri', 0.5, 1); s.o('sin', 1, h.r(0.25, 0.5)); s.o('sin', 1.5, h.r(0.4, 0.7)); const t = s.o('sin', h.pick([3, 4]), h.r(0.15, 0.3)), k = s.o('sin', 6, h.r(0.2, 0.35));
   s.amp(0.001, h.r(0.3, 0.5), h.r(0.15, 0.35), 0.045); s.env(0.001, h.r(0.02, 0.04, 3), 0, 0.02, 0, [A.lvl(k), 100]); s.env(0.001, h.r(0.12, 0.25), 0.3, 0.05, 0, [A.lvl(t), h.r(50, 80, 0)]);
   s.drive('tube', h.r(0.03, 0.07), 0.7); s.vel([A.lvl(t), 25], [A.lvl(k), 20]); s.press([A.lvl(t), 40]); return s.p; },
 /* BASSLINE WARP: a modulator three octaves up that swells after the note starts, filter with it */
 warp: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 0.5, 1), m = s.o('sin', h.pick([1, 2, 3, 4]), h.r(0.3, 0.6), { mode: 1, dst: c }), f = s.flt('lp', h.R(160, 260), h.r(2, 4, 1), { pol: 1 });
   const a = h.r(0.05, 0.12), d = h.r(0.16, 0.3); s.amp(0.003, 0.6, h.r(0.7, 0.9), 0.05); s.env(a, d, h.r(0, 0.15), 0.08, 0, [A.lvl(m), h.r(88, 100, 0)], [A.cut(f), h.r(70, 95, 0)]);
   s.drive('tube', h.r(0.04, 0.09), 0.85); s.vel([A.cut(f), 25], [A.lvl(m), 25]); s.press([A.lvl(m), 50]); s.vox({ glide: h.r(0.03, 0.06), fmw: 1 }); return s.p; },
 /* GARAGE FM: sine bent by a sine, index gone in a fifth of a second, lazy slide */
 garage: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 0.5, 1), m = s.o('sin', h.pick([0.5, 1, 1]), h.r(0.4, 0.65), { mode: 1, dst: c }), v = s.o('sin', 1, h.r(0.2, 0.35)); const f = s.flt('lp', h.R(260, 420), 1, { pol: 1 });
   s.amp(0.002, h.r(0.5, 0.9), h.r(0.45, 0.7), 0.07); s.env(0.001, h.r(0.14, 0.3), 0, 0.08, 0, [A.lvl(m), h.r(75, 95, 0)], [A.cut(f), h.r(55, 80, 0)]);
   s.drive('tube', h.r(0.04, 0.08), 0.8); s.vel([A.lvl(m), 45], [A.cut(f), 25]); s.press([A.lvl(m), 45]); s.vox({ glide: h.r(0.05, 0.09), fmw: 1 }); return s.p; },
 /* SOLID FM (the 90s house and r&b one): same-pitch pairs, a hollow growl with a hard front */
 solid: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 0.5, 1), m = s.o('sin', 0.5, h.r(0.45, 0.65), { mode: 1, dst: c }), m2 = s.o('sin', h.pick([1, 0.5]), h.r(0.2, 0.4), { mode: 1, dst: m }), k = s.o('sin', h.pick([2, 3]), h.r(0.25, 0.4), { mode: 1, dst: c });
   s.amp(0.001, h.r(0.6, 1.1), h.r(0.35, 0.6), 0.06); s.env(0.001, h.r(0.25, 0.5), 0.1, 0.08, 20, [A.lvl(m), h.r(60, 80, 0)]); s.env(0.001, h.r(0.04, 0.08, 3), 0, 0.03, 0, [A.lvl(k), 100]);
   s.flt('lp', h.R(1600, 3200), 0.8); s.drive('soft', h.r(0.02, 0.05), 0.9); s.vel([A.lvl(m), 40], [A.lvl(k), 45], [A.lvl(m2), 20]); s.press([A.lvl(m), 50]); s.vox({ fmw: 1 }); return s.p; },
 /* SLAP FM: bright and struck, soft by the end. Gad kept this family twice */
 slap: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 0.5, 1), m = s.o('sin', h.pick([1, 1, 2]), h.r(0.45, 0.7), { mode: 1, dst: c }), t = s.o('sin', h.pick([2.5, 3.5, 4]), h.r(0.3, 0.5), { mode: 1, dst: c });
   s.amp(0.001, h.r(0.8, 1.6), 0, h.r(0.08, 0.14), h.r(0, 40, 0)); s.env(0.001, h.r(0.4, 0.9), 0, 0.1, h.r(0, 40, 0), [A.lvl(m), h.r(75, 92, 0)]); s.env(0.001, h.r(0.06, 0.16), 0, 0.05, 0, [A.lvl(t), 100]);
   s.fx('comp', { p1: 0.62, p2: 0.2, p3: 0.3, p4: 0.35, mix: 0.12 }); s.room(0.03, 0.15);
   s.vel([A.lvl(m), 45], [A.lvl(t), 55]); s.press([A.lvl(m), 45]); s.vox({ glide: 0.02, fmw: 1 }); return s.p; },
 /* ACID: one oscillator, no sub, resonance doing the talking, soft drive after */
 acid: h => { const s = kit(h), A = s.A, q = h.P(0.4);
   s.o(q ? 'sqr' : 'saw', 0.5, 0.8, { pw: 0.5 }); const f = s.flt('lp', h.R(150, 260), h.r(9, 15, 1), { pol: 1 });
   s.amp(0.002, 1.2, h.r(0.6, 0.85), 0.03); s.env(0.001, h.r(0.16, 0.34), h.r(0, 0.08), 0.08, h.r(0, 40, 0), [A.cut(f), h.r(58, 80, 0)]);
   s.drive(h.pick(['soft', 'tube']), h.r(0.06, 0.14), 0.88); s.vel([A.cut(f), h.r(40, 58, 0)]); s.key([A.cut(f), 25]); s.press([A.cut(f), 60]); s.vox({ glide: 0.055 }); return s.p; },
 /* MODEL D: a low saw, two squares an octave up pulling apart, a ladder nearly shut, 0.2s of decay */
 model: h => { const s = kit(h), A = s.A, d = h.r(6, 10, 0);
   s.o('saw', 0.5, 0.75); s.o('sqr', 1, h.r(0.3, 0.45), { fine: d }); s.o('sqr', h.pick([1, 0.5]), h.r(0.25, 0.4), { fine: -d }); const f = s.flt('lp', h.R(120, 190), h.r(2, 4, 1), { pol: 1 });
   s.amp(0.002, 1.2, h.r(0.75, 0.95), h.r(0.06, 0.1)); s.env(0.001, h.r(0.2, 0.42), h.r(0.08, 0.2), 0.1, h.r(0, 30, 0), [A.cut(f), h.r(68, 90, 0)]);
   s.drive('tube', h.r(0.03, 0.07), 0.9); s.vel([A.cut(f), 30]); s.key([A.cut(f), 25]); s.press([A.cut(f), 50]); s.vox({ glide: h.pick([0, 0.03]) }); return s.p; },
 /* JUNO: saw, breathing pulse, square under them, short filter, that chorus above 300Hz only */
 juno: h => { const s = kit(h), A = s.A;
   s.o('sqr', 0.5, h.r(0.55, 0.75)); s.o('saw', 1, h.r(0.4, 0.55)); const p = s.o('sqr', 1, h.r(0.3, 0.45), { pw: 0.35 }), f = s.flt('lp', h.R(200, 340), h.r(1.2, 2.4, 1), { pol: 1 });
   s.amp(0.002, 0.8, h.r(0.6, 0.85), 0.08); s.env(0.001, h.r(0.2, 0.4), h.r(0, 0.15), 0.1, 0, [A.cut(f), h.r(55, 75, 0)]); s.lfo({ wav: 1, rate: h.r(0.4, 1), ltr: 0 }, [A.pw(p), h.r(18, 30, 0)]);
   s.drive('soft', 0.02, 0.95); s.chorus(h.r(0.22, 0.32), h.r(8, 13)); s.vel([A.cut(f), 28]); s.press([A.cut(f), 45]); return s.p; },
 /* LOW-SLUNG 101: saw and a thin pulse, a looser 12dB filter, the hands do the talking */
 slung: h => { const s = kit(h), A = s.A;
   s.o('saw', 0.5, 0.7); const p = s.o('sqr', 0.5, h.r(0.45, 0.65), { pw: h.r(0.18, 0.28), fine: h.pick([-4, 4]) }), f = s.flt('lp', h.R(150, 260), h.r(4, 7, 1));
   s.amp(0.002, 1.5, 0.95, 0.09); s.env(0.002, h.r(0.3, 0.55), h.r(0.25, 0.4), 0.15, 0, [A.cut(f), h.r(45, 62, 0)]); s.lfo({ wav: 0, rate: h.r(0.2, 0.5), ltr: 0 }, [A.pw(p), h.r(10, 20, 0)]);
   s.drive('tube', h.r(0.05, 0.1), 0.85); s.vel([A.cut(f), h.r(45, 60, 0)]); s.press([A.cut(f), 50]); s.vox({ glide: h.r(0.04, 0.07) }); return s.p; },
 /* REESE: two saws beating, half shut, a notch wandering through them, a sine that holds still */
 reese: h => { const s = kit(h), A = s.A, d = h.r(11, 20, 0);
   s.o('sin', 0.5, h.r(0.5, 0.7)); s.o('saw', 0.5, 0.6, { fine: -d, phm: 1 }); s.o('saw', 0.5, 0.6, { fine: d, phm: 1 });
   const f = s.flt('lp', h.R(320, 620), h.r(1, 1.8, 1), { pol: 1 }), n = s.flt('ntc', h.R(420, 700), h.r(0.8, 1.5, 1));
   s.amp(0.006, 1, 0.95, h.r(0.1, 0.16)); s.lfo({ wav: 0, rate: h.r(0.1, 0.25), ltr: 0 }, [A.cut(n), h.r(18, 30, 0)], [A.cut(f), h.r(6, 14, 0)]);
   s.drive('tube', h.r(0.04, 0.08), 0.8); s.vel([A.cut(f), 25]); s.press([A.cut(f), 50]); s.vox({ glide: h.r(0.05, 0.09) }); return s.p; },
 /* DREAD (jungle): two squares phasing, and the filter opens backwards, into the note */
 dread: h => { const s = kit(h), A = s.A;
   s.o('sqr', 0.5, 0.7); s.o('sqr', 0.5, h.r(0.4, 0.6), { fine: h.r(9, 16, 0), phm: 1 }); const f = s.flt('lp', h.R(600, 1000), h.r(1.5, 3, 1), { pol: 1 });
   s.amp(0.003, 1.2, 0.9, 0.1); s.env(0.001, h.r(0.2, 0.45), 0, 0.1, h.r(-40, 0, 0), [A.cut(f), -h.r(45, 65, 0)]);
   s.drive('soft', h.r(0.04, 0.08), 0.8); s.vel([A.cut(f), 22]); s.press([A.cut(f), 40]); s.vox({ glide: h.r(0.05, 0.1) }); return s.p; },
 /* HOOVER, held low: pulse and saw, fast width, a scoop into the pitch */
 hoover: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.6); const p = s.o('sqr', 0.5, 0.5, { pw: 0.42 }); s.o('saw', 1, 0.42, { fine: 8 }); s.o('saw', 1, 0.36, { fine: -9, phm: 1 }); const f = s.flt('lp', h.R(420, 800), h.r(1.2, 2.2, 1), { pol: 1 });
   s.amp(0.006, 1, 0.9, 0.12); s.env(0.001, h.r(0.09, 0.18), 0, 0.05, 0, [A.pitch, -h.r(4, 8, 0)]); s.env(h.r(0.02, 0.06), 0.5, h.r(0.4, 0.6), 0.15, 0, [A.cut(f), h.r(25, 42, 0)]);
   s.lfo({ wav: 1, rate: h.r(2.2, 4.5), ltr: 0 }, [A.pw(p), h.r(30, 45, 0)]); s.drive('soft', 0.04, 0.85); s.chorus(h.r(0.18, 0.28), h.r(7, 12), 0.2); s.vel([A.cut(f), 25]); s.press([A.cut(f), 45]); s.vox({ glide: 0.05 }); return s.p; },
 /* FRENCH THUMP: the filter falls with the note itself, resonant, squeezed */
 thump: h => { const s = kit(h), A = s.A, d = h.r(0.32, 0.5);
   s.o('saw', 0.5, 0.7); s.o('sqr', 0.5, h.r(0.3, 0.5), { fine: 5 }); const f = s.flt('lp', h.R(75, 115), h.r(4, 7, 1));
   s.amp(0.001, d, 0, 0.07); s.env(0.001, d, 0, 0.07, h.r(0, 30, 0), [A.cut(f), h.r(85, 110, 0)]);
   s.drive('tube', h.r(0.04, 0.08), 0.85); s.fx('comp', { p1: 0.55, p2: 0.3, p3: 0.3, p4: 0.4, mix: 0.15 }); s.vel([A.cut(f), 20]); s.press([A.cut(f), 40]); return s.p; },
 /* ROLLING TECHNO: dark, round, a little push between the kicks */
 roll: h => { const s = kit(h), A = s.A;
   s.o('sqr', 0.5, 0.7); s.o('tri', 0.5, 0.5); const f = s.flt('lp', h.R(150, 260), h.r(2, 4.5, 1), { pol: 1 });
   s.amp(h.r(0.004, 0.012, 3), h.r(0.2, 0.4), h.r(0.3, 0.5), 0.06); s.env(h.r(0.02, 0.05), h.r(0.12, 0.25), 0.1, 0.08, 0, [A.cut(f), h.r(28, 45, 0)]); s.lfo({ wav: 5, rate: h.r(0.3, 0.8), ltr: 0 }, [A.cut(f), h.r(8, 16, 0)]);
   s.drive('soft', h.r(0.08, 0.16), 0.7); s.vel([A.cut(f), 35]); s.press([A.cut(f), 45]); return s.p; },
 /* 808: a long tuned sine, driven just enough to be heard on a phone */
 eight: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 1); s.amp(0.001, h.r(1.6, 2.8), 0, h.r(0.12, 0.22), h.r(-10, 40, 0)); s.env(0.001, h.r(0.03, 0.06, 3), 0, 0.03, 60, [A.pitch, h.r(26, 44, 0)]);
   s.drive(h.pick(['soft', 'tube']), h.r(0.08, 0.2), h.r(0.55, 0.75)); s.vel([A.pitch, 5]); s.press([A.pitch, 3]); s.vox({ glide: h.r(0.07, 0.13) }); return s.p; },
 /* NEURO GROWL: a table walked by a locked LFO through two moving peaks. The sub goes round it */
 growl: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, 0.55); const v = s.o('wt', 0.5, 0.95, { wta: h.T(h.pick(['fm', 'raw', 'brass', 'snip'])), wtb: h.T(h.pick(['vox', 'gap', 'dist'])), posa: 0.1, posb: 0.3, mrph: 0.25, fold: 0 });
   s.flt('lp', 110, 0.8, { pol: 1, par: 1, lvl: 1 }); const f = s.flt(h.pick(['twin', 'fmnt', 'twin']), h.R(320, 560), h.r(1, 2.2, 1), { par: 1, lvl: h.r(1.1, 1.5), spr: h.r(0.3, 0.5) });
   s.amp(0.003, 1, 0.95, 0.07); s.lfo({ wav: h.pick([0, 1]), syn: 1, rdiv: h.pick([5, 6, 7]), ltr: 1 }, [A.wt(v, 'posa'), h.r(40, 70, 0)], [A.cut(f), h.r(20, 36, 0)]); s.env(h.r(0.1, 0.4), 0.8, 0.5, 0.1, 0, [A.wt(v, 'mrph'), h.r(30, 60, 0)]);
   s.drive('soft', h.r(0.05, 0.1), 0.85); s.vel([A.cut(f), 18]); s.press([A.wt(v, 'mrph'), 60]); s.vox({ glide: 0.05 }); return s.p; },
 /* RUBBER: kept twice in round 2, now without the fur and the echo */
 rubber: h => { const s = kit(h), A = s.A;
   s.o('sin', 0.5, h.r(0.6, 0.8)); const v = s.o('sqr', 0.5, h.r(0.5, 0.7), { pw: h.r(0.2, 0.34) }), f = s.flt('lp', h.R(180, 320), h.r(2.5, 5, 1), { pol: 1 });
   s.amp(0.001, h.r(0.26, 0.46), h.r(0, 0.2), 0.07); s.env(0.001, h.r(0.1, 0.22), 0, 0.08, 20, [A.cut(f), h.r(65, 85, 0)]); s.lfo({ wav: 1, rate: h.r(0.3, 1), ltr: 0 }, [A.pw(v), h.r(14, 26, 0)]);
   s.drive('tube', h.r(0.03, 0.06), 0.9); s.chorus(h.r(0.1, 0.16), 9); s.vel([A.cut(f), 40]); s.press([A.cut(f), 45]); return s.p; },
 /* WORN TAPE: a long saw that drifts in pitch, warm, open, a bit of hiss in the note */
 worn: h => { const s = kit(h), A = s.A;
   s.o('saw', 0.5, 0.7, { fine: -3 }); s.o('saw', 0.5, 0.45, { fine: 4, phm: 1 }); s.o('sqr', 0.5, 0.35); s.o('pink', 1, 0.03); const f = s.flt('lp', h.R(500, 900), h.r(1.8, 3, 1), { pol: 1 });
   s.amp(0.004, 5, 0.7, h.r(0.18, 0.3)); s.env(0.002, h.r(0.7, 1.4), 0.3, 0.3, 0, [A.cut(f), h.r(22, 36, 0)]); s.lfo({ wav: 0, rate: h.r(0.75, 1.1), ltr: 0 }, [A.pitch, h.r(0.18, 0.3)]);
   s.drive('tube', h.r(0.03, 0.06), 0.62); s.vel([A.cut(f), 25]); s.key([A.cut(f), 25]); s.press([A.cut(f), 40]); s.vox({ glide: 0.03 }); return s.p; },
 /* TECH HOUSE: a square that says one short word on the offbeat */
 tech: h => { const s = kit(h), A = s.A;
   s.o('sqr', 0.5, 0.75); s.o('sin', 0.5, 0.45); const c = s.o('pink', 1, h.r(0.4, 0.7)), f = s.flt('lp', h.R(170, 300), h.r(3, 6, 1), { pol: 1 });
   s.amp(0.001, h.r(0.3, 0.5), h.r(0.3, 0.6), 0.04); s.env(0.001, h.r(0.07, 0.14), 0, 0.05, 0, [A.cut(f), h.r(72, 95, 0)]); s.env(0.001, 0.012, 0, 0.01, 0, [A.lvl(c), 100]);
   s.drive('soft', h.r(0.04, 0.09), 0.88); s.vel([A.cut(f), 38]); s.press([A.cut(f), 45]); return s.p; },
 /* SYNTHWAVE: two saws, long filter fall, full gate, straight eighths */
 wave: h => { const s = kit(h), A = s.A;
   s.o('saw', 0.5, 0.65, { fine: -5 }); s.o('saw', 0.5, 0.6, { fine: 6 }); s.o('sqr', 0.5, h.r(0.3, 0.45)); const f = s.flt('lp', h.R(170, 280), h.r(1, 2, 1), { pol: 1 });
   s.amp(0.001, 1, 0.9, 0.05); s.env(0.001, h.r(0.3, 0.6), 0, 0.08, 0, [A.cut(f), h.r(62, 82, 0)]);
   s.drive('tube', h.r(0.02, 0.05), 0.92); s.vel([A.cut(f), 28]); s.key([A.cut(f), 25]); s.press([A.cut(f), 45]); return s.p; },
};
/* its own riff, two bars: beat,length,midi,velocity. Notes that overlap slide */
const L = t => t.trim().split(/\s+/).map(x => x.split(',').map(Number)), eights = (a, b) => Array.from({ length: 16 }, (_, i) => [i / 2, 0.36, i < 8 ? a : b, i % 4 === 0 ? 1 : i % 2 ? 0.62 : 0.8]);
const RIFF = {
 organ: L('0,.2,45,1 .75,.2,45,.7 1.5,.2,57,.85 2.25,.2,45,.8 2.75,.2,55,.7 3.5,.2,52,.9 4,.2,45,1 4.75,.2,45,.7 5.5,.2,57,.85 6.25,.2,50,.8 6.75,.2,52,.7 7.5,.2,43,.9'),
 garage: L('0,.4,45,1 .75,.2,57,.7 1.25,.55,48,.85 1.75,.4,45,.8 2.75,.2,45,.6 3.25,.6,43,.9 4,.4,45,1 4.75,.2,57,.7 5.25,.55,52,.85 5.75,.6,50,.8 6.75,.2,43,.6 7.25,.6,40,.95'),
 slap: L('0,.4,45,1 .5,.15,45,.45 .75,.15,57,.95 1.5,.35,43,.8 2,.4,45,.95 2.75,.15,57,1 3.25,.2,55,.6 3.5,.4,52,.8 4,.4,41,1 4.75,.15,53,.95 5.5,.4,41,.7 6,.4,43,.95 6.75,.15,55,1 7.25,.2,50,.6 7.5,.4,47,.85'),
 acid: L('0,.2,45,1 .25,.15,45,.5 .5,.15,57,.9 .75,.35,45,.6 1,.2,48,.95 1.5,.15,45,.5 1.75,.35,45,.7 2,.2,57,1 2.5,.15,45,.5 2.75,.15,43,.6 3,.35,45,.95 3.25,.2,52,.7 3.75,.15,45,.5 4,.2,45,1 4.25,.15,45,.5 4.5,.15,57,.9 4.75,.35,45,.6 5,.2,51,.95 5.5,.15,45,.5 5.75,.35,45,.7 6,.2,57,1 6.5,.35,45,.6 6.75,.2,60,.95 7.25,.15,45,.5 7.5,.15,43,.8 7.75,.15,44,.7'),
 reese: L('0,1.55,45,.9 1.5,.55,43,.8 2,2,41,.9 4,1.55,45,.9 5.5,.55,48,.8 6,1.05,43,.95 7,1,40,.9'),
 dread: L('0,.7,45,1 .75,.2,45,.7 1.5,.55,48,.85 2,.95,43,.95 3.25,.3,45,.7 3.5,.45,40,.9 4,.7,45,1 5,.2,57,.7 5.5,.55,45,.85 6,1.05,41,.95 7,.95,43,.9'),
 thump: L('0,.4,45,1 .5,.3,45,.7 1.5,.3,45,.85 2,.4,48,1 2.75,.3,45,.7 3.5,.35,43,.9 4,.4,41,1 4.5,.3,41,.7 5.5,.3,41,.85 6,.4,43,1 6.75,.3,43,.7 7.5,.35,47,.9'),
 roll: Array.from({ length: 32 }, (_, i) => i % 4 ? [i / 4, 0.2, i === 15 || i === 30 ? 48 : 45, [0, 0.6, 0.95, 0.75][i % 4]] : 0).filter(Boolean),
 eight: L('0,1.4,45,1 1.5,.45,45,.8 2.5,1.1,41,.95 3.5,.5,48,.85 4,1.9,45,1 6,.55,43,.9 6.5,.55,52,.8 7,.95,40,1'),
 growl: L('0,.95,41,1 1.25,.7,41,.8 2,.45,53,.9 2.5,.9,44,.9 3.5,.5,43,.8 4,1.45,41,1 5.5,.5,48,.9 6,.95,46,.95 7,.95,40,1'),
 worn: L('0,1.4,45,.9 1.5,.45,52,.7 2,1.9,48,.8 4,1.4,41,.9 5.5,.45,48,.7 6,1.1,43,.85 7.1,.8,47,.75'),
 tech: L('.5,.22,45,1 1.25,.15,45,.6 1.5,.22,45,.95 2.5,.22,48,1 3.25,.15,45,.6 3.5,.22,43,.9 4.5,.22,45,1 5.25,.15,45,.6 5.5,.22,45,.95 6.5,.22,57,1 6.75,.15,45,.6 7.5,.22,43,.9'),
 wave: eights(45, 41) };
Object.assign(RIFF, { warp: RIFF.garage, solid: RIFF.slap, hoover: RIFF.reese, slung: RIFF.dread, juno: RIFF.organ, rubber: LAB.lines ? LAB.lines.bounce : null, model: null });
LAB.riffs = () => { for (const k in RIFF) LAB.lines['own-' + k] = RIFF[k] || LAB.lines[k === 'model' ? 'walk' : 'bounce']; };
LAB.riff3 = k => 'own-' + (RIFF[k] === undefined ? 'model' : k);
})();
