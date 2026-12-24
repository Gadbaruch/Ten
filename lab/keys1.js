/* KEYS, ROUND 1 (Gad: "Start keys"). 18 instruments, not 18 settings, from published guides:
     DX pianos   Practically FM (SOS 1988): body 1:1, tine at 11 to 14, velocity on the modulators most of all,
                 a wurli is a modulator at 2 with a second one at 0.5 that barks when hit; then a chorus
     organs      SOS Synth Secrets: sines on 0.5 1 1.5 2 3 4 6 8, one short percussion on the 3rd, a click, a Leslie
                 split near 800Hz with vibrato and tremolo a quarter turn apart
     house organ Attack's Diva one: three triangles at 16', 8' and 2'
     clav        MusicRadar: the envelope is on the WAVE more than the filter, no sustain, compressed
     lo-fi       Attack: one oscillator off pitch, slow wow, dark echo near 315ms, a bump at 1.5k
     struck      MusicRadar/CCRMA: a short burst into a tuned resonator
   FOUND BY MEASURING: five notes add up to 1.5 before the fx, so `warm` goes in 10dB down and comes back level: at full
     level it was a fuzz box on every chord. Amounts are SQUARED: tracking of one octave
     per octave is amt 71 (measured 11.9 semitones), centred on C4, and velocity 55 adds 0.3 to a partial of 0.1.
   What Gad's bass picks add: width and a tuned resonance from the start, little room, no plastic drive.
   Ratios here are against the KEY: 1 is the note you press. Chords add up before the fx, so drive stays gentle. */
