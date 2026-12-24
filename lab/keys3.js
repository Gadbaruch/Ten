/* KEYS, ROUND 3 (Gad: "lots of repetition, we need much more variation of textures").
   MEASURED ON ROUND 2: 216 of about 330 working oscillators were plain sines, 51 of 60 sounds had the same little pong
   delay and room, and two takes of one recipe sat 1 to 2.5 apart when two instruments sit about 10 apart. Same skeleton, new names.
   SO: one take each, and every one is a different way to MAKE sound: friction, breath, sync, ring, phase, grain, tables, folding,
   crushed samples, reeds, vowels, motion inside the note. Width and room are chosen per sound, never by habit.
   round.py's rule is not enough here: lab/texture.py throws out what is too near anything already judged. */
(() => {
const lg = hz => Math.log10(hz / 20) / 3, kit = LAB.kit;
const T = (s, i, a, b = a) => Object.assign(s.p.osc[i], { wta: WTNAMES.indexOf(a), wtb: WTNAMES.indexOf(b) });
const wt = (s, a, b, amt, rat = 1, x = {}) => { const i = s.o('wt', rat, amt, { posa: 0.3, posb: 0.3, mrph: 0, fold: 0, ...x }); T(s, i, a, b); return i; };
LAB.keys3 = {
 /* AIR: no oscillator at all. Breath blown through a bank tuned to the key */
 breath: h => { const s = kit(h), A = s.A; s.o('sin', 1, 0.05); const n = s.o('pink', 1, 1); const f = s.flt('comb', 523.3, h.r(26, 38, 0), { par: 1, lvl: 3, spr: 0.5 });
   s.amp(h.r(0.04, 0.09), 1.5, 0.75, 0.5); s.key([A.cut(f), 71]); s.lfo({ wav: 5, rate: 1.4, ltr: 1 }, [A.lvl(n), 35]); s.room(0.3, 0.6, 0.3); s.vel([A.lvl(n), 40]); s.press([A.lvl(n), 40]); return s.p; },
 /* FRICTION: a bow on metal. It catches, then sings */
 bowed: h => { const s = kit(h), A = s.A; s.o('saw', 1, 0.4); s.o('saw', 1, 0.3, { fine: 6, phm: 1 }); const n = s.o('pink', 1, 0.3), r = s.o('sin', 2.76, 0.12); const f = s.flt('bp', 700, 1.6, { par: 1, lvl: 1.3 }), g = s.flt('peq', 1900, 3);
   s.amp(h.r(0.12, 0.25), 1, 0.9, 0.35); s.env(0.03, 0.25, 0.12, 0.2, 0, [A.lvl(n), 100]); s.key([A.cut(f), 71]); s.lfo({ wav: 0, rate: h.r(4.6, 5.6), ltr: 0 }, [A.pitch, 0.22]); s.eq('hp', 130, 0); s.eq('lp', 5200, 0); s.room(0.22, 0.5, 0.4); s.vel([A.cut(f), 25]); s.press([A.lvl(n), 40]); return s.p; },
 /* SYNC: a hard edge torn open at the front of every note */
 sync: h => { const s = kit(h), A = s.A; s.o('saw', 1, 0.15); const a = s.o('saw', h.r(1.4, 1.8), 0.7, { mode: 3 }); s.o('sqr', 0.5, 0.2); const f = s.flt('lp', 2600, 0.9, { pol: 1 });
   s.amp(0.001, h.r(0.6, 1), 0.2, 0.12); s.env(0.001, h.r(0.18, 0.35), 0, 0.1, 0, [A.rat(a), h.r(55, 70, 0)]); s.eq('hp', 110, 0); s.warm(0.05, 0.85); s.echo(0.27, 0.3, 0.14); s.vel([A.cut(f), 40], [A.rat(a), 25]); return s.p; },
 /* RING: two notes multiplied. A clang with a floor under it */
 clang: h => { const s = kit(h), A = s.A; const c = s.o('tri', 1, 0.7), r = s.o('sin', h.pick([1.41, 2.4, 3.46]), h.r(0.75, 0.95), { mode: 2, dst: c }); s.o('sin', 0.5, 0.35); const n = s.o('nse', 1, 0.3);
   s.amp(0.001, h.r(1.1, 1.8), 0, 0.3); s.fall(h.r(0.5, 1), r); s.fall(0.02, n); s.sat('fold', 0.12, 0.4, 0.7, { p5: 0.2, p7: 0.55 }); s.room(0.18, 0.4, 0.4, 2); s.vel([A.lvl(r), 30]); return s.p; },
 /* PHASE: the casio trick, a resonance that is no filter, falling down the harmonics */
 casio: h => { const s = kit(h), A = s.A; const c = s.o('sin', 1, 0.7), m = s.o('saw', 1, h.r(0.35, 0.5), { mode: 4, dst: c }), k = s.o('sin', h.pick([5, 7]), 0.3, { mode: 4, dst: c });
   s.amp(0.002, 1.2, 0.35, 0.18); s.env(0.001, h.r(0.4, 0.8), 0.1, 0.2, 0, [A.lvl(m), 100]); s.env(0.001, 0.25, 0, 0.1, 0, [A.lvl(k), 100]); s.lfo({ wav: 0, rate: 0.5, ltr: 1 }, [A.rat(k), 14]); s.chorus(0.45, 0.2, 0.45); s.vel([A.lvl(m), 45]); return s.p; },
 /* GRAIN: one soft strike broken into dust and scattered */
 scatter: h => { const s = kit(h), A = s.A; s.o('sin', 1, 0.7); const b = s.o('tri', 2, 0.3), n = s.o('pink', 1, 0.5); s.amp(0.001, 0.9, 0, 0.5); s.fall(0.4, b); s.fall(0.03, n);
   s.fx('grain', { p1: h.r(0.18, 0.28), p2: h.r(0.55, 0.7), p3: 0.5, p4: h.r(0.5, 0.6), p5: 0.3, p6: 0.8, p7: 1, p8: 0.5, mix: 0.55 }); s.eq('hsh', 2500, 4); s.vel([A.lvl(b), 35]); return s.p; },
 /* SHIMMER: the octave above, fed back until it is a halo */
 halo: h => { const s = kit(h), A = s.A; const w = wt(s, 'glass', 'glass', 0.6, 1, { posa: 0.5, posb: 0.5 }); s.o('sin', 1, 0.4); s.amp(0.003, h.r(0.7, 1.2), 0, 0.8); s.env(0.001, 0.5, 0, 0.3, 0, [A.wt(w, 'posa'), 50]);
   s.fx('grain', { p1: 0.45, p2: 0.55, p3: 0.75, p4: 0.5, p5: 0.6, p6: 0.3, p7: 0.6, p8: 0.55, mix: 0.5 }); s.room(0.35, 0.75, 0.25); s.eq('hp', 140, 0); s.vel([A.wt(w, 'posa'), 35]); return s.p; },
 /* BACKWARDS: it breathes in, and stops */
 backwards: h => { const s = kit(h), A = s.A; s.o('sin', 1, 0.5); s.o('tri', 1, 0.35, { fine: 4 }); const b = s.o('saw', 2, 0.2); const f = s.flt('lp', 350, 1, { pol: 1 }); s.amp(h.r(0.32, 0.45), 0.08, 0.35, 0.03, -60); s.env(h.r(0.35, 0.45), 0.1, 0.4, 0.05, -50, [A.cut(f), 75]); s.fx('tape', { p1: 0.12, p2: 0.4, mix: 1 }); s.side(0.3, 16); s.room(0.12, 0.3, 0.5); s.vel([A.cut(f), 25]); return s.p; },
 /* REEDS: three brass tongues that refuse to agree */
 musette: h => { const s = kit(h), A = s.A; for (const [f, a] of [[-h.r(9, 14, 0), 0.35], [0, 0.45], [h.r(9, 14, 0), 0.35]]) s.o('sqr', 1, a, { fine: f, phm: 1, pw: 0.2 }); s.o('saw', 2, 0.14, { phm: 1 }); const n = s.o('pink', 1, 0.1); s.flt('peq', 1300, 2); const f = s.flt('lp', 3600, 0.7);
   s.amp(0.03, 1, 0.92, 0.07); s.fall(0.06, n); s.eq('hp', 170, 0); s.eq('peq', 800, 3); s.side(0.34, 12); s.room(0.1, 0.25, 0.4); s.vel([A.cut(f), 30]); s.press([A.amp, 25]); return s.p; },
 /* TAPE FLUTES: a machine with a strip of flute under every key, worn out */
 flutes: h => { const s = kit(h), A = s.A; s.o('tri', 1, 0.6); const b = s.o('sin', 2, 0.35), c = s.o('sin', 3, 0.12), n = s.o('pink', 1, 0.3); s.flt('bp', 1100, 0.6, { par: 1, lvl: 1 }); s.amp(h.r(0.05, 0.09), 2, 0.8, 0.12); s.env(0.02, 0.2, 0.35, 0.1, 0, [A.lvl(n), 90]);
   s.lfo({ wav: 5, rate: 3, ltr: 1 }, [A.pitch, 0.16]); s.lfo({ wav: 0, rate: 5.2, ltr: 0 }, [A.lvl(b), 40]); s.fx('tape', { p1: 0.15, p2: 0.4, mix: 1 }); s.fx('qual', { p3: 3, p1: 0.3, p2: 0.6, mix: 0.4 }); s.eq('hp', 120, 0); s.room(0.16, 0.4, 0.5); s.vel([A.lvl(c), 35]); return s.p; },
 /* STRING MACHINE: every saw, one cheap filter, three choruses */
 ensemble: h => { const s = kit(h), A = s.A; s.o('saw', 1, 0.4, { phm: 1 }); s.o('saw', 2, 0.3, { phm: 1, fine: 4 }); const f = s.flt('lp', 3000, 0.7); s.amp(h.r(0.06, 0.12), 1, 0.9, 0.45); s.eq('hp', 220, 0); s.chorus(0.5, 0.15, 0.6); s.chorus(0.5, 0.9, 0.18); s.fx('pha', { p1: 0.08, p2: 0.5, p3: 0.7, mix: 0.4 }); s.room(0.12, 0.35, 0.4); s.vel([A.cut(f), 20]); s.press([A.cut(f), 45]); return s.p; },
 /* BRASS: a section stab, the brightness swells after the note */
 brass: h => { const s = kit(h), A = s.A; const a = wt(s, 'brass', 'brass', 0.6, 1, { posa: 0.15, posb: 0.15, phm: 1 }), b = wt(s, 'brass', 'brass', 0.5, 1, { posa: 0.2, posb: 0.2, phm: 1, fine: 8 }); s.o('saw', 0.5, 0.2); const f = s.flt('lp', 600, 1.1, { pol: 1 });
   s.amp(0.02, 0.7, 0.55, 0.1); s.env(0.05, 0.35, 0.35, 0.1, 0, [A.cut(f), 80], [A.wt(a, 'posa'), 65]); s.env(0.001, 0.05, 0, 0.05, 0, [A.pitch, -10]); s.warm(0.08, 0.9); s.room(0.14, 0.3, 0.4); s.vel([A.cut(f), 45]); return s.p; },
 /* TALKING: a mouth on every key, saying ow and then ee */
 talk: h => { const s = kit(h), A = s.A; s.o('saw', 1, 0.5); s.o('sqr', 1, 0.3, { pw: 0.2, fine: 5 }); s.o('sin', 1, 0.25); const f = s.flt('vowl', h.R(420, 620), 5, { par: 1, lvl: 2.2, spr: 0.1 }); s.amp(0.006, 0.9, 0.4, 0.12); s.env(h.r(0.08, 0.16), 0.5, 0.3, 0.2, 0, [A.spr(f), h.r(70, 95, 0)]); s.eq('hp', 100, 0); s.warm(0.06, 0.8); s.chorus(0.35, 0.12, 0.35); s.vel([A.spr(f), 30]); s.press([A.spr(f), 60]); return s.p; },
 /* CHOPPED: a held chord cut into eighths by the machine */
 chopped: h => { const s = kit(h), A = s.A; const a = wt(s, 'organ', 'metal', 0.6, 1, { posa: 0.4, posb: 0.5, mrph: 0.3 }); s.o('sqr', 0.5, 0.2); const f = s.flt('lp', 420, 2.5, { pol: 1 }); s.amp(0.002, 1, 0.9, 0.06); s.lfo({ wav: 3, rate: 8, ltr: 0 }, [A.cut(f), h.r(70, 85, 0)]); s.lfo({ wav: 0, rate: 0.3, ltr: 1 }, [A.wt(a, 'mrph'), 50]); s.warm(0.08, 0.9); s.echo(0.27, 0.45, 0.25, -0.2); s.vel([A.cut(f), 30]); return s.p; },
 /* SEQUENCE: the wave changes every sixteenth, never the same chord twice */
 shuffle: h => { const s = kit(h), A = s.A; const a = wt(s, 'gap', 'chip', 0.7, 1, { posa: 0.4, posb: 0.4, mrph: 0.4 }); s.o('sin', 1, 0.35); s.amp(0.002, 1.4, 0.45, 0.2); s.lfo({ wav: 4, rate: 8, ltr: 0 }, [A.wt(a, 'posa'), 85], [A.wt(a, 'mrph'), 85], [s.PAN, 32]); s.eq('hsh', 5000, -3); s.room(0.15, 0.35, 0.3); s.vel([A.lvl(a), 25]); return s.p; },
 /* BURNT: a piano through a fuzz box, held down hard */
 burnt: h => { const s = kit(h), A = s.A; s.o('sin', 1, 0.6); const b = s.o('sin', 2.003, 0.35), c = s.o('sin', 3.01, 0.2), n = s.o('brwn', 1, 0.8); s.amp(0.001, 2.2, 0, 0.15, -20); s.fall(1.2, b, c); s.fall(0.04, n); s.sat('fuzz', h.r(0.3, 0.45), 0.75, 0.42, { p5: 0.06, p7: 0.42 }); s.eq('peq', 420, -4); s.eq('hsh', 3800, -5); s.side(0.22, 11); s.room(0.1, 0.2, 0.5); s.vel([A.lvl(b), 30]); return s.p; },
 /* PWM: a slow, thick, seasick pulse */
 seasick: h => { const s = kit(h), A = s.A; const a = s.o('sqr', 1, 0.45, { phm: 1, pw: 0.5 }), b = s.o('sqr', 1, 0.4, { phm: 1, pw: 0.35, fine: 7 }); s.o('sqr', 0.5, 0.18, { pw: 0.5 }); const f = s.flt('lp', 900, 1.2, { pol: 1 }); s.amp(0.015, 1, 0.85, 0.3); s.lfo({ wav: 1, rate: h.r(0.7, 1.3), ltr: 1 }, [A.pw(a), 65]); s.lfo({ wav: 1, rate: 0.5, ltr: 1 }, [A.pw(b), 60], [A.pitch, 0.18]); s.chorus(0.3, 0.1, 0.4); s.vel([A.cut(f), 35]); s.press([A.cut(f), 45]); return s.p; },
 /* BRONZE: two gongs tuned a few beats apart, struck together */
 bronze: h => { const s = kit(h), A = s.A; const c = s.o('sin', 0.993, 0.5); s.o('sin', 1.007, 0.45); const a = s.o('sin', 2.74, 0.25), a2 = s.o('sin', 2.8, 0.2), b = s.o('sin', 5.36, 0.2), m = s.fm(1.52, 0.35, c), n = s.o('nse', 1, 0.3); s.amp(0.001, h.r(2, 3), 0, 0.8); s.fall(1.4, a, a2); s.fall(0.7, b, m); s.fall(0.015, n); s.sat('hard', 0.1, 0.5, 0.9, { p5: 0.2, p7: 0.65 }); s.room(0.2, 0.6, 0.3); s.vel([A.lvl(m), 40]); return s.p; },
 /* HAMMERED WIRE: bright strings, struck, and struck again by the bounce */
 dulcimer: h => { const s = kit(h), A = s.A; s.o('saw', 1, 0.35, { fine: -4, phm: 1 }); s.o('saw', 1, 0.35, { fine: 5, phm: 1 }); s.o('saw', 2, 0.15, { fine: 2 }); const n = s.o('nse', 1, 0.4); const f = s.flt('lp', 900, 0.8); s.amp(0.001, 1.2, 0, 0.5, 20); s.env(0.001, 0.25, 0, 0.2, 0, [A.cut(f), 85]); s.fall(0.012, n); s.eq('hp', 180, 0); s.fx('dly', { p1: 0.055, p2: 0.35, p3: 1, p5: 0, mix: 0.35 }); s.room(0.2, 0.4, 0.3); s.vel([A.cut(f), 40], [A.lvl(n), 30]); s.key([A.cut(f), 50]); return s.p; },
 /* BENT STRING: a long pluck that sags, with the bridge buzzing under it */
 koto: h => { const s = kit(h), A = s.A; const c = s.o('tri', 1, 0.7), z = s.o('saw', 1, 0.3, { fine: 2 }), n = s.o('nse', 1, 0.35); const f = s.flt('bp', 2300, 2.5, { par: 1, lvl: 0.9 }); s.flt('lp', 1200, 0.8, { par: 1, lvl: 0.9 }); s.amp(0.001, 1.1, 0, 0.25, 15); s.env(0.001, 0.07, 0, 0.05, 0, [A.pitch, h.r(12, 18, 0)]); s.fall(0.6, z); s.fall(0.01, n); s.lfo({ wav: 0, rate: 5.5, ltr: 0 }, [A.pitch, 0.16]); s.room(0.12, 0.25, 0.35); s.vel([A.cut(f), 25], [A.lvl(z), 35]); return s.p; },
 /* PALM: strings stopped by the hand, all knuckle and no ring */
 palm: h => { const s = kit(h), A = s.A; s.o('saw', 1, 0.5); s.o('sin', 1, 0.5); const n = s.o('pink', 1, 0.7), w = s.o('brwn', 1, 0.8); const f = s.flt('lp', 420, 1.6, { pol: 1 }); s.amp(0.001, h.r(0.09, 0.15), 0, 0.05, 20); s.env(0.001, 0.05, 0, 0.04, 0, [A.cut(f), 60]); s.fall(0.015, n, w); s.warm(0.1, 0.8); s.fx('dly', { p1: 0.273, p2: 0.4, p3: 1, p5: -0.4, mix: 0.16 }); s.side(0.25, 13); s.vel([A.cut(f), 40]); s.key([A.cut(f), 60]); return s.p; },
 /* SAMPLER: a chord sampled at twelve bits, then pitched */
 sampler: h => { const s = kit(h), A = s.A; const a = wt(s, 'epno', 'epno', 0.7, 1, { posa: 0.5, posb: 0.5 }); s.o('sin', 0.5, 0.25); const n = s.o('brwn', 1, 0.4); const f = s.flt('lp', 2600, 1.4, { pol: 1 }); s.amp(0.002, 1.4, 0.15, 0.06); s.env(0.001, 0.5, 0, 0.2, 0, [A.wt(a, 'posa'), 70]); s.fall(0.03, n); s.sat('crush', 0.35, 0.55, h.r(0.36, 0.46)); s.fx('qual', { p3: 1, p1: 0.4, p2: 0.65, mix: 0.6 }); s.eq('hsh', 5000, -4); s.side(0.24, 17); s.vel([A.wt(a, 'posa'), 35]); return s.p; },
 /* RAVE: the minor chord inside one key, choked */
 stab: h => { const s = kit(h), A = s.A; s.o('saw', 1, 0.4, { phm: 1 }); s.o('saw', 1.498, 0.3, { phm: 1 }); s.o('saw', 2, 0.25, { phm: 1, fine: 6 }); const f = s.flt('lp', 700, 3.5, { pol: 1 }); s.amp(0.001, 0.28, 0, 0.08); s.env(0.001, 0.16, 0, 0.1, 0, [A.cut(f), 80]); s.eq('hp', 160, 0); s.sat('hard', 0.15, 0.6, 0.85, { p5: 0.2, p7: 0.6 }); s.echo(0.273, 0.45, 0.14, 0); s.room(0.09, 0.4, 0.4); s.vel([A.cut(f), 40]); return s.p; },
 /* a flanged clav was here: 3.8 from the musette, thrown out by lab/texture.py */
 /* DROPLETS: every note jumps up into place, wet */
 droplets: h => { const s = kit(h), A = s.A; s.o('sin', 1, 0.9); const b = s.o('sin', 2, 0.12); s.amp(0.004, h.r(0.12, 0.2), 0, 0.1, 10); s.env(0.001, h.r(0.03, 0.05), 0, 0.03, 0, [A.pitch, -h.r(32, 45, 0)]); s.fall(0.06, b); s.fx('dly', { p1: 0.13, p2: 0.55, p3: 2, p5: 0.3, mix: 0.2 }); s.room(0.18, 0.5, 0.15); s.vel([A.lvl(b), 30]); return s.p; },
 /* RAIN: crackle falling on tuned wires. Nothing is played, it only rings */
 rain: h => { const s = kit(h), A = s.A; s.o('sin', 1, 0.12); const n = s.o('dust', 1, 1), k = s.o('pink', 1, 0.6); const f = s.flt('comb', 523.3, h.r(30, 45, 0), { par: 1, lvl: 4, spr: 0.55 }); s.amp(0.001, 2.5, 0.5, 0.7); s.fall(0.03, k); s.key([A.cut(f), 71]); s.fx('dly', { p1: 0.09, p2: 0.4, p3: 2, p5: 0.2, mix: 0.35 }); s.room(0.25, 0.6, 0.2); s.vel([A.lvl(k), 35]); return s.p; },
 /* FOLDED: west coast. A sine bent over itself, and a gate that closes like a door */
 folded: h => { const s = kit(h), A = s.A; const a = wt(s, 'basic', 'basic', 0.8, 1, { posa: 0, posb: 0, fold: h.r(0.45, 0.7) }), m = s.fm(1.5, 0.12, a); const f = s.flt('lp', 220, 0.9, { pol: 1 }); s.amp(0.002, h.r(0.35, 0.6), 0, 0.3, 35); s.env(0.002, 0.3, 0, 0.2, 35, [A.cut(f), 88], [A.wt(a, 'fold'), 60]); s.key([A.cut(f), 50]); s.room(0.2, 0.35, 0.4, 2); s.vel([A.cut(f), 40], [A.wt(a, 'fold'), 35]); return s.p; },
 /* CONSOLE: a game that came on a cartridge */
 console: h => { const s = kit(h), A = s.A; const a = s.o('sqr', 1, 0.5, { pw: 0.25 }), b = s.o('sqr', 2, 0.2, { pw: 0.125 }); s.o('tri', 0.5, 0.3); s.amp(0.001, 0.8, 0.25, 0.02); s.env(0.001, 0.04, 0, 0.02, 0, [A.lvl(b), 100]); s.lfo({ wav: 2, rate: 15, ltr: 0 }, [A.pw(a), 40]); s.sat('crush', 0.15, 0.7, 0.28); s.eq('hp', 90, 0); s.eq('lp', 6000, 0); s.fx('dly', { p1: 0.18, p2: 0.25, p3: 2, p5: 0, mix: 0.2 }); s.vel([A.lvl(b), 30]); return s.p; },
 /* HARPSICHORD: quills. Two sets of strings, no dynamics, and the jack falling back */
 quills: h => { const s = kit(h), A = s.A; s.o('sqr', 1, 0.4, { pw: 0.08 }); s.o('sqr', 2, 0.3, { pw: 0.1, fine: 2 }); s.o('saw', 1, 0.15, { fine: -2 }); const n = s.o('blue', 1, 0.3); s.amp(0.001, h.r(1.4, 2), 0, 0.06, 15); s.fall(0.008, n); s.eq('hp', 240, 0); s.eq('peq', 1700, 3); s.eq('hsh', 6500, -4); s.side(0.22, 8); s.room(0.16, 0.3, 0.35); return s.p; },
 /* UNDERWATER: the piano next door, through a wall and a pool */
 sunken: h => { const s = kit(h), A = s.A; s.o('sin', 1, 0.7); s.o('tri', 0.5, 0.3); const b = s.o('saw', 1, 0.3); const f = s.flt('lp', 330, 3, { pol: 1 }); s.amp(0.008, 2, 0.2, 0.5); s.lfo({ wav: 5, rate: 2.2, ltr: 1 }, [A.cut(f), 45], [A.pitch, 0.35]); s.fall(1, b); s.fx('wob', { p1: 0.03, p2: 0.3, p3: 1, p5: 0.5, mix: 0.5 }); s.room(0.35, 0.7, 0.8); s.vel([A.cut(f), 30]); return s.p; },
 /* PIPE BODY: a click in a metal tube, the tube fixed while the notes move */
 tube: h => { const s = kit(h), A = s.A; s.o('sin', 1, 0.6); const n = s.o('pink', 1, 0.8), c = s.o('saw', 1, 0.25); s.amp(0.001, 0.6, 0, 0.3); s.fall(0.02, n); s.fall(0.12, c); s.fx('res', { p1: h.r(0.04, 0.09), p2: 0.86, p3: 1, p5: 0, mix: 0.42 }); s.eq('lp', 6500, 0); s.room(0.12, 0.3, 0.3, 2); s.vel([A.lvl(n), 40]); return s.p; },
 /* NOISE CHOIR: grain table, wide, slowly turning over */
 static: h => { const s = kit(h), A = s.A; const a = wt(s, 'grain', 'vox', 0.6, 1, { posa: 0.35, posb: 0.5, mrph: 0.3, phm: 1 }), b = wt(s, 'raw', 'vox', 0.4, 0.5, { posa: 0.5, posb: 0.3, mrph: 0.5, phm: 1, fine: 7 }); const f = s.flt('lp', 2000, 0.8); s.amp(0.2, 1, 0.9, 0.7); s.lfo({ wav: 0, rate: 0.35, ltr: 1 }, [A.wt(a, 'posa'), 60], [A.wt(b, 'mrph'), 60]); s.lfo({ wav: 1, rate: 0.23, ltr: 1 }, [A.cut(f), 50], [s.PAN, 50]); s.fx('pha', { p1: 0.03, p2: 0.6, p3: 1, mix: 0.4 }); s.room(0.28, 0.7, 0.35); s.press([A.cut(f), 45]); return s.p; },
};
/* a part each that suits how long the sound lasts, and not the same one over and over */
const own = { breath: 'felt', bowed: 'felt', sync: 'clav', clang: 'glass', casio: 'house', scatter: 'glass', halo: 'glass', backwards: 'suitcase', musette: 'house', flutes: 'felt', ensemble: 'suitcase', brass: 'house', talk: 'clav', chopped: 'suitcase', shuffle: 'suitcase', burnt: 'suitcase', seasick: 'dust', bronze: 'glass', dulcimer: 'glass', koto: 'glass', palm: 'clav', sampler: 'dust', stab: 'house', droplets: 'glass', rain: 'felt', folded: 'glass', console: 'clav', quills: 'felt', sunken: 'dust', tube: 'glass', static: 'suitcase' };
for (const k in own) { if (!LAB.keys3[k] || !LAB.lines['ownk-' + own[k]]) throw new Error('no part for ' + k); LAB.lines['ownk3-' + k] = LAB.lines['ownk-' + own[k]]; }
for (const k in LAB.keys3) if (!own[k]) throw new Error('no part for ' + k);
})();
