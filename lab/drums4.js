/* DRUMS, ROUND 4: toms, cymbals, percussion. ROUND 3 SAID (20 of 39 kept): 12 of 15 hats, 0 of 3 rides, 6 of 16 kicks, and those six are the long heavy ones,
   46 to 50Hz and still 20dB up after a quarter of a second; every one shorter than that died. So a handful more of that kind.
   The rides were pings with a hiss behind them. A cymbal is one dense thing whose top falls faster than its middle: here the metal is squares bent by squares,
   and a lowpass comes down over it as it rings.
   `clean`: five kicks he kept in rounds 1 and 2, with the click that never closed (drums3.js) taken out. */
(() => {
const { drive } = LAB.leadkit, { box } = LAB.pluckkit, { as, metal } = LAB.drumkit3;
const K = as('kik'), T = as('tom'), C = as('cymb'), P = as('perc'), B = as('wood');
/* the top falls first */
const dim = (s, hz, d, m = 55) => { const f = s.flt('lp', hz, 0.6); s.env(0.0005, d, 0, d, 0, [s.A.cut(f), m]); return f; };
const crash = (s, k, a, m) => [205.3, 369.6, 540, 800].forEach((f, i) => { const c = s.hz('sqr', f * k, a, { phm: 1, fine: i * 3 - 4 }); if (i < 2) s.hz('sqr', f * k * 1.483, m, { mode: 1, dst: c, phm: 1 }); });
LAB.drums4 = {
 /* ---- KICKS, heavy */
 bulldozer: K(s => { s.hz('sin', 48, 0.85, { ph: 90 }); s.punch(48, 0.6, 0.08); const c = s.n('nse', 0.6); s.hit(0.6); s.drop(22, 0.022); s.fall(0.006, c); s.bright(2400); drive(s, 'tube', 0.6, 0.65); s.eq('lsh', 80, 2.5); s.eq('peq', 330, -3); }),
 overcoat: K(s => { s.hz('sin', 46, 0.9, { ph: 80 }); s.punch(46, 0.5, 0.11); const b = s.hz('tri', 92, 0.3); s.hit(0.85); s.drop(15, 0.024); s.fall(0.2, b); s.bright(500); drive(s, 'soft', 0.12, 0.7); s.eq('lsh', 75, 2.5); }),
 furnace: K(s => { s.hz('sin', 47, 0.95, { ph: 90 }); s.punch(47, 0.5, 0.06); const g = s.hz('tri', 141, 0.25), c = s.n('pink', 0.8); s.hit(0.62); s.drop(22, 0.022); s.fall(0.22, g); s.fall(0.008, c); s.bright(2600); drive(s, 'soft', 0.7, 0.6); s.eq('lp', 3800, 0); s.eq('lsh', 80, 2); }),
 subfloor: K(s => { s.hz('sin', 43.7, 0.75, { ph: 90 }); s.punch(43.7, 0.9, 0.09); const k = s.hz('tri', 900, 0.4), c = s.n('pink', 0.5); s.hit(1.1); s.drop(20, 0.022); s.fall(0.01, k); s.fall(0.007, c); s.bright(2200); drive(s, 'soft', 0.1, 0.8); }),
 kingpin: K(s => { s.hz('sin', 50, 0.9, { ph: 90 }); s.punch(50, 0.7, 0.07); const b = s.hz('tri', 100, 0.3), c = s.n('pink', 1), k = s.n('blue', 0.5); s.hit(0.55); s.drop(21, 0.021); s.fall(0.09, b); s.fall(0.01, c); s.fall(0.004, k); s.bright(4200); drive(s, 'soft', 0.35, 0.95); s.eq('lsh', 85, 2.5); s.eq('peq', 360, -4); s.eq('peq', 3400, 3); }),
 marshmallow: K(s => { s.hz('sin', 45, 0.95, { ph: 40 }); const b = s.hz('sin', 90, 0.15); s.hit(0.7, 20, 0.003); s.drop(12, 0.03); s.fall(0.15, b); s.eq('lsh', 75, 2); }),
 /* ---- TOMS */
 bongoland: T(s => { s.hz('sin', 118, 0.9, { ph: 60 }); const n = s.n('pink', 0.6); s.hit(0.42); s.drop(5, 0.05); s.fall(0.02, n); s.bright(4000); }),
 rooftop: T(s => { s.hz('sin', 104, 0.9, { ph: 80 }); const b = s.hz('tri', 172, 0.3), n = s.n('pink', 1), w = s.n('nse', 0.4); s.hit(0.38); s.drop(11, 0.03); s.fall(0.14, b); s.fall(0.012, n); s.fall(0.14, w); s.bright(6500); drive(s, 'soft', 0.2, 0.95); }),
 floorboard: T(s => { s.hz('sin', 82, 0.9, { ph: 70 }); const b = s.hz('sin', 131, 0.42), c = s.hz('sin', 187, 0.24), d = s.hz('sin', 246, 0.12), n = s.n('brwn', 0.8), k = s.n('pink', 1); s.hit(0.62); s.drop(3, 0.04); s.fall(0.24, b); s.fall(0.15, c); s.fall(0.09, d); s.fall(0.03, n); s.fall(0.007, k); s.bright(6500); s.eq('peq', 420, -3); box(s, 0.07, 0.3, 0.4); }),
 hexagon: T(s => { s.hz('tri', 128, 0.8); const n = s.n('nse', 0.8), k = s.n('pink', 0.6); s.hit(0.5); s.drop(17, 0.16); s.fall(0.05, n); s.fall(0.01, k); s.bright(5000); drive(s, 'soft', 0.2, 0.9); }),
 boulder: T(s => { s.hz('sin', 62, 0.95, { ph: 80 }); const b = s.hz('sin', 93.5, 0.4), c = s.hz('sin', 124, 0.18), n = s.n('brwn', 1); s.hit(0.95); s.drop(4, 0.05); s.fall(0.4, b); s.fall(0.2, c); s.fall(0.035, n); s.bright(900); drive(s, 'soft', 0.15, 0.8); s.room(0.06, 0.4, 0.6, 1); }),
 disconap: T(s => { s.hz('tri', 146, 0.9); const b = s.hz('sin', 233, 0.35), k = s.n('pink', 1); s.hit(0.24); s.drop(8, 0.022); s.fall(0.08, b); s.fall(0.014, k); s.bright(6500); drive(s, 'soft', 0.25, 0.95); s.eq('peq', 480, -4); s.eq('peq', 3800, 3); }),
 /* ---- CYMBALS */
 plateglass: C(s => { crash(s, 2.7, 0.3, 0.6); const n = s.n('nse', 0.55), k = s.n('pink', 0.8); s.flt('hp', 2200, 0.6); dim(s, 5200, 0.7); s.hit(2.1, 0, 0.002); s.fall(0.05, k); }),
 splashback: C(s => { crash(s, 3.4, 0.3, 0.5); const n = s.n('nse', 0.7), k = s.n('blue', 0.6); s.flt('hp', 3800, 0.6); dim(s, 6500, 0.25); s.hit(0.6, 0, 0.001); s.fall(0.03, k); }),
 fireworks: C(s => { metal(s, 1, 0.45); const n = s.n('nse', 0.3); s.flt('hp', 3400, 0.8); s.hit(1.5, 0); s.fall(0.12, n); s.bright(9000); s.eq('peq', 4600, 4); }),
 dragonplate: C(s => { crash(s, 1.13, 0.4, 0.9); const n = s.n('nse', 0.4), k = s.n('pink', 0.7); s.flt('hp', 1400, 0.7); dim(s, 4600, 0.4); s.hit(1.1, 0, 0.001); s.fall(0.03, k); drive(s, 'soft', 0.35, 0.95); }),
 sticktip: C(s => { crash(s, 2.2, 0.16, 0.5); const n = s.n('nse', 0.3), k = s.n('pink', 1), t = s.hz('sqr', 3480, 0.3); s.flt('hp', 2600, 0.6); dim(s, 6000, 0.5, 45); s.hit(1.2, 0); s.fall(0.006, k); s.fall(0.03, t); }),
 cupandsaucer: C(s => { const a = s.hz('sqr', 1046, 0.35, { phm: 1 }), b = s.hz('sqr', 1571, 0.28, { phm: 1 }), m = s.hz('sin', 2893, 0.35, { mode: 1, dst: a }), n = s.n('nse', 0.25), k = s.n('pink', 0.7); s.flt('hp', 1500, 0.7); dim(s, 5600, 0.3); s.hit(0.9, 0); s.fall(0.35, b); s.fall(0.006, k); }),
 /* ---- PERCUSSION */
 clockwork: P(s => { s.hz('sqr', 540, 0.6); s.hz('sqr', 800, 0.6); s.flt('bp', 1100, 0.9); s.hit(0.34, 0); s.bright(5000); s.eq('hp', 420, 0); drive(s, 'soft', 0.12, 0.9); }),
 icecreamvan: P(s => { s.hz('tri', 905, 0.6); const b = s.hz('sin', 1378, 0.35), c = s.hz('sin', 2440, 0.25), k = s.n('pink', 0.4); s.hit(0.3, 0); s.fall(0.14, b); s.fall(0.06, c); s.fall(0.005, k); s.bright(5000); s.eq('hp', 500, 0); }),
 openpalm: P(s => { s.hz('sin', 212, 0.85, { ph: 50 }); const b = s.hz('sin', 392, 0.28), c = s.hz('sin', 611, 0.12), n = s.n('brwn', 0.7), k = s.n('pink', 0.4); s.hit(0.34); s.drop(2, 0.03); s.fall(0.09, b); s.fall(0.05, c); s.fall(0.02, n); s.fall(0.006, k); s.bright(3600); s.warm(0.06, 0.9); }),
 slapstick: P(s => { s.hz('sin', 331, 0.5, { ph: 60 }); const b = s.hz('tri', 842, 0.5), n = s.n('nse', 0.8), k = s.n('pink', 0.8); s.hit(0.13); s.drop(5, 0.012); s.fall(0.03, b); s.fall(0.018, n); s.fall(0.04, k); s.bright(4600); s.eq('hp', 220, 0); drive(s, 'soft', 0.25, 1); s.eq('peq', 1300, 3); }),
 matchstick: P(s => { s.hz('sin', 398, 0.8, { ph: 60 }); const b = s.hz('sin', 702, 0.3), k = s.n('pink', 0.5); s.hit(0.15); s.drop(4, 0.014); s.fall(0.04, b); s.fall(0.006, k); s.bright(4400); s.eq('hp', 220, 0); s.warm(0.06, 0.95); }),
 tightrope: P(s => { s.hz('tri', 352, 0.7); const b = s.hz('sin', 551, 0.45), c = s.hz('sin', 846, 0.3), d = s.hz('sin', 1507, 0.2), n = s.n('nse', 0.6); s.hit(0.26); s.drop(5, 0.014); s.fall(0.14, b); s.fall(0.08, c); s.fall(0.05, d); s.fall(0.01, n); s.bright(6000); s.eq('hp', 260, 0); drive(s, 'soft', 0.2, 1); }),
 pocketchange: P(s => { [4210, 5630, 6870, 8240].forEach((f, i) => s.hz('sqr', f, 0.22, { phm: 1 })); const n = s.n('nse', 0.7), k = s.n('blue', 0.8); s.flt('hp', 4600, 0.7); s.hit(0.16, 0, 0.001); s.fall(0.012, k); s.fall(0.2, n); s.bright(7000); }),
 beadcurtain: P(s => { s.n('nse', 0.8); s.hit(0.075, 0, 0.007); s.lfo({ wav: 2, rate: 70, ltr: 1 }, [s.A.amp, 60]); s.flt('bp', 6400, 1.1); s.eq('hp', 3600, 0); }),
 washboard: P(s => { const n = s.n('pink', 0.9), t = s.hz('sqr', 2350, 0.2); s.hit(0.26, -60, 0.004); s.lfo({ wav: 2, rate: 46, ltr: 1 }, [s.A.amp, 95]); s.flt('bp', 3100, 1.3); s.eq('hp', 1400, 0); }),
 claypot: P(s => { s.hz('sin', 148, 0.9); const b = s.hz('sin', 610, 0.35), n = s.n('brwn', 0.5); s.hit(0.36); s.env(0.03, 0.12, 0, 0.1, 0, [s.A.pitch, 34]); s.fall(0.03, b); s.fall(0.015, n); s.bright(2600); s.warm(0.06, 0.8); }),
 thimble: P(s => { [2637, 5313, 8020].forEach((f, i) => s.hz('sin', f, [0.5, 0.3, 0.12][i], { fine: i * 2 })); const k = s.n('nse', 0.4); s.hit(0.95, 0); s.fall(0.004, k); s.eq('hp', 1500, 0); }),
 /* ---- WOOD */
 knockonwood: B(s => { s.hz('sin', 912, 0.7, { ph: 60 }); const b = s.hz('sin', 1487, 0.4), n = s.n('brwn', 0.6), k = s.n('pink', 0.5); s.hit(0.08); s.drop(3, 0.006); s.fall(0.03, b); s.fall(0.012, n); s.fall(0.004, k); s.bright(5000); s.eq('hp', 380, 0); box(s, 0.06, 0.2, 0.4); }),
 twosticks: B(s => { s.hz('tri', 2490, 0.8); const b = s.hz('sin', 4130, 0.2), k = s.n('pink', 0.4); s.hit(0.055); s.fall(0.012, b); s.fall(0.003, k); s.eq('hp', 900, 0); box(s, 0.05, 0.25, 0.35); }),
 hollowlog: B(s => { s.hz('sin', 392, 0.8, { ph: 60 }); const b = s.hz('sin', 1010, 0.35), n = s.n('brwn', 0.8), k = s.n('pink', 0.4); s.hit(0.14); s.drop(3, 0.01); s.fall(0.03, b); s.fall(0.018, n); s.fall(0.005, k); s.bright(3600); s.eq('hp', 180, 0); s.warm(0.08, 0.85); }),
};
const G = t => t.trim().split(/\s+/).map(x => { const [b, v, m, l] = x.split(':').map(Number); return [b, l || 0.12, m || 48, v]; }), L = LAB.lines;
L.tdhit = L.pdhit = L.wdhit = G('0:1 2:.45 3:.75 4:1 6:.6 6.5:.8 7:.95'); L.xdhit = G('0:1:48:1 4:.55:48:1');
L.tdbeat = G('1.75:.7:51 2:.9:48 3.5:.9:48 3.75:.8:44 5.75:.7:51 6.25:.8:51 6.5:.7:48 6.75:.85:48 7:.8:44 7.25:.9:44 7.5:1:41 7.75:.8:41');
L.tdplay = G('0:1:51 .25:.6:51 .5:.8:51 1:.9:48 1.25:.6:48 1.5:.8:48 2:.95:44 2.25:.6:44 2.5:.8:44 3:1:41 3.5:.7:41 4:1:48 5:.8:44 5.5:.7:48 6:1:41 7:.6:51');
L.pdbeat = L.wdbeat = G('0:.9 .75:.6 1.5:.9 2.25:.5 2.75:.8 3.5:.9 4:.7 4.75:.6 5.5:1 6.25:.5 6.75:.8 7.25:.6 7.5:.9');
L.pdplay = L.wdplay = G('0:1:48 .5:.6:48 .75:.8:51 1.25:.5:48 1.5:.9:44 2:.8:48 2.5:.6:51 2.75:.7:51 3:1:48 3.5:.7:44 4:1:51 4.25:.4:51 4.5:.6:48 4.75:.4:48 5:.9:44 5.5:.7:48 6:1:48 6.25:.5:48 6.5:.7:51 6.75:.5:51 7:.9:55 7.5:.7:48');
L.xdbeat = G('0:1:48:1 5.5:.7:48:.5'); L.xdplay = G('0:1:48:1 1.5:.6:48:.4 2:.8:48:.6 3.5:.7:48:.3 4:1:48:1 6:.5:48:.4 7:.8:48:.4');
})();
