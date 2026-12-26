/* DRUMS, ROUND 1: kicks, then snares and claps. Pitches are written in Hz as heard on a drum's home key (C3), where ratio 1 is 130.8.
   What makes a drum sound made and not typed in: the drop happens in two stages, a fast one that is the click and a slower one that is the thump;
   body, noise and click each fall at their own speed; drive before the filter, so the grit is part of the drum; and a hard hit is brighter, not only louder.
   One tap has to ring by itself, so every release is as long as its decay. */
(() => {
const { wt, pong, plate, air, mud, drive, snap } = LAB.leadkit, { dub, spring, box } = LAB.pluckkit, K0 = LAB.kit;
/* against the real one-shots in samples/ (808, 909, Linn): theirs are gone in about half the time a decay's number says here, their clicks are louder,
   and a snare is about as much wire as drum. `body` is how much of a drum's tone is left */
const kit = (h, cat, body = 1) => { const s = K0(h), o = s.o, A = s.A, vel = s.vel, kik = cat === 'kik', q = kik ? 0.6 : 0.65; s.p.cat = cat; Object.assign(s.p.vox, { mode: 1, glide: 0 });
  s.hz = (w, f, a, x) => o(w, f / 130.81, x && x.mode ? a : +(a * body).toFixed(3), x); s.n = (w, a) => o(w, 1, Math.min(1, kik ? a * 1.6 : a), { phm: 1 });
  s.vel = (...to) => vel(...to.map(([a, m]) => [a, Math.min(100, m * 1.5)]));
  s.hit = (d, crv = 20, a = 0.0004) => { if (d < 1) d = +(d * q).toFixed(3); s.amp(a, d, 0, d, crv); };
  /* semitones down, in t seconds. WRONG BY TWO: a pitch route reaches 48, so these fall twice as far as written (drums2.js has it right). It was meant as 24, so a long drop is two at once, and the second is over in under half the time */
  s.drop = (st, t) => { for (; st > 0; st -= 24, t *= 0.42) s.env(0.0003, t, 0, t, 0, [A.pitch, +(100 * Math.sqrt(Math.min(24, st) / 24)).toFixed(1)]); };
  s.fall = (d, i, m = 100) => s.env(0.0003, d, 0, d, 0, [A.lvl(i), m]);
  /* NO comp AND NO tape ON A DRUM: they look ahead 6ms and run 20ms late, and the drum with them. A soft clip does the job, and only if there is no
     drive already: every drive starts the drum 4ms later */
  s.comp = (mix = 0.5) => { if (!s.p.fx.some(f => XTYPES[f.typ] === 'sat')) drive(s, 'soft', +(mix * 0.45).toFixed(2), 1); };
  /* hands: noise cut into slaps, for a moment, then what is left of the room */
  s.hands = (wav, a, tail, { rate = 95, burst = 0.07, len = 0.14 } = {}) => { const n = s.n(wav, a), t = s.n(wav, tail); s.fall(burst, n); s.lfo({ wav: 3, rate, ltr: 1 }, [A.lvl(n), 100]); s.env(2.6 / rate, len, 0, len, 0, [A.lvl(t), 100]); return { n, t }; };
  return s; };
const W = f => h => { const s = kit(h, 'snr', 0.4); f(s, s.A); return s.p; };
const K = f => h => { const s = kit(h, 'kik'); f(s, s.A); return s.p; }, N = f => h => { const s = kit(h, 'snr'); f(s, s.A); return s.p; };
LAB.drumkit = { kit };
LAB.drums1 = {
 /* ---- KICKS */
 /* house, 1991, the one everybody knows, with the lid closed */
 ballroom: K((s, A) => { s.hz('sin', 49, 0.95, { ph: 90 }); const c = s.n('pink', 0.4); s.hit(0.4); s.drop(38, 0.06); s.fall(0.012, c); drive(s, 'soft', 0.3, 0.85); s.eq('peq', 300, -3); s.vel([A.lvl(c), 40]); }),
 /* deep house: round shoulders, no elbows */
 cloakroom: K((s, A) => { s.hz('sin', 47, 0.9, { ph: 60 }); const b = s.hz('tri', 94, 0.2); s.hit(0.5); s.drop(16, 0.07); s.fall(0.12, b); const f = s.flt('lp', 900, 0.7); snap(s, 0.04, [A.cut(f), 35]); s.warm(0.08, 0.5); s.vel([A.cut(f), 60], [A.lvl(b), 45]); }),
 /* techno: the room answers with its own low end */
 warehouse: K((s, A) => { s.hz('sin', 48, 0.95, { ph: 90 }); const c = s.n('nse', 0.2); s.hit(0.3); s.drop(36, 0.05); s.fall(0.006, c); drive(s, 'tube', 0.4, 0.7); s.room(0.3, 0.55, 0.8, 1); s.eq('lp', 3200, 0); s.comp(0.6); s.vel([A.lvl(c), 40]); }),
 /* hard techno, 150 and not slowing down */
 hardliner: K((s, A) => { s.hz('sin', 51, 1, { ph: 90 }); const c = s.n('nse', 0.25), g = s.hz('saw', 102, 0.35); s.hit(0.5, 0); s.drop(44, 0.09); s.fall(0.008, c); s.fall(0.2, g); s.eq('peq', 190, 9); drive(s, 'fuzz', 0.7, 0.6); s.eq('peq', 480, -4); s.eq('peq', 1700, 4); s.vel([A.lvl(c), 40], [A.lvl(g), 40]); }),
 /* gabber: the tail is the note */
 jawbreaker: K((s, A) => { s.hz('sin', 55, 1, { ph: 90 }); s.hit(0.42, 0); s.drop(34, 0.13); s.eq('peq', 220, 6); drive(s, 'hard', 0.95, 0.65); s.eq('peq', 900, 3); s.eq('hsh', 5000, -5); s.vel([A.pitch, 15]); }),
 /* the long clean one, for playing tunes on */
 lowtide: K((s, A) => { s.hz('sin', 43.7, 0.95, { ph: 45 }); const b = s.hz('sin', 87.4, 0.12); s.hit(1.7); s.drop(14, 0.045); s.fall(0.5, b); drive(s, 'soft', 0.12, 0.6); s.vel([A.lvl(b), 50]); }),
 /* the same one through a car with a loose number plate */
 trunkrattle: K((s, A) => { s.hz('sin', 43.7, 0.95, { ph: 90 }); const n = s.n('nse', 0.2); s.hit(1.2); s.drop(26, 0.05); s.fall(0.008, n); drive(s, 'tube', 0.85, 0.5); s.eq('lp', 2600, 0); s.eq('peq', 180, 2); s.vel([A.lvl(n), 40]); }),
 /* drum and bass: gone before the sub comes in */
 punchcard: K((s, A) => { s.hz('sin', 56, 0.95, { ph: 90 }); const c = s.n('pink', 0.5), b = s.hz('tri', 112, 0.3); s.hit(0.17); s.drop(36, 0.045); s.fall(0.018, c); s.fall(0.06, b); drive(s, 'soft', 0.35, 0.9); s.eq('peq', 105, 3); s.eq('peq', 420, -4); s.comp(0.6); s.vel([A.lvl(c), 40]); }),
 /* neuro: machined */
 gunmetal: K((s, A) => { const a = s.hz('sin', 53, 0.95, { ph: 90 }), m = s.hz('sin', 53 * 3.7, 0.26, { mode: 1, dst: a }), k = s.hz('sqr', 1900, 0.12); s.hit(0.22); s.drop(40, 0.04); s.fall(0.03, m); s.fall(0.009, k); drive(s, 'fold', 0.12, 0.8); s.eq('peq', 2600, 4); s.eq('hsh', 8000, -4); s.comp(0.6); s.vel([A.lvl(m), 50]); }),
 /* two-step: small, high, all bounce */
 hopscotch: K((s, A) => { s.hz('sin', 62, 0.9, { ph: 90 }); const k = s.hz('tri', 1400, 0.2); s.hit(0.13); s.drop(22, 0.028); s.fall(0.005, k); s.warm(0.08, 0.85); s.eq('peq', 125, 2); box(s, 0.06, 0.2, 0.5); s.vel([A.lvl(k), 50]); }),
 /* a kick from a record from a kick from a record */
 milkcrate: K((s, A) => { s.hz('sin', 61, 0.8, { ph: 90 }); const b = s.hz('tri', 104, 0.3), n = s.n('brwn', 0.8), d = s.n('dust', 0.3); s.hit(0.24); s.drop(14, 0.04); s.fall(0.05, n); s.fall(0.09, b); drive(s, 'tube', 0.3, 0.6); drive(s, 'crush', 0.25, 0.6, 0.35); s.eq('lp', 2800, 0); s.eq('peq', 90, 3); s.vel([A.lvl(n), 45]); }),
 /* a real drum with a pillow in it */
 pillow: K((s, A) => { s.hz('sin', 66, 0.75, { ph: 60 }); const b = s.hz('sin', 105, 0.4), c = s.hz('sin', 171, 0.18), n = s.n('brwn', 1), k = s.n('pink', 0.3); s.hit(0.26); s.drop(5, 0.05); s.fall(0.11, b); s.fall(0.06, c); s.fall(0.03, n); s.fall(0.009, k); s.eq('peq', 380, -5); s.eq('peq', 3200, 4); box(s, 0.14, 0.3, 0.45); s.vel([A.lvl(k), 50], [A.lvl(c), 40]); }),
 /* jazz: the front head left on, played with a felt ball */
 feltball: K((s, A) => { s.hz('sin', 58, 0.7, { ph: 30 }); const b = s.hz('sin', 92.4, 0.45), c = s.hz('sin', 133, 0.22), n = s.n('brwn', 0.7); s.hit(0.65); s.drop(3, 0.08); s.fall(0.35, b); s.fall(0.2, c); s.fall(0.05, n); s.flt('lp', 1100, 0.7); s.room(0.2, 0.5, 0.45, 3); s.vel([A.lvl(c), 50], [A.lvl(n), 45]); }),
 /* minimal: a dot */
 pinprick: K((s, A) => { s.hz('sin', 58, 0.9, { ph: 90 }); const k = s.hz('sin', 2600, 0.18); s.hit(0.075); s.drop(24, 0.02); s.fall(0.004, k); s.vel([A.lvl(k), 50]); }),
 /* electro: short, square shoulders, 1983 */
 linoleum: K((s, A) => { s.hz('sin', 52, 0.95, { ph: 90 }); const k = s.n('nse', 0.35); s.hit(0.3, -40); s.drop(20, 0.022); s.fall(0.004, k); s.sat('soft', 0.2, 1, 0.8, { p5: 0.45, p7: 0.42 }); s.eq('peq', 70, 2); s.vel([A.lvl(k), 40]); }),
 /* ambient: from the inside */
 heartbeat: K((s, A) => { s.hz('sin', 43, 0.95); const b = s.hz('sin', 86, 0.2, { fine: 6 }); s.hit(0.42, 0, 0.007); s.drop(7, 0.09); s.fall(0.2, b); s.flt('lp', 260, 0.7); plate(s, 0.2, 0.7, 0.7, 0.2); s.vel([A.lvl(b), 50]); }),
 /* something heavy dropped on something hollow */
 foundry: K((s, A) => { s.hz('sin', 50, 0.9, { ph: 90 }); const c = s.hz('sqr', 212, 0.35), r = s.hz('sin', 337, 0.8, { mode: 2, dst: c }), n = s.n('nse', 0.3); s.hit(0.5); s.drop(30, 0.05); s.fall(0.16, c); s.fall(0.02, n); drive(s, 'tube', 0.5, 0.65); s.room(0.26, 0.5, 0.5, 1); s.eq('lp', 5200, 0); s.comp(0.5); s.vel([A.lvl(c), 45]); }),
 /* dubstep: the floor goes */
 sinkhole: K((s, A) => { s.hz('sin', 45, 1, { ph: 90 }); const c = s.n('pink', 0.6), k = s.hz('tri', 900, 0.25); s.hit(0.36); s.drop(46, 0.1); s.fall(0.02, c); s.fall(0.012, k); drive(s, 'soft', 0.5, 0.95); s.eq('peq', 260, -4); s.eq('peq', 4200, 4); s.comp(0.7); s.vel([A.lvl(c), 40]); }),
 /* dropped once, bounces twice */
 bouncyball: K((s, A) => { s.hz('sin', 54, 0.95, { ph: 60 }); const b = s.hz('tri', 162, 0.15); s.hit(0.42); s.drop(18, 0.03); s.lfo({ wav: 0, rate: 9, ltr: 1 }, [A.pitch, 32]); s.fall(0.2, b); s.warm(0.06, 0.7); s.vel([A.lvl(b), 50]); }),
 /* pop: four kicks standing very close together */
 billboard: K((s, A) => { s.hz('sin', 50, 0.9, { ph: 90 }); const b = s.hz('tri', 100, 0.35), c = s.n('blue', 0.35), n = s.n('pink', 0.35), k = s.hz('sin', 3400, 0.12); s.hit(0.32); s.drop(38, 0.05); s.fall(0.07, b); s.fall(0.03, n); s.fall(0.007, c); s.fall(0.004, k); drive(s, 'soft', 0.25, 1); s.eq('peq', 330, -4); s.comp(0.6); s.vel([A.lvl(c), 40], [A.lvl(n), 35]); }),
 /* ---- SNARES, CLAPS, RIMS */
 /* 909, edges sharpened */
 razorwire: W((s, A) => { s.hz('sin', 182, 0.6); const b = s.hz('sin', 331, 0.35), n = s.n('nse', 0.9); s.hit(0.24); s.drop(14, 0.02); s.fall(0.07, b); s.env(0.0003, 0.2, 0, 0.2, 10, [A.lvl(n), 100]); s.eq('hp', 130, 0); drive(s, 'soft', 0.25, 0.95); s.room(0.1, 0.35, 0.4, 1); s.vel([A.lvl(n), 35]); }),
 /* 808: more drum than wire, fizzing over */
 sodapop: W((s, A) => { s.hz('sin', 176, 0.7); const b = s.hz('sin', 332, 0.4), n = s.n('blue', 0.8); s.hit(0.28); s.drop(6, 0.02); s.fall(0.1, b); s.fall(0.13, n); s.eq('hp', 120, 0); s.warm(0.05, 0.9); s.vel([A.lvl(n), 45]); }),
 /* four hands, 1980 */
 handsup: N((s, A) => { const c = s.hands('nse', 1, 0.32, { len: 0.16 }); s.flt('bp', 1150, 1.3); s.hit(0.3, 0); s.eq('hp', 400, 0); drive(s, 'soft', 0.08, 0.9); s.room(0.16, 0.35, 0.35, 1); s.vel([A.lvl(c.t), 40]); }),
 /* twenty people, one wooden church */
 congregation: N((s, A) => { const c = s.hands('pink', 1, 0.5, { rate: 62, burst: 0.11, len: 0.2 }); const e = s.hands('nse', 0.5, 0.2, { rate: 83, burst: 0.09, len: 0.12 }); s.flt('peq', 1300, 1, { gn: 6 }); s.hit(0.35, 0); s.eq('hp', 480, 0); s.side(0.4, 17); s.room(0.34, 0.6, 0.35, 3); s.vel([A.lvl(e.n), 45]); }),
 /* two fingers */
 snapdragon: N((s, A) => { s.hz('sin', 1750, 0.35); const n = s.n('nse', 0.8); s.hit(0.05); s.fall(0.018, n); s.drop(5, 0.012); s.flt('bp', 2300, 2); s.eq('hp', 700, 0); s.side(0.25, 9); plate(s, 0.24, 0.35, 0.3); s.vel([A.lvl(n), 45]); }),
 /* trap: crisp, tight, a clap glued behind it */
 trapdoor: W((s, A) => { s.hz('tri', 232, 0.5); const n = s.n('nse', 0.8), c = s.hands('blue', 0.8, 0.5, { rate: 110, burst: 0.05, len: 0.1 }); s.hit(0.19); s.drop(12, 0.015); s.fall(0.09, n); s.eq('hp', 190, 0); drive(s, 'soft', 0.3, 1); s.eq('peq', 5200, 3); s.vel([A.lvl(n), 35], [A.lvl(c.n), 35]); }),
 /* drum and bass: 200 hertz to the chest */
 whipcrack: W((s, A) => { s.hz('tri', 196, 0.9); const b = s.hz('sin', 392, 0.3), n = s.n('nse', 0.75), p = s.n('pink', 0.5); s.hit(0.17); s.drop(20, 0.022); s.fall(0.05, b); s.fall(0.12, n); s.fall(0.03, p); s.eq('hp', 140, 0); drive(s, 'soft', 0.4, 0.95); s.eq('peq', 200, 3); s.eq('peq', 650, -4); s.comp(0.7); s.room(0.09, 0.3, 0.3, 1); s.vel([A.lvl(n), 35]); }),
 /* dubstep: half time, so it had better be big */
 brickwall: W((s, A) => { s.hz('tri', 158, 1); const b = s.hz('sin', 268, 0.5), c = s.hands('pink', 1, 0.7, { rate: 70, burst: 0.09, len: 0.3 }); s.hit(0.4); s.drop(30, 0.06); s.fall(0.1, b); s.eq('hp', 100, 0); drive(s, 'hard', 0.55, 0.7); s.eq('peq', 170, 4); s.eq('hsh', 6000, -5); plate(s, 0.42, 0.62, 0.4, 0.15); s.vel([A.lvl(c.n), 35]); }),
 /* boom bap: second-hand */
 dustjacket: W((s, A) => { s.hz('tri', 192, 0.7); const b = s.hz('sin', 301, 0.35), n = s.n('pink', 1), d = s.n('dust', 0.4); s.hit(0.2); s.drop(8, 0.02); s.fall(0.06, b); s.fall(0.13, n); box(s, 0.18, 0.3, 0.45); drive(s, 'tube', 0.3, 0.6); drive(s, 'crush', 0.2, 0.7, 0.3); s.eq('lp', 6500, 0); s.eq('hp', 120, 0); s.vel([A.lvl(n), 40]); }),
 /* 1984: a huge room, and somebody slams the door */
 stadium: W((s, A) => { s.hz('tri', 168, 0.8); const b = s.hz('sin', 262, 0.35), n = s.n('nse', 0.8), g = s.n('pink', 0.7); s.hit(0.34, -90); s.drop(10, 0.03); s.fall(0.09, b); s.fall(0.08, n); s.env(0.012, 0.32, 0.0, 0.2, -150, [A.lvl(g), 100]); s.eq('hp', 110, 0); s.side(0.35, 19); drive(s, 'soft', 0.35, 0.9); s.comp(0.7); s.vel([A.lvl(n), 35]); }),
 /* stick on steel */
 kneecap: N((s, A) => { s.hz('tri', 470, 0.6); const b = s.hz('sin', 1690, 0.5), c = s.hz('sin', 2630, 0.25), n = s.n('nse', 0.4); s.hit(0.05); s.fall(0.02, b); s.fall(0.012, c); s.fall(0.006, n); s.drop(4, 0.008); s.eq('hp', 250, 0); drive(s, 'tube', 0.3, 0.9); box(s, 0.12, 0.25, 0.35); s.vel([A.lvl(b), 40]); }),
 /* the soft one, stick laid across the head */
 crossstick: N((s, A) => { s.hz('sin', 398, 0.6); const b = s.hz('sin', 1090, 0.45), n = s.n('brwn', 0.9), k = s.n('pink', 0.25); s.hit(0.06); s.fall(0.025, b); s.fall(0.03, n); s.fall(0.005, k); s.eq('hp', 200, 0); s.eq('hsh', 7000, -3); s.room(0.18, 0.4, 0.4, 3); s.vel([A.lvl(b), 45]); }),
 /* wire brush, one short sweep */
 broomstick: W((s, A) => { s.hz('sin', 186, 0.25); const n = s.n('pink', 0.9), c = s.n('blue', 0.5); s.hit(0.24, 0, 0.004); s.env(0.014, 0.2, 0, 0.2, 0, [A.lvl(n), 100]); s.fall(0.03, c); s.flt('lp', 7000, 0.7); s.eq('hp', 260, 0); s.room(0.16, 0.4, 0.4, 3); s.vel([A.lvl(c), 50]); }),
 /* eight bits, still crunchy in milk */
 cereal: W((s, A) => { s.hz('sqr', 206, 1); const n = s.n('nse', 1); s.hit(0.26); s.drop(16, 0.03); s.fall(0.2, n); s.eq('peq', 900, 12, 0.02); drive(s, 'crush', 0.6, 0.9); s.eq('hp', 180, 0); s.eq('lp', 7500, 0); s.vel([A.lvl(n), 40]); }),
 /* a baking tray, hit in anger */
 bakingtray: N((s, A) => { const a = s.hz('sin', 214, 0.6), c = s.hz('sqr', 540, 0.35), r = s.hz('sin', 1487, 0.9, { mode: 2, dst: c }), m = s.hz('sin', 823, 0.4, { mode: 1, dst: a }), n = s.n('nse', 0.4); s.hit(0.26); s.fall(0.18, c); s.fall(0.05, m); s.fall(0.05, n); s.eq('hp', 200, 0); drive(s, 'soft', 0.25, 0.9); s.room(0.12, 0.3, 0.35, 3); s.vel([A.lvl(m), 45], [A.lvl(c), 35]); }),
 /* a toy with good batteries */
 laserpen: N((s, A) => { s.hz('saw', 170, 0.6); const n = s.n('blue', 0.5); s.hit(0.13); s.drop(48, 0.07); s.fall(0.05, n); const f = s.flt('lp', 6000, 0.9); s.eq('hp', 200, 0); s.warm(0.08, 0.9); s.side(0.2, 11); plate(s, 0.12, 0.35, 0.3); s.vel([A.cut(f), 40], [A.lvl(n), 45]); }),
 /* garage: a snare, a rim and a coin */
 sidewalk: W((s, A) => { s.hz('tri', 224, 0.55); const b = s.hz('sin', 1240, 0.4), k = s.hz('sin', 3870, 0.15), n = s.n('nse', 0.7); s.hit(0.12); s.drop(10, 0.014); s.fall(0.016, b); s.fall(0.06, k); s.fall(0.08, n); s.eq('hp', 200, 0); drive(s, 'soft', 0.2, 1); s.room(0.14, 0.3, 0.3, 1); s.vel([A.lvl(n), 40], [A.lvl(b), 35]); }),
 /* a shell drum on a stand in the sun */
 sundeck: N((s, A) => { s.hz('tri', 318, 0.7); const b = s.hz('sin', 497, 0.4), c = s.hz('sin', 742, 0.25), n = s.n('nse', 0.35); s.hit(0.22); s.drop(5, 0.018); s.fall(0.13, b); s.fall(0.07, c); s.fall(0.02, n); s.eq('hp', 220, 0); s.warm(0.08, 0.9); s.room(0.14, 0.35, 0.35, 3); s.vel([A.lvl(c), 50], [A.lvl(n), 40]); }),
 /* dub: a rim, and Kingston hears it for a while */
 fishmarket: N((s, A) => { s.hz('sin', 436, 0.6); const b = s.hz('sin', 1310, 0.4), n = s.n('pink', 0.5); s.hit(0.07); s.fall(0.02, b); s.fall(0.025, n); s.eq('hp', 280, 0); s.warm(0.08, 0.8); dub(s, 0.375, 0.5, 0.36, -0.35); spring(s, 0.24, 0.6, 0.45); s.vel([A.lvl(b), 45]); }),
 /* disco: tuned low, taped up, carpet on the wall */
 shagpile: W((s, A) => { s.hz('tri', 148, 0.9); const b = s.hz('sin', 236, 0.35), n = s.n('pink', 0.8), k = s.n('nse', 0.3); s.hit(0.19); s.drop(7, 0.025); s.fall(0.07, b); s.fall(0.1, n); s.fall(0.01, k); s.eq('hp', 90, 0); s.eq('peq', 450, -3); s.eq('peq', 4000, 3); s.comp(0.6); box(s, 0.1, 0.2, 0.6); s.vel([A.lvl(n), 40]); }),
};
/* [beat, length, midi, velocity]. Alone: hard, soft, middling, with air. The beat: one bar straight, one broken. Last: kicks play a tune, snares play a fill */
const G = (t, n = 48) => t.trim().split(/\s+/).map(x => { const [b, v, m] = x.split(':').map(Number); return [b, 0.2, m || n, v]; }), L = LAB.lines;
L.kdhit = L.sdhit = G('0:1 2:.45 3:.75 4:1 6:.6 6.5:.8 7:.95');
L.kdbeat = G('0:1 1:.95 2:1 3:.95 3.75:.5 4:1 4.75:.6 6.5:1 7.25:.7');
L.sdbeat = G('1:1 3:1 3.75:.35 5:1 5.75:.4 6.25:.3 7:1 7.75:.55');
L.kdplay = G('0:1:48 .75:.7:48 1.5:.9:51 2.5:.9:46 3:.7:46 4:1:43 4.75:.7:43 5.5:.9:46 6.5:.95:50 7.25:.7:51');
L.sdplay = G('0:1 .5:.35 .75:.45 1.5:.8 2:1 2.75:.4 3:.6 3.5:.5 4:1 4.5:.4 4.75:.55 5:.8 5.5:.6 5.75:.7 6:.9 6.25:.6 6.5:.8 6.75:.9 7:1 7.5:.7');
})();