(() => {
const lg = hz => Math.log10(hz / 20) / 3;
const kit = h => {
  const s = h.make('keys'), A = s.A; let n = 0; s.p.vox.mode = 0;
  return Object.assign(s, { PAN: ['voice', 0, 'pan', 'pan'],
    o: (wav, rat, amt, x = {}) => { s.osc(n, wav, rat, amt, { phm: 0, ...x, dst: x.dst === undefined ? 0 : x.dst + 1 }); return n++; },
    fm: (rat, amt, dst, x = {}) => s.o('sin', rat, amt, { mode: 1, dst, ...x }),
    wt: (a, b, amt = 0.8, rat = 1) => s.o('wt', rat, amt, { wta: h.T(a), wtb: h.T(b), posa: 0.3, posb: 0.3, mrph: 0.2, fold: 0 }),
    amp: (a, d, su, r, crv = 0) => s.env(a, d, su, r, crv, [A.amp, 100]),
    fall: (i, d, amt = 100, su = 0) => s.env(0.001, d, su, Math.min(d, 0.3), 0, [A.lvl(i), amt]),
    eq: (typ, hz, db, q = 0.05) => s.fx('filt', { p1: lg(hz), p2: q, p3: h.K(typ), p4: 0.5 + db / 36, mix: 1 }),
    warm: (d = 0.04, tone = 0.9, c = 'asym') => s.sat(c, d, 1, tone, { p5: 0.12, p7: +(0.5 + 0.38 - 0.5 * Math.log(1 + 25 * d) / Math.log(4)).toFixed(3) }),
    chorus: (mix = 0.4, rate = 0.12, depth = 0.35) => s.fx('phase', { p1: rate, p2: depth, p3: 0.7, mix }),
    side: (mix = 0.28, ms = 12) => { const i = s.fx('dly', { p1: ms / 1300, p2: 0, p3: 2, p5: 0.62, mix }); s.lfo({ wav: 0, rate: h.r(0.25, 0.6), ltr: 1 }, [A.fx(i, 'p1', 'time'), 0.14]); return i; },
    pan: (rate, amt) => s.lfo({ wav: 0, rate, ltr: 1 }, [s.PAN, amt]),
    echo: (div, fb, mix, col = -0.5) => s.fx('dly', { p1: div, p2: fb, p3: 3, p5: col, mix }),
    room: (mix, size = 0.3, damp = 0.45, rv = 1) => s.fx('verb', { rv, p1: size, p2: damp, p3: 1, p5: 0.06, mix }) });
};
LAB.keys1 = {
 /* SUITCASE: a Rhodes and its stereo tremolo. Round body, a tine that is gone in a blink */
 suitcase: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.6), m = s.fm(1, h.r(0.2, 0.32), c), t = s.o('sin', h.pick([7, 11, 14]), h.r(0.08, 0.15)), b = s.o('sin', 2, h.r(0.08, 0.16)); s.o('sin', 1, 0.2, { fine: 3 });
   s.amp(0.001, h.r(2.8, 4), 0, h.r(0.25, 0.4), -20); s.fall(m, h.r(0.7, 1.4), 75); s.fall(t, h.r(0.18, 0.35)); s.fall(b, 0.9, 80);
   s.eq('hp', 45, 0); s.pan(h.r(3.5, 5.2), h.r(35, 55, 0)); s.warm(0.05, 0.75); s.eq('hsh', 2500, 4); s.room(0.14, 0.28); s.vel([A.lvl(m), 50], [A.lvl(t), 33]); s.press([A.lvl(m), 40]); return s.p; },
 /* DIGITAL TINE: the 1983 piano. Two pairs a hair apart, 14 over 1, wide chorus */
 tine: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.6, { fine: -4 }), m = s.fm(14, h.r(0.1, 0.18), c), d = s.o('sin', 1, 0.6, { fine: 4 }), n = s.fm(1, h.r(0.22, 0.36), d); s.o('sin', 2, 0.1);
   s.amp(0.001, h.r(2.5, 3.6), 0, 0.35); s.fall(m, h.r(0.3, 0.6)); s.fall(n, h.r(1, 1.8), 80);
   s.eq('hp', 45, 0); s.chorus(h.r(0.34, 0.44), h.r(0.08, 0.16), 0.4); s.eq('hsh', 3000, 4); s.room(0.18, 0.4, 0.3); s.vel([A.lvl(m), 60], [A.lvl(n), 55]); s.press([A.lvl(n), 40]); return s.p; },
 /* WURLI: a reed. Hollow when you are gentle, barks when you are not */
 wurli: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.8), m = s.fm(2, h.r(0.35, 0.5), c), b = s.fm(4, h.r(0.12, 0.22), c), k = s.o('pink', 1, 0.1); const f = s.flt('lp', h.R(2400, 3800), 0.8);
   s.amp(0.001, h.r(1.4, 2.2), 0, 0.14); s.fall(m, h.r(0.5, 1), 60); s.fall(b, 0.16); s.fall(k, 0.025);
   s.warm(h.r(0.12, 0.22), 0.72); s.fx('trm', { p1: h.r(0.3, 0.36), p2: h.r(0.3, 0.45), mix: 1 }); s.eq('peq', 1300, 3, 0.02); s.side(0.24, 9); s.room(0.1, 0.18, 0.5, 3); s.vel([A.lvl(m), 75], [A.lvl(b), 60], [A.cut(f), 20]); s.press([A.lvl(m), 40]); return s.p; },
 /* CLAV: the string is let go, the envelope is on the wave, then a wah that listens */
 clav: h => { const s = kit(h), A = s.A;
   const a = s.o('sqr', 1, 0.6, { pw: h.r(0.1, 0.2) }), b = s.o('saw', 1, 0.35, { fine: -2 }), k = s.o('pink', 1, 0.2); const f = s.flt('bp', h.R(700, 1100), h.r(0.8, 1.6, 1), { par: 1, lvl: 1.4 }); s.flt('lp', h.R(1300, 2200), 0.8, { par: 1, lvl: 0.7 });
   s.amp(0.001, h.r(0.5, 0.9), 0, 0.04); s.env(0.001, h.r(0.14, 0.28), 0, 0.05, 0, [A.pw(a), h.r(30, 50, 0)], [A.cut(f), h.r(25, 45, 0)]); s.fall(k, 0.012);
   s.fx('comp', { p1: 0.5, p2: 0.2, p3: 0.35, p4: 0.35, mix: 0.4 }); s.warm(0.1, 0.9); s.fx('pha', { p1: h.r(0.08, 0.16), p2: 0.5, p3: 1, mix: 0.4 }); s.room(0.08, 0.15, 0.4, 3); s.vel([A.cut(f), 45]); s.key([A.cut(f), 55]); s.press([A.cut(f), 50]); return s.p; },
 /* TONEWHEEL: drawbars, one percussion hit, a click, a slow Leslie */
 tonewheel: h => { const s = kit(h), A = s.A, w = h.P(0.5);
   s.o('sin', 1, 0.55); s.o('sin', 0.5, 0.45); s.o('sin', 1.5, 0.3); s.o('sin', 2, h.r(0.12, 0.3)); if (w) { s.o('sin', 4, 0.12); s.o('sin', 8, 0.08); }
   const p = s.o('sin', 3, h.r(0.35, 0.5)), k = s.o('sin', 11, 0.12), n = s.o('pink', 1, 0.04);
   s.amp(0.002, 1, 1, 0.03); s.fall(p, h.r(0.2, 0.4)); s.fall(k, 0.012); s.fall(n, 0.03, 85, 0.1);
   s.warm(h.r(0.1, 0.2), 0.8); const r = h.r(0.8, 1.1); s.fx('phase', { p1: (r - 0.1) / 4, p2: 0.55, p3: 1, mix: 0.45 }); s.pan(r, 30); s.room(0.12, 0.2, 0.4, 3); s.vel([A.lvl(p), 50]); s.press([A.lvl(p), 60]); return s.p; },
 /* HOUSE ORGAN: three triangles and a knock, short, for stabs */
 house: h => { const s = kit(h), A = s.A;
   s.o('tri', 1, 0.6); s.o('tri', 0.5, 0.6); const t = s.o('tri', 4, h.r(0.25, 0.4)), q = s.o('sin', 3, h.r(0.2, 0.35)), k = s.fm(5, 0.4, 0);
   s.amp(0.001, h.r(0.35, 0.6), h.r(0.25, 0.4), 0.07); s.fall(t, h.r(0.25, 0.4), 70); s.fall(q, 0.12, 80); s.fall(k, 0.02);
   s.warm(0.07, 0.85); s.side(0.32, 13); s.room(0.18, 0.35, 0.35); s.vel([A.lvl(t), 45], [A.lvl(q), 45]); s.press([A.lvl(t), 40]); return s.p; },
 /* FELT: an upright with cloth on the hammers, close enough to hear the wood */
 felt: h => { const s = kit(h), A = s.A;
   s.o('sin', 1, 0.8, { fine: -1.5 }); s.o('sin', 1, 0.45, { fine: 2.5 }); const b = s.o('sin', 2.002, h.r(0.22, 0.32)), c = s.o('sin', 3.006, h.r(0.18, 0.26)), d = s.o('sin', 4.016, 0.15), e = s.o('sin', 5.03, 0.1), n = s.o('brwn', 1, h.r(0.35, 0.6)), k = s.o('sin', 6.05, 0.04);
   s.amp(h.r(0.003, 0.007, 3), h.r(2.4, 3.5), 0, 0.22, -25); s.fall(b, 2.4, 85); s.fall(c, 1.6); s.fall(d, 1.1); s.fall(e, 0.8); s.fall(n, 0.045); s.fall(k, 0.12); const g = s.o('pink', 1, h.r(0.4, 0.55)), q = s.o('sin', 7.1, 0.1); s.fall(g, 0.05, 97); s.fall(q, 0.5); const f = s.flt('lp', h.R(3200, 5000), 0.7);
   s.eq('peq', 420, 3, 0.02); s.eq('hsh', 2500, 8); s.side(0.3, 14); s.room(0.2, 0.25, 0.55, 3); s.vel([A.cut(f), 45], [A.lvl(c), 33], [A.lvl(e), 25]); s.key([A.cut(f), 55]); return s.p; },
 /* DUST: an electric piano on a tape somebody left in a car */
 dust: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.7), m = s.fm(1, h.r(0.28, 0.42), c); s.o('tri', 1, 0.35, { fine: 6 }); const t = s.o('sin', 4, 0.16), n = s.o('pink', 1, 0.015); const f = s.flt('lp', h.R(1500, 2400), 0.9);
   s.amp(0.004, h.r(1.6, 2.6), h.r(0, 0.15), 0.3); s.fall(m, 0.9, 65); s.fall(t, 0.2); s.lfo({ wav: 0, rate: h.r(0.5, 0.9), ltr: 1 }, [A.pitch, h.r(0.12, 0.2)]); s.lfo({ wav: 5, rate: 5, ltr: 1 }, [A.pitch, 0.08]);
   s.fx('tape', { p1: 0.12, p2: h.r(0.35, 0.6), mix: 1 }); s.eq('hp', 130, 0); s.eq('peq', 1450, 4, 0.03); s.side(0.35, 16); s.fx('dly', { p1: 0.227, p2: 0.35, p3: 2, p5: -0.6, mix: h.r(0.1, 0.16) }); s.vel([A.lvl(m), 60], [A.cut(f), 25]); s.press([A.pitch, 0.3]); return s.p; },
 /* GLASS KEYS: his starred bass comb, moved up where the hands are */
 glass: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.55), n = s.o('pink', 1, h.r(0.7, 1)), t = s.o('tri', 1, 0.2); const f = s.flt('comb', 523.3, h.r(12, 20, 1), { par: 1, lvl: h.r(1.8, 2.4), spr: h.r(0.49, 0.53) }); s.flt('lp', 1400, 0.7, { par: 1, lvl: 0.8 });
   s.amp(0.001, h.r(1.2, 2), 0, 0.4); s.fall(n, h.r(0.025, 0.06, 3), 97); s.fall(t, 0.5); s.key([A.cut(f), 71]);
   s.side(0.36, 13); s.room(0.2, 0.45, 0.25); s.vel([A.lvl(n), 55]); s.press([A.lvl(c), 20]); return s.p; },
 /* TONGUE: a kalimba. One tone, one wrong partial, a thumb on wood */
 tongue: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.9), p = s.o('sin', h.pick([5.4, 6.27]), h.r(0.18, 0.3)), q = s.o('sin', 2.76, h.r(0.06, 0.14)), n = s.o('brwn', 1, 0.7), m = s.fm(3, 0.2, c);
   s.amp(0.001, h.r(0.8, 1.4), 0, 0.5, 20); s.fall(p, h.r(0.1, 0.2)); s.fall(q, 0.3); s.fall(n, 0.02); s.fall(m, 0.05); s.fx('filt', { p1: lg(h.R(260, 420)), p2: 0.25, p3: h.K('peq'), p4: 0.62, mix: 1 });
   s.warm(0.04, 0.85); s.side(0.34, 11); s.echo(0.18, 0.3, 0.1); s.room(0.16, 0.35, 0.3); s.vel([A.lvl(p), 38], [A.lvl(m), 45]); return s.p; },
 /* VOICES: the choir table he starred, played like a piano */
 voices: h => { const s = kit(h), A = s.A;
   const v = s.wt('vox', h.pick(['glass', 'epno', 'gap']), 0.7); s.o('sin', 1, 0.35); const w = s.wt('vox', 'glass', 0.45, 1); s.p.osc[w].fine = 7; const f = s.flt('fmnt', h.R(480, 760), 1, { par: 1, lvl: 1.3, spr: h.r(0.3, 0.5) }); s.flt('lp', 1500, 0.7, { par: 1, lvl: 0.7 });
   s.amp(h.r(0.004, 0.012, 3), h.r(1.4, 2.2), h.r(0.25, 0.45), 0.4); s.env(0.001, h.r(0.2, 0.5), 0.2, 0.3, 0, [A.wt(v, 'posa'), h.r(45, 75, 0)], [A.wt(v, 'mrph'), 40]); s.lfo({ wav: 1, rate: h.r(0.15, 0.35), ltr: 1 }, [A.cut(f), h.r(8, 16, 0)]);
   s.side(0.38, 14); s.eq('hsh', 3000, 4); s.room(0.2, 0.45, 0.35); s.vel([A.wt(v, 'posa'), 25], [A.cut(f), 15]); s.press([A.wt(v, 'mrph'), 50]); return s.p; },
 /* SIXTY: a Juno with its lid down: saw, sub, a filter that closes, the chorus on II */
 sixty: h => { const s = kit(h), A = s.A;
   s.o('saw', 1, 0.55, { phm: 1 }); const q = s.o('sqr', 1, 0.35, { phm: 1, pw: 0.35 }); s.o('sqr', 0.5, h.r(0.15, 0.3), { phm: 1 }); const f = s.flt('lp', h.R(450, 800), h.r(1, 2.2, 1), { pol: 1 });
   s.amp(0.002, h.r(0.9, 1.6), h.r(0.2, 0.45), 0.25); s.env(0.001, h.r(0.3, 0.7), h.r(0, 0.15), 0.25, 0, [A.cut(f), h.r(45, 62, 0)]); s.lfo({ wav: 1, rate: 0.5, ltr: 0 }, [A.pw(q), 25]);
   s.chorus(0.5, 0.18, 0.42); s.eq('hsh', 3500, 3); s.room(0.12, 0.35, 0.4); s.vel([A.cut(f), 35]); s.key([A.cut(f), 58]); s.press([A.cut(f), 40]); return s.p; },
 /* CELESTE: metal bars in a wooden box, partials that are not quite whole */
 celeste: h => { const s = kit(h), A = s.A;
   s.o('sin', 1, 0.8); const o2 = s.o('sin', 2, 0.14), a = s.o('sin', 3.98, h.r(0.18, 0.3)), b = s.o('sin', h.pick([8.2, 9.1]), h.r(0.08, 0.14)), k = s.o('sin', 1.003, 0.35, { fine: 4 }), n = s.o('pink', 1, 0.14);
   s.amp(0.001, h.r(1.8, 2.8), 0, 0.8); s.fall(a, h.r(0.35, 0.7)); s.fall(b, 0.12); s.fall(n, 0.01); s.fall(o2, 1);
   s.side(0.3, 10); s.pan(0.6, 25); s.room(0.24, 0.5, 0.3); s.vel([A.lvl(a), 38], [A.lvl(b), 30]); return s.p; },
 /* PIANO HOUSE: the bright sampled grand of 1989, hammer and all */
 piano: h => { const s = kit(h), A = s.A;
   s.o('saw', 1, 0.42, { fine: -3 }); s.o('saw', 1, 0.42, { fine: 3, phm: 1 }); const e = s.o('sqr', 1, 0.2, { pw: 0.12 }), t = s.o('sin', 2.003, 0.3), n = s.o('pink', 1, 0.3), k = s.fm(7, 0.2, 0); const f = s.flt('lp', h.R(700, 1100), 0.7, { pol: 0 });
   s.amp(0.001, h.r(1.6, 2.4), 0, 0.13, -20); s.env(0.001, h.r(0.35, 0.7), 0.12, 0.13, 0, [A.cut(f), h.r(42, 58, 0)]); s.fall(n, 0.018); s.fall(k, 0.05); s.fall(e, 0.6); s.fall(t, 1.2, 70);
   s.eq('peq', 330, -4, 0.02); s.eq('hsh', 2800, 4); s.fx('comp', { p1: 0.55, p2: 0.2, p3: 0.3, p4: 0.35, mix: 0.35 }); s.side(0.22, 10); s.room(0.14, 0.3, 0.35, 3); s.vel([A.cut(f), 45], [A.lvl(n), 40]); s.key([A.cut(f), 58]); return s.p; },
 /* PHASED: a real electric piano table, how hard you play picks the slice, small stone after */
 phased: h => { const s = kit(h), A = s.A;
   const v = s.wt('epno', 'epno', 0.8); s.p.osc[v].posa = 0.12; s.o('sin', 1, 0.3, { fine: 4 }); const k = s.o('sin', 12, 0.08); const f = s.flt('lp', h.R(2600, 4500), 0.7);
   s.amp(0.001, h.r(2, 3), 0, 0.25); s.env(0.001, h.r(0.4, 0.9), 0, 0.2, 0, [A.wt(v, 'posa'), h.r(26, 38, 0)]); s.fall(k, 0.1);
   s.warm(0.06, 0.85); s.fx('pha', { p1: h.r(0.1, 0.22), p2: h.r(0.6, 0.9), p3: 0.7, mix: 0.42 }); s.side(0.2, 9); s.room(0.12, 0.3, 0.4); s.vel([A.wt(v, 'posa'), 26], [A.cut(f), 45]); s.press([A.wt(v, 'posa'), 40]); return s.p; },
 /* HARMONIUM: two reeds that disagree, a bellows, a wooden mouth */
 harmonium: h => { const s = kit(h), A = s.A;
   s.o('sqr', 1, 0.4, { pw: 0.24, fine: -5, phm: 1 }); s.o('sqr', 1, 0.4, { pw: 0.3, fine: 5, phm: 1 }); s.o('saw', 2, 0.14, { fine: 3, phm: 1 }); s.o('sin', 0.5, 0.25); s.o('pink', 1, 0.025); const f = s.flt('fmnt', h.R(520, 800), 0.9, { par: 1, lvl: 1, spr: 0.35 }); s.flt('lp', h.R(1100, 1700), 0.7, { par: 1, lvl: 0.7 });
   s.amp(h.r(0.03, 0.06), 0.4, 0.88, 0.14); s.lfo({ wav: 5, rate: 0.8, ltr: 1 }, [A.amp, 10], [A.pitch, 0.12]); s.env(0.12, 0.5, 0.6, 0.1, 0, [A.cut(f), 16]);
   s.warm(0.05, 0.85); s.side(0.32, 15); s.room(0.18, 0.35, 0.45, 3); s.vel([A.cut(f), 30]); s.press([A.cut(f), 35], [A.pitch, 0.4]); return s.p; },
 /* RAKE: a saw let go inside a fan of ringing filters. Modern, wide, half a harp */
 rake: h => { const s = kit(h), A = s.A;
   s.o('saw', 1, 0.5, { fine: -4 }); s.o('saw', 1, 0.45, { fine: 5, phm: 1 }); s.o('sin', 1, 0.35); const f = s.flt('rake', h.pick([523.3, 784.9]), h.r(5, 9, 1), { par: 1, lvl: h.r(1, 1.4), spr: h.r(0.4, 0.65) }); s.flt('lp', 700, 0.7, { par: 1, lvl: 0.8, pol: 1 });
   s.amp(0.001, h.r(0.7, 1.2), h.r(0, 0.12), 0.3); s.env(0.001, h.r(0.2, 0.5), 0, 0.3, 0, [A.cut(f), h.r(18, 32, 0)], [A.spr(f), h.r(10, 30, 0)]); s.key([A.cut(f), 71]);
   s.side(0.38, 14); s.echo(0.18, 0.32, 0.12, 0.2); s.room(0.14, 0.4, 0.3); s.vel([A.cut(f), 25]); s.press([A.spr(f), 40]); return s.p; },
 /* BROKEN: an fm piano whose tine lands on a different wrong partial every time */
 broken: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.75), m = s.fm(h.pick([3, 3.5]), h.r(0.3, 0.45), c), r = s.o('sin', h.pick([1.5, 2.5]), h.r(0.3, 0.5), { mode: 2, dst: c }); s.o('sin', 1, 0.4, { fine: 6 }); const n = s.o('nse', 1, 0.12);
   s.amp(0.001, h.r(0.9, 1.6), 0.08, 0.3); s.fall(m, h.r(0.2, 0.5), 85); s.fall(r, 0.25); s.fall(n, 0.015); s.lfo({ wav: 4, syn: 1, rdiv: 9, ltr: 1 }, [A.rat(m), h.r(6, 14, 0)], [s.PAN, 45]);
   s.sat('crush', 0.28, 0.25, 0.1); s.side(0.26, 12); s.echo(0.27, 0.4, 0.16, -0.3); s.room(0.12, 0.5, 0.3); s.vel([A.lvl(m), 55]); s.press([A.lvl(r), 50]); return s.p; },
};
/* what keys do: comp, hold, and pick out a tune. beat, length, velocity, notes */
const C = t => t.trim().split(/\s*\|\s*/).flatMap(x => { const [b, l, v, ...n] = x.split(/\s+/).map(Number); return n.map((m, i) => [+(b + i * 0.012).toFixed(3), l, m, +(v * (i === n.length - 1 ? 1 : 0.86)).toFixed(2)]); });
const SOUL = C('0 1.4 .85 53 60 64 67 72|1.75 .3 .5 60 64 67|2.5 1.2 .75 52 59 62 67 71|4 1.4 .9 50 57 60 64 69|5.75 .3 .5 57 60 64|6.5 .4 .7 55 62 65 69|7 .9 .95 55 59 65 69 74'),
 STAB = C('0 .25 .95 57 60 64 67|.75 .22 .7 57 60 64 67|1.5 .3 .9 57 60 64 69|2.5 .25 .8 55 59 62 67|3.25 .25 .9 55 59 62 67|4 .25 .95 53 57 60 64|4.75 .22 .7 53 57 60 64|5.5 .3 .9 53 57 60 67|6.5 .25 .8 55 59 62 65|7.25 .4 1 55 59 62 67'),
 FUNK = C('0 .2 1 45|.5 .12 .6 57|.75 .2 .95 60 64|1.25 .12 .5 57|1.5 .2 .9 55 62|2 .2 .9 45|2.5 .12 .6 57|2.75 .2 1 60 67|3.25 .12 .5 55|3.5 .3 .85 57 64|4 .2 1 45|4.5 .12 .6 57|4.75 .2 .95 60 64|5.25 .12 .5 57|5.5 .2 .9 62 69|6 .2 .9 43|6.5 .12 .6 55|6.75 .2 1 59 65|7.25 .12 .5 55|7.5 .3 .9 59 62'),
 PICK = C('0 .5 .9 57 72|.5 .5 .55 64|1 .5 .7 67|1.5 .5 .5 72|2 .5 .85 53 76|2.5 .5 .55 60|3 .5 .7 64|3.5 .5 .5 69|4 .5 .9 48 79|4.5 .5 .55 64|5 .5 .7 67|5.5 .5 .5 71|6 .5 .85 55 74|6.5 .5 .55 62|7 .5 .75 67|7.5 .5 .6 71'),
 SLOW = C('0 1.9 .7 48 55 64|1 .9 .45 71|2 1.9 .6 45 52 60|3 .9 .5 67|4 1.9 .7 41 57 60|5 .4 .45 64|5.5 1.3 .5 69|6 1.9 .6 43 50 59|7 .9 .4 65');
