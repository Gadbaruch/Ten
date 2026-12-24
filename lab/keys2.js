/* KEYS, ROUND 2 (Gad: "add more variations, some i killed just cause of execusion but direction was good").
   ROUND 1: 11 of 18 kept, stars on felt and tongue: both STRUCK things, plain partials that each die at their own speed,
   and a bit of the hammer. Killed: every electric piano and the house organ. They were deep fm with 3 to 12dB more in
   800-5k than anything he kept: a buzz standing in for a tine.
   SO THE PIANOS ARE REDONE the way the instrument works. A tine is nearly a sine; its pickup bends it, so the 2nd harmonic
   grows with how hard you hit and dies faster than the note; the ping is a bar clamped at one end, 6.27 and 17.5 times
   the note, gone in a tenth of a second. The tone bar beside it is the same note, a cent or two off, and rings longest.
   Bars: free 1 2.76 5.4 8.9, tuned marimba 1 4 10, clamped (kalimba, music box, toy piano) 1 6.27 17.5, glass 1 2.32 4.25 6.6.
   High notes die sooner than low ones here: key goes to the length of the note (gently: at -45 a C6 was silent in 1.5s). */
(() => {
const lg = hz => Math.log10(hz / 20) / 3;
const kit = h => {
  const s = h.make('keys'), A = s.A; let n = 0; s.p.vox.mode = 0;
  /* ten slots, and the lab used to drop the eleventh without a word: the starred felt lost its velocity that way */
  const full = (rack, k) => { if (!s.p[rack].some(x => !x[k])) throw new Error('no free ' + rack + ' slot'); };
  const env = s.env, lfo = s.lfo, fx = s.fx, vel = s.vel, key = s.key, press = s.press, sat = s.sat;
  Object.assign(s, { env: (...a) => { full('mod', 'src'); env(...a); }, lfo: (...a) => { full('mod', 'src'); lfo(...a); }, vel: (...a) => { full('mod', 'src'); vel(...a); },
    key: (...a) => { full('mod', 'src'); key(...a); }, press: (...a) => { full('mod', 'src'); press(...a); }, fx: (...a) => { full('fx', 'typ'); return fx(...a); }, sat: (...a) => { full('fx', 'typ'); return sat(...a); } });
  return Object.assign(s, { PAN: ['voice', 0, 'pan', 'pan'], LEN: ['mod', 0, 'd', 'dec'],
    o: (wav, rat, amt, x = {}) => { if (n > 9) throw new Error('no free osc'); s.osc(n, wav, rat, amt, { phm: 0, ...x, dst: x.dst === undefined ? 0 : x.dst + 1 }); return n++; },
    fm: (rat, amt, dst, x = {}) => s.o('sin', rat, amt, { mode: 1, dst, ...x }),
    wt: (a, b, amt = 0.8, rat = 1) => s.o('wt', rat, amt, { wta: h.T(a), wtb: h.T(b), posa: 0.3, posb: 0.3, mrph: 0.2, fold: 0 }),
    amp: (a, d, su, r, crv = 0) => s.env(a, d, su, r, crv, [A.amp, 100]),
    fall: (d, ...i) => s.env(0.001, d, 0, Math.min(d, 0.3), 0, ...i.map(k => [A.lvl(k), 100])),
    eq: (typ, hz, db, q = 0.05) => s.fx('filt', { p1: lg(hz), p2: q, p3: h.K(typ), p4: 0.5 + db / 36, mix: 1 }),
    warm: (d = 0.04, tone = 0.9, c = 'asym') => s.sat(c, d, 1, tone, { p5: 0.12, p7: +(0.88 - 0.5 * Math.log(1 + 25 * d) / Math.log(4)).toFixed(3) }),
    chorus: (mix = 0.35, rate = 0.12, depth = 0.35) => s.fx('phase', { p1: rate, p2: depth, p3: 0.7, mix }),
    side: (mix = 0.28, ms = 12) => { const i = s.fx('dly', { p1: ms / 1300, p2: 0, p3: 2, p5: 0.62, mix }); s.lfo({ wav: 0, rate: h.r(0.25, 0.6), ltr: 1 }, [A.fx(i, 'p1', 'time'), 0.14]); return i; },
    pan: (rate, amt) => s.lfo({ wav: 0, rate, ltr: 1 }, [s.PAN, amt]),
    echo: (div, fb, mix, col = -0.5) => s.fx('dly', { p1: div, p2: fb, p3: 3, p5: col, mix }),
    room: (mix, size = 0.3, damp = 0.45, rv = 1) => s.fx('verb', { rv, p1: size, p2: damp, p3: 1, p5: 0.06, mix }) });
};
/* the tine and its pickup, the body of every electric piano here. bark: how far the pickup bends it. Uses 5 osc, 3 mod */
const tine = (s, h, { bark = 0.2, ping = 0.12, bar = 0.3, len = 3, thud = 0.35 } = {}) => { const A = s.A;
  const c = s.o('sin', 1, 0.6), m = s.fm(1, bark, c), t = s.o('sin', h.pick([6.27, 7.1]), ping), b = s.o('sin', 1, bar, { fine: h.r(1.5, 3, 1) }), n = s.o('brwn', 1, thud);
  s.amp(0.001, len, 0, h.r(0.18, 0.3), -20); s.fall(h.r(0.2, 0.35), t); s.env(0.001, len * 0.6, 0.15, 0.3, 0, [A.lvl(m), 85]); s.fall(0.05, n); return { c, m, t, b, n }; };
LAB.kit = kit;
LAB.keys2 = {
 /* STAGE: neo soul Rhodes. Round, close, almost no effects, the bell only when you ask */
 stage: h => { const s = kit(h), A = s.A, q = tine(s, h, { bark: h.r(0.1, 0.18), ping: h.r(0.05, 0.1), len: h.r(3, 4.2) });
   s.eq('hp', 50, 0); s.eq('peq', 300, -2.5); s.warm(0.03, 0.8); s.side(h.r(0.18, 0.28), 11); s.room(0.09, 0.2, 0.5, 3);
   s.vel([A.lvl(q.m), 40], [A.lvl(q.t), 28]); s.key([s.LEN, -31]); s.press([A.lvl(q.m), 35]); return s.p; },
 /* SUITCASE II: the same tine hit harder, swinging left and right */
 suitcase: h => { const s = kit(h), A = s.A, q = tine(s, h, { bark: h.r(0.18, 0.28), ping: h.r(0.08, 0.14), len: h.r(2.6, 3.6) });
   s.eq('hp', 50, 0); s.warm(h.r(0.06, 0.12), 0.75); s.pan(h.r(4, 5.4), h.r(48, 62, 0)); s.eq('hsh', 2600, 3); s.room(0.12, 0.25, 0.45);
   s.vel([A.lvl(q.m), 50], [A.lvl(q.t), 30]); s.key([s.LEN, -31]); s.press([A.lvl(q.m), 40]); return s.p; },
 /* WURLI II: a steel reed. More harmonics than a tine but even ones first, shorter, a slow growl in the low hand */
 wurli: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.65), m = s.fm(1, h.r(0.26, 0.4), c), d = s.o('sin', 2, h.r(0.12, 0.2)), e = s.o('sin', 3, 0.08), t = s.o('sin', 6.3, 0.07), n = s.o('pink', 1, 0.2); const f = s.flt('lp', h.R(1900, 3000), 0.7);
   s.amp(0.001, h.r(1.5, 2.2), 0, 0.12, -10); s.fall(h.r(0.7, 1.2), m, d); s.fall(0.35, e); s.fall(0.12, t); s.fall(0.03, n);
   s.eq('hp', 70, 0); s.warm(h.r(0.05, 0.1), 0.7); s.fx('trm', { p1: h.r(0.32, 0.36), p2: h.r(0.2, 0.32), mix: 1 }); s.side(0.2, 9); s.room(0.08, 0.16, 0.5, 3); s.vel([A.lvl(m), 55], [A.lvl(e), 30], [A.cut(f), 30]); s.key([s.LEN, -27]); return s.p; },
 /* FM PIANO, DRY: he killed the wet one and kept the dry one. Smaller ping, no room at all */
 digital: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.5, { fine: -3 }), m = s.fm(h.pick([14, 11, 7]), h.r(0.05, 0.11), c), d = s.o('sin', 1, 0.5, { fine: 3 }), n = s.fm(1, h.r(0.18, 0.3), d); const o = s.o('sin', 2, 0.1), k = s.o('sin', 4, 0.05);
   s.amp(0.001, h.r(2.4, 3.4), 0, 0.28); s.fall(h.r(0.35, 0.7), m, k); s.fall(h.r(1.4, 2.2), n, o);
   s.eq('hp', 45, 0); s.chorus(h.r(0.3, 0.42), h.r(0.08, 0.15), 0.38); s.eq('hsh', 3200, 3); s.vel([A.lvl(m), 40], [A.lvl(n), 45]); s.key([s.LEN, -27]); s.press([A.lvl(n), 40]); return s.p; },
 /* TAPE: dust again, but a soft piano on the tape and no honk in the middle */
 tape: h => { const s = kit(h), A = s.A, w = h.P(0.5);
   s.o('sin', 1, 0.6); s.o(w ? 'tri' : 'sin', 1, 0.3, { fine: 4 }); const b = s.o('sin', 2, h.r(0.15, 0.25)), c = s.o('sin', 3, 0.1), n = s.o('pink', 1, 0.25); s.o('dust', 1, h.r(0.06, 0.12)); const f = s.flt('lp', h.R(1700, 2600), 0.8);
   s.amp(h.r(0.003, 0.01, 3), h.r(2, 3), 0, 0.3, -15); s.fall(h.r(1.2, 2), b, c); s.fall(0.04, n); s.lfo({ wav: 0, rate: h.r(0.4, 0.7), ltr: 1 }, [A.pitch, h.r(0.14, 0.2)]);
   s.eq('hp', 90, 0); s.fx('tape', { p1: h.r(0.12, 0.2), p2: h.r(0.25, 0.45), mix: 1 }); s.eq('hsh', 1800, -3); s.side(0.32, 15); s.room(0.12, 0.25, 0.6, 3); s.vel([A.lvl(c), 30], [A.cut(f), 30]); return s.p; },
 /* PHASED II: the stage piano into a slow stone, the phaser is the colour, not the tone */
 phased: h => { const s = kit(h), A = s.A, q = tine(s, h, { bark: h.r(0.18, 0.26), ping: 0.09, len: 3.2 }); s.eq('hp', 60, 0); s.warm(0.05, 0.85); s.fx('pha', { p1: h.r(0.06, 0.12), p2: h.r(0.4, 0.6), p3: 0.6, mix: 0.5 }); s.eq('hsh', 2500, 4); s.side(0.18, 9); s.room(0.08, 0.2);
   s.vel([A.lvl(q.m), 48], [A.lvl(q.t), 30]); s.key([s.LEN, -31]); return s.p; },
 /* HOUSE II: the knock carries it now. Percussion on 3 and 6, tight, dry, wide */
 house: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.6), g = s.o('tri', 0.5, 0.5), a = s.o('sin', 2, h.r(0.25, 0.4)), p = s.o('sin', 3, h.r(0.35, 0.55)), q = s.o('sin', 6, h.r(0.2, 0.35)), k = s.o('sin', 13, 0.25), m = s.fm(2, h.r(0.15, 0.3), c);
   s.amp(0.001, h.r(0.3, 0.55), h.r(0.3, 0.5), 0.06); s.fall(h.r(0.35, 0.6), p); s.fall(h.r(0.12, 0.25), q, m); s.fall(0.02, k);
   s.warm(h.r(0.06, 0.12), 0.88); s.eq('hsh', 2500, 3); s.side(0.32, 12); s.room(0.08, 0.2, 0.4, 3); s.vel([A.lvl(p), 35], [A.lvl(q), 35]); s.press([A.lvl(a), 35]); return s.p; },
 /* UPRIGHT: felt with the cloth lifted. Three strings a hair apart, wood, a little string noise */
 upright: h => { const s = kit(h), A = s.A;
   s.o('sin', 1, 0.6, { fine: -1.5 }); s.o('sin', 1, 0.4, { fine: 1.8 }); const b = s.o('sin', 2.003, h.r(0.3, 0.42)), c = s.o('sin', 3.008, h.r(0.2, 0.3)), d = s.o('sin', 4.02, 0.16), e = s.o('sin', 5.04, 0.1), g = s.o('sin', 7.1, 0.07), n = s.o('brwn', 1, h.r(0.4, 0.7)), k = s.o('pink', 1, h.r(0.3, 0.5)); const f = s.flt('lp', h.R(4000, 7000), 0.7);
   s.amp(0.001, h.r(2.4, 3.4), 0, 0.16, -25); s.fall(2.2, b, c); s.fall(1, d, e); s.fall(0.4, g); s.fall(0.05, n, k);
   s.eq('peq', 420, 2.5, 0.02); s.eq('hsh', 2500, 5); s.side(0.26, 13); s.room(h.r(0.12, 0.2), 0.25, 0.5, 3); s.vel([A.cut(f), 45], [A.lvl(c), 28], [A.lvl(e), 25]); s.key([s.LEN, -37]); return s.p; },
 /* PREPARED: a bolt between two strings. One partial that does not belong, and it buzzes */
 prepared: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.7); s.o('sin', 1, 0.3, { fine: 3 }); const b = s.o('sin', 2.01, 0.25), w = s.o('sin', h.pick([2.76, 3.4, 4.6]), h.r(0.2, 0.32)), r = s.o('sin', h.pick([5.4, 7.3]), 0.16), z = s.fm(0.5, h.r(0.12, 0.22), w), n = s.o('brwn', 1, 0.6), k = s.o('pink', 1, 0.4);
   s.amp(0.001, h.r(1.4, 2.4), 0, 0.3, -10); s.fall(1.4, b); s.fall(h.r(0.5, 0.9), w, r); s.fall(0.3, z); s.fall(0.045, n, k);
   s.warm(0.04, 0.85); s.side(0.3, 14); s.room(0.16, 0.3, 0.45, 3); s.vel([A.lvl(w), 30], [A.lvl(r), 28]); s.key([s.LEN, -31]); return s.p; },
 /* TOY PIANO: steel rods and a plastic hammer, a bit out of tune with itself */
 toy: h => { const s = kit(h), A = s.A;
   s.o('sin', 1, 0.55); s.o('sin', 1.006, 0.25); const a = s.o('sin', 6.27, h.r(0.14, 0.24)), b = s.o('sin', 2.0, 0.2), k = s.o('sin', 13.5, 0.1), n = s.o('pink', 1, 0.5), w = s.o('brwn', 1, 0.6);
   s.amp(0.001, h.r(0.9, 1.5), 0, 0.5, 10); s.fall(h.r(0.5, 0.9), a); s.fall(0.6, b); s.fall(0.15, k); s.fall(0.03, n, w); s.eq('peq', 900, 3, 0.05); s.side(0.28, 10); s.room(0.14, 0.2, 0.35, 3); s.vel([A.lvl(a), 25], [A.lvl(n), 25]); s.key([s.LEN, -31]); return s.p; },
 /* MARIMBA: tuned wood over a tube. The tube blooms a moment after the stick */
 marimba: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.6), t = s.o('sin', 1, h.r(0.3, 0.5), { fine: 1 }), a = s.o('sin', h.pick([3.96, 4]), h.r(0.22, 0.34)), b = s.o('sin', h.pick([9.9, 10.7]), h.r(0.1, 0.18)), n = s.o('brwn', 1, h.r(0.6, 0.9)), k = s.o('pink', 1, 0.25);
   s.amp(0.001, h.r(0.8, 1.4), 0, 0.5, 15); s.env(0.025, 1.4, 0, 0.4, 0, [A.lvl(t), 100]); s.fall(h.r(0.22, 0.4), a); s.fall(0.08, b); s.fall(0.035, n, k);
   s.eq('hsh', 2500, 3); s.side(0.32, 13); s.room(h.r(0.14, 0.22), 0.35, 0.4); s.vel([A.lvl(a), 32], [A.lvl(b), 32]); s.key([s.LEN, -34]); return s.p; },
 /* VIBES: aluminium, a soft mallet, the motor turning the lids */
 vibes: h => { const s = kit(h), A = s.A;
   s.o('sin', 1, 0.7); s.o('sin', 1, 0.2, { fine: 2 }); const a = s.o('sin', 4, h.r(0.16, 0.26)), b = s.o('sin', 10.2, 0.08), n = s.o('brwn', 1, 0.5); s.amp(0.001, h.r(3, 4.5), 0, 0.7, -10); s.fall(h.r(1, 1.8), a); s.fall(0.2, b); s.fall(0.03, n);
   s.fx('trm', { p1: h.r(0.24, 0.32), p2: h.r(0.25, 0.4), mix: 1 }); s.eq('hsh', 2500, 3); s.side(0.32, 12); s.room(0.18, 0.4, 0.35); s.vel([A.lvl(a), 32], [A.lvl(b), 28]); s.key([s.LEN, -31]); return s.p; },
 /* THUMB: the star's cousins. Tongue, thumbnail, and the bottle caps nailed to the box */
 thumb: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.8), p = s.o('sin', h.pick([5.4, 6.27, 5.9]), h.r(0.2, 0.32)), q = s.o('sin', h.pick([2.76, 3.1]), h.r(0.06, 0.12)), r = s.o('sin', 14.3, 0.08), n = s.o('brwn', 1, 0.8), m = s.fm(3, 0.18, c), z = s.o('dust', 1, h.r(0.1, 0.3)), k = s.o('pink', 1, 0.25);
   s.amp(0.001, h.r(0.8, 1.5), 0, 0.5, h.r(0, 25, 0)); s.fall(h.r(0.2, 0.4), p); s.fall(0.4, q, z); s.fall(0.07, r, m); s.fall(0.03, n, k); s.eq('peq', h.R(260, 520), 4.5, 0.2);
   s.warm(0.04, 0.85); s.side(0.32, 11); s.room(h.r(0.1, 0.2), 0.3, 0.35); s.vel([A.lvl(p), 36], [A.lvl(m), 40]); s.key([s.LEN, -31]); return s.p; },
 /* HANDPAN: note, octave and twelfth hammered into one dent, all ringing as one */
 handpan: h => { const s = kit(h), A = s.A;
   s.o('sin', 1, 0.6); s.o('sin', 1.002, 0.2); const b = s.o('sin', 2.002, h.r(0.3, 0.42)), c = s.o('sin', 3.004, h.r(0.18, 0.28)), d = s.o('sin', 5.2, 0.08), n = s.o('brwn', 1, 0.7);
   s.amp(0.002, h.r(2, 3), 0, 0.9, 0); s.fall(1.8, b); s.fall(1.1, c); s.fall(0.2, d); s.fall(0.05, n); s.eq('hsh', 2200, 3); s.side(0.34, 14); s.room(0.24, 0.5, 0.35); s.vel([A.lvl(c), 30], [A.lvl(d), 30]); s.key([s.LEN, -31]); return s.p; },
 /* MUSIC BOX: little clamped teeth, up an octave, the comb rattling in the lid */
 musicbox: h => { const s = kit(h), A = s.A;
   s.o('sin', 2, 0.6); const f0 = s.o('sin', 1, 0.3), a = s.o('sin', 12.54, h.r(0.08, 0.15)), b = s.o('sin', 4.02, 0.12), n = s.o('pink', 1, 0.35), w = s.o('brwn', 1, 0.4); s.amp(0.001, h.r(1.2, 2), 0, 0.8, 5); s.fall(0.25, a); s.fall(0.8, b, f0); s.fall(0.025, n, w);
   s.lfo({ wav: 5, rate: 0.6, ltr: 1 }, [A.pitch, 0.1]); s.side(0.3, 10); s.room(0.2, 0.3, 0.3, 3); s.vel([A.lvl(a), 28], [A.lvl(n), 30]); return s.p; },
 /* BOWL: struck glass, the partials wide apart and beating slowly */
 bowl: h => { const s = kit(h), A = s.A;
   s.o('sin', 1, 0.6); s.o('sin', 1.0035, 0.35); const a = s.o('sin', 2.32, h.r(0.1, 0.18)), b = s.o('sin', 4.25, h.r(0.1, 0.18)), b2 = s.o('sin', 4.27, 0.08), c = s.o('sin', 6.63, 0.08), n = s.o('pink', 1, 0.2);
   s.amp(h.r(0.001, 0.02, 3), h.r(3, 5), 0, 1.2, -10); s.fall(1.2, a); s.fall(2, b, b2); s.fall(0.6, c); s.fall(0.02, n); s.side(0.36, 15); s.room(0.26, 0.6, 0.3); s.vel([A.lvl(b), 30], [A.lvl(c), 28]); s.key([s.LEN, -34]); return s.p; },
 /* HARP: a string let go near its middle. The rake he kept, without the machine */
 harp: h => { const s = kit(h), A = s.A;
   s.o('tri', 1, 0.6); s.o('saw', 1, h.r(0.12, 0.22), { fine: 3 }); const n = s.o('pink', 1, 0.5), b = s.o('sin', 2.002, 0.2); const f = s.flt('lp', h.R(900, 1500), 0.8); s.amp(0.001, h.r(1.6, 2.6), 0, 0.6, 10); s.env(0.001, h.r(0.3, 0.6), 0, 0.3, 0, [A.cut(f), h.r(50, 65, 0)]); s.fall(0.018, n); s.fall(0.9, b);
   s.eq('peq', 380, 3, 0.05); s.side(0.32, 13); s.room(0.18, 0.4, 0.4); s.vel([A.cut(f), 45], [A.lvl(n), 30]); s.key([A.cut(f), 60], [s.LEN, -34]); return s.p; },
 /* GLASS II: the comb he kept, its ring pulled off the harmonics, longer */
 glass: h => { const s = kit(h), A = s.A;
   s.o('sin', 1, 0.5); const n = s.o('pink', 1, h.r(0.8, 1)), t = s.o('sin', 2, 0.12); const f = s.flt('comb', 523.3, h.r(16, 24, 1), { par: 1, lvl: h.r(2, 2.6), spr: h.pick([0.5, 0.56, 0.6]) }); s.flt('lp', 1600, 0.7, { par: 1, lvl: 0.8 });
   s.amp(0.001, h.r(1.6, 2.6), 0, 0.6); s.fall(h.r(0.05, 0.12), n); s.fall(0.7, t); s.key([A.cut(f), 71]); s.lfo({ wav: 0, rate: 0.3, ltr: 1 }, [A.spr(f), 14]); s.side(0.36, 14); s.room(0.18, 0.45, 0.25); s.vel([A.lvl(n), 45]); return s.p; },
 /* RAKE II: slower, darker, opening instead of closing */
 rake: h => { const s = kit(h), A = s.A;
   s.o('saw', 1, 0.5, { fine: -5 }); s.o('saw', 1, 0.45, { fine: 5, phm: 1 }); s.o('sin', 1, 0.4); const f = s.flt('rake', 523.3, h.r(6, 11, 1), { par: 1, lvl: 1.2, spr: h.r(0.3, 0.5) }); s.flt('lp', 600, 0.7, { par: 1, lvl: 0.8, pol: 1 });
   s.amp(0.003, h.r(1.2, 2), h.r(0.1, 0.25), 0.4); s.env(h.r(0.1, 0.3), 0.8, 0, 0.3, 0, [A.spr(f), h.r(45, 60, 0)]); s.key([A.cut(f), 71]); s.side(0.38, 15); s.room(0.18, 0.45, 0.3); s.vel([A.cut(f), 25]); s.press([A.spr(f), 40]); return s.p; },
 /* BROKEN II: a kalimba on a scratched disc */
 broken: h => { const s = kit(h), A = s.A;
   const c = s.o('sin', 1, 0.7), p = s.o('sin', 5.4, 0.25), m = s.fm(h.pick([2.5, 3.5]), h.r(0.2, 0.35), c); s.o('sin', 1, 0.3, { fine: 7 }); const n = s.o('nse', 1, 0.25), w = s.o('brwn', 1, 0.6); s.amp(0.001, h.r(0.9, 1.5), 0.05, 0.4); s.fall(h.r(0.3, 0.6), m); s.fall(0.25, p); s.fall(0.03, n, w);
   s.lfo({ wav: 4, syn: 1, rdiv: h.pick([9, 12]), ltr: 1 }, [A.rat(p), h.r(22, 36, 0)], [A.rat(m), h.r(22, 36, 0)], [s.PAN, 60]); s.sat('crush', 0.22, 0.2, 0.1); s.side(0.28, 12); s.echo(0.27, 0.35, 0.14, -0.3); s.room(0.1, 0.4, 0.3); s.vel([A.lvl(m), 45]); return s.p; },
 /* CLAV II: mutes on, neck pickup. Darker, all knuckle */
 clav: h => { const s = kit(h), A = s.A;
   const a = s.o('sqr', 1, 0.6, { pw: h.r(0.22, 0.34) }), b = s.o('sqr', 1, 0.3, { pw: 0.12, fine: 3 }), k = s.o('pink', 1, 0.35), w = s.o('brwn', 1, 0.5); const f = s.flt('lp', h.R(700, 1100), h.r(2, 3.5, 1), { pol: 1 }); s.amp(0.001, h.r(0.3, 0.6), 0, 0.035); s.env(0.001, h.r(0.08, 0.16), 0, 0.05, 0, [A.cut(f), h.r(45, 60, 0)], [A.pw(a), 40]); s.fall(0.02, k, w);
   s.fx('comp', { p1: 0.5, p2: 0.2, p3: 0.35, p4: 0.35, mix: 0.4 }); s.warm(0.1, 0.85); s.side(0.2, 9); s.room(0.08, 0.15, 0.4, 3); s.vel([A.cut(f), 45]); s.key([A.cut(f), 58]); s.press([A.cut(f), 45]); return s.p; },
 /* COMBO: a transistor organ in a garage band, vibrato on, spring behind it */
 combo: h => { const s = kit(h), A = s.A;
   s.o('sqr', 1, 0.35); s.o('sqr', 2, h.r(0.15, 0.28)); s.o('sqr', 4, h.r(0.06, 0.14)); s.o('sin', 0.5, 0.25); const k = s.o('pink', 1, 0.12); const f = s.flt('lp', h.R(1800, 2800), 0.9); s.amp(0.002, 1, 1, 0.03); s.fall(0.015, k); s.lfo({ wav: 0, rate: h.r(5.8, 6.8), ltr: 1 }, [A.pitch, h.r(0.14, 0.2)]);
   s.eq('hp', 90, 0); s.warm(h.r(0.06, 0.12), 0.8); s.side(0.26, 11); s.room(0.18, 0.4, 0.4, 2); s.vel([A.cut(f), 28]); s.key([A.cut(f), 45]); s.press([A.cut(f), 40]); return s.p; },
 /* PIPES: a small chapel. Wood flutes, a breath at the front of each one */
 pipes: h => { const s = kit(h), A = s.A;
   s.o('tri', 1, 0.5); s.o('sin', 0.5, 0.3); s.o('sin', 2, h.r(0.18, 0.3), { fine: 2 }); s.o('sin', 4, h.r(0.05, 0.12), { fine: -3 }); const c = s.o('sin', 3, 0.18), n = s.o('pink', 1, 0.12); s.o('tri', 1, 0.25, { fine: 5 }); s.amp(h.r(0.02, 0.045, 3), 1, 0.95, 0.2); s.env(0.005, 0.12, 0, 0.1, 0, [A.lvl(c), 90], [A.lvl(n), 97]); s.lfo({ wav: 5, rate: 0.7, ltr: 1 }, [A.pitch, 0.08]);
   s.eq('hsh', 2500, 3); s.side(0.36, 15); s.room(0.28, 0.65, 0.35); s.vel([A.lvl(c), 25], [A.lvl(n), 25]); return s.p; },
 /* VOICES II: closer, one singer short of a choir, a consonant at the front */
 voices: h => { const s = kit(h), A = s.A;
   const v = s.wt('vox', h.pick(['epno', 'glass']), 0.65); s.o('sin', 1, 0.4); const w = s.wt('vox', 'glass', 0.4); s.p.osc[w].fine = -6; const n = s.o('pink', 1, 0.25); const f = s.flt('fmnt', h.R(560, 860), 1.2, { par: 1, lvl: 1.2, spr: h.r(0.35, 0.55) }); s.flt('lp', 1300, 0.7, { par: 1, lvl: 0.8 });
   s.amp(0.004, h.r(1, 1.6), h.r(0.15, 0.35), 0.35); s.fall(0.03, n); s.env(h.r(0.02, 0.06), h.r(0.25, 0.5), 0.2, 0.3, 0, [A.cut(f), h.r(28, 42, 0)], [A.wt(v, 'posa'), 50]); s.side(0.38, 14); s.eq('hsh', 3000, 4); s.room(0.16, 0.4, 0.35); s.vel([A.cut(f), 25]); s.press([A.wt(v, 'mrph'), 50]); return s.p; },
 /* POLY: Prophet instead of Juno. Two oscillators that drift, the filter does the talking */
 poly: h => { const s = kit(h), A = s.A;
   s.o('saw', 1, 0.45, { fine: -4, phm: 1 }); s.o('sqr', 1, 0.35, { fine: 4, phm: 1, pw: h.r(0.3, 0.45) }); s.o('sin', 0.5, 0.2); const k = s.o('pink', 1, 0.12); const f = s.flt('lp', h.R(380, 650), h.r(1.5, 3, 1), { pol: 1 }); s.amp(0.002, h.r(0.7, 1.4), h.r(0.15, 0.35), 0.3); s.env(0.002, h.r(0.25, 0.6), h.r(0, 0.12), 0.3, 10, [A.cut(f), h.r(58, 72, 0)]); s.fall(0.015, k);
   s.warm(0.05, 0.9); s.side(0.36, 14); s.eq('hsh', 3500, 3); s.room(0.16, 0.4, 0.4); s.vel([A.cut(f), 40]); s.key([A.cut(f), 55]); s.press([A.cut(f), 40]); s.vox({ slop: 0.02 }); return s.p; },
};
const O = k => LAB.lines['ownk-' + k], own = { stage: 'suitcase', suitcase: 'suitcase', wurli: 'suitcase', digital: 'suitcase', tape: 'dust', phased: 'suitcase', house: 'house', upright: 'felt', prepared: 'glass', toy: 'glass', marimba: 'glass', vibes: 'suitcase', thumb: 'glass', handpan: 'felt', musicbox: 'glass', bowl: 'felt', harp: 'glass', glass: 'glass', rake: 'suitcase', broken: 'glass', clav: 'clav', combo: 'house', pipes: 'felt', voices: 'suitcase', poly: 'house' };
for (const k in own) LAB.lines['ownk2-' + k] = O(own[k]);
/* the hidden question: is it the hammer? The same sound without its noises */
LAB.noHammer = d => { const e = JSON.parse(JSON.stringify(d)); e.osc.forEach(o => { if (['pink', 'brwn', 'nse'].includes(WAVES[o.wav])) o.amt = 0; }); return e; };
})();