const own = { suitcase: SOUL, tine: SOUL, wurli: SOUL, clav: FUNK, tonewheel: SOUL, house: STAB, felt: SLOW, dust: SOUL, glass: PICK, tongue: PICK, voices: SOUL, sixty: STAB, celeste: PICK, piano: STAB, phased: SOUL, harmonium: SLOW, rake: PICK, broken: PICK };
for (const k in own) LAB.lines['ownk-' + k] = own[k];
LAB.lines.kheld = C('0 3.8 .8 48 55 60 64 71|4 1.9 .65 45 52 60 64 67|6 1.8 .9 41 53 57 60 64');
LAB.lines.ktune = [[0,.9,64,.9],[1,.4,67,.7],[1.5,.9,71,.85],[2.5,.4,69,.6],[3,.9,67,.8],[4,.9,60,.95],[5,.4,62,.6],[5.5,.4,64,.7],[6,.9,57,.85],[7,.4,59,.6],[7.5,.4,62,.75]];
/* soft and hard, an octave under, an octave over. Then a chord, for what the fx do to five notes at once */
LAB.lines.ktest = [[0,1,60,.35],[1.6,1,60,1],[3.2,1,48,.9],[4.8,1,72,.9]];
/* the hidden question: the same sound with its room taken out */
LAB.dry = d => { const e = JSON.parse(JSON.stringify(d)); e.fx.forEach(f => { if (XTYPES[f.typ] === 'verb') f.typ = 0; }); return e; };
})();
