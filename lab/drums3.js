/* DRUMS, ROUND 3. ROUND 2 SAID (15 of 36 kept, with notes): "noise too long" five times, "misses bass" five, "too much reverb" four, "no punch", "too quiet".
   THE NOISE: velocity ADDS to a layer's level, so a click that velocity opened never closed: a hiss 30dB under the whole kick. Nothing here aims velocity at a
   layer that falls. A soft hit is darker through one lowpass that velocity opens, which costs nothing afterwards.
   BASS: the ones he called thin were 60 to 68% under 120Hz, the ones he kept clean 86 to 95.
   PUNCH: a second body in step with the first, gone in a twentieth of a second. ROOM: a pinch or none.
   First the ones that failed on a fault, mended. Then hats, shakers and rides. */
(() => {
const { drive } = LAB.leadkit, { box } = LAB.pluckkit, K1 = LAB.drumkit.kit;
const kit = (h, cat, body) => { const s = K1(h, cat, body), A = s.A, vel = s.vel;
  s.drop = (st, t = 0.02) => { if (cat === 'kik') { t = +(t * 0.72).toFixed(4); st *= 0.9; } s.env(0.0003, t, 0, t, 0, [A.pitch, +(100 * Math.sqrt(st / 48)).toFixed(1)]); };
  /* velocity at 100 opens a filter so far that a soft hit is already wide open: this much makes a soft one 3 to 6dB darker on top */
  s.bright = (hz = 3000) => { const amt = 43; hz = Math.round(hz * (cat === 'kik' ? 1.1 : 0.85)); const f = s.flt('lp', hz, 0.6); vel([A.cut(f), amt]); return f; };
  s.punch = (f, a = 0.6, d = 0.07) => s.fall(d, s.hz('sin', f, a, { ph: 90 }));
  s.vel = () => { throw new Error('velocity on a falling layer never lets it close: use bright'); };
  return s; };
const as = (cat, body) => f => h => { const s = kit(h, cat, body); f(s, s.A); return s.p; }, K = as('kik'), N = as('snr'), W = as('snr', 0.4), H = as('hh'), C = as('cymb');
/* metal: the six squares of an 808, which never agree on a note, at any size */
const metal = (s, k, a, list = [205.3, 304.4, 369.6, 522.7, 540, 800]) => list.map((f, i) => s.hz('sqr', f * k, a, { phm: 1, fine: i % 2 ? 3 : -2 }));
LAB.drumkit3 = { kit, as, metal };
LAB.drums3 = {
 /* ---- KICKS, mended */
 tuxedo: K(s => { s.hz('sin', 50, 0.8, { ph: 90 }); s.punch(50, 0.4); const c = s.n('pink', 1); s.hit(0.5); s.drop(20); s.fall(0.009, c); s.bright(3200); drive(s, 'soft', 0.14, 0.95); }),
 pudding: K(s => { s.hz('sin', 49, 0.75, { ph: 90 }); s.punch(49, 0.7, 0.09); const c = s.n('pink', 0.4); s.hit(0.8); s.drop(16, 0.02); s.fall(0.005, c); s.bright(2600); }),
 continental: K(s => { s.hz('sin', 46.2, 0.6, { ph: 90 }); s.punch(46.2, 0.95, 0.08); const c = s.n('pink', 0.9), k = s.hz('tri', 700, 0.3); s.hit(1.4); s.drop(22, 0.022); s.fall(0.01, c); s.fall(0.012, k); s.bright(2800); drive(s, 'soft', 0.16, 0.9); }),
 lowrise: K(s => { s.hz('sin', 48, 0.65, { ph: 90 }); s.punch(48, 0.9, 0.08); const c = s.n('nse', 0.7); s.hit(0.9); s.drop(22, 0.022); s.fall(0.006, c); s.bright(1800); drive(s, 'tube', 0.4, 0.55); s.eq('lsh', 90, 2.5); }),
 rollerrink: K(s => { s.hz('sin', 51, 0.8, { ph: 90 }); s.punch(51, 0.5, 0.06); const c = s.n('blue', 1), k = s.hz('tri', 1250, 0.4); s.hit(0.4); s.drop(18, 0.018); s.fall(0.005, c); s.fall(0.014, k); s.bright(4200); }),
 mirrorball: K(s => { s.hz('sin', 60, 0.8, { ph: 90 }); s.punch(60, 0.5, 0.05); const b = s.hz('sin', 131, 0.4), k = s.n('pink', 1); s.hit(0.26); s.drop(12, 0.016); s.fall(0.07, b); s.fall(0.012, s.hz('tri', 2200, 0.25)); s.fall(0.008, k); s.bright(3000); s.eq('lsh', 95, 3); s.eq('peq', 380, -4); }),
 velvetcord: K(s => { s.hz('sin', 47, 0.95, { ph: 80 }); s.punch(47, 0.45, 0.1); const b = s.hz('tri', 94, 0.35); s.hit(0.62); s.drop(14, 0.022); s.fall(0.16, b); s.bright(700); s.eq('lsh', 80, 2.5); }),
 undercroft: K(s => { s.hz('sin', 48, 0.85, { ph: 90 }); s.punch(48, 0.5); const c = s.n('nse', 0.6); s.hit(0.36); s.drop(20, 0.02); s.fall(0.005, c); s.bright(2600); drive(s, 'tube', 0.3, 0.8); s.room(0.13, 0.45, 0.85, 1); }),
 boilerroom: K(s => { s.hz('sin', 50, 0.85, { ph: 90 }); s.punch(50, 0.5); const a = s.hz('sin', 131, 0.5), m = s.hz('sin', 311, 0.5, { mode: 1, dst: a }), c = s.n('pink', 1); s.hit(0.38); s.drop(20, 0.02); s.fall(0.07, a); s.fall(0.03, m); s.fall(0.008, c); s.bright(2400); drive(s, 'tube', 0.45, 0.7); s.eq('lsh', 90, 2); }),
 hickory: K(s => { s.hz('sin', 57, 0.95, { ph: 85 }); const b = s.hz('sin', 91, 0.3), c = s.hz('sin', 148, 0.12), n = s.n('brwn', 0.7), k = s.n('pink', 0.8), t = s.hz('tri', 2700, 0.3); s.hit(0.4); s.drop(10, 0.02); s.fall(0.13, b); s.fall(0.06, c); s.fall(0.02, n); s.fall(0.008, k); s.fall(0.005, t); s.bright(3400); s.eq('lsh', 90, 4); s.eq('peq', 420, -4); box(s, 0.07, 0.3, 0.45); }),
 corduroy: K(s => { s.hz('sin', 56, 0.95, { ph: 90 }); s.punch(56, 0.4, 0.06); const b = s.hz('tri', 90, 0.25), n = s.n('brwn', 0.9), k = s.n('pink', 1); s.hit(0.34); s.drop(13, 0.02); s.fall(0.08, b); s.fall(0.025, n); s.fall(0.009, k); s.bright(2600); drive(s, 'tube', 0.35, 0.65); s.eq('lsh', 85, 3.5); box(s, 0.06, 0.25, 0.5); }),
 knuckles: K(s => { s.hz('sin', 52, 0.95, { ph: 90 }); s.punch(52, 0.5, 0.06); const k = s.hz('tri', 640, 0.45), c = s.hz('sin', 1480, 0.3), n = s.n('brwn', 0.4); s.hit(0.3); s.drop(18, 0.018); s.fall(0.02, k); s.fall(0.01, c); s.fall(0.015, n); s.bright(2600); drive(s, 'tube', 0.2, 0.85); s.eq('lsh', 85, 3.5); box(s, 0.06, 0.22, 0.4); }),
 piledriver: K(s => { s.hz('sin', 50, 0.95, { ph: 90 }); s.punch(50, 0.4, 0.05); const g = s.hz('saw', 50, 0.18, { ph: 180 }), c = s.n('nse', 0.8); s.hit(0.44); s.drop(22, 0.022); s.fall(0.11, g); s.fall(0.005, c); s.bright(3000); s.eq('peq', 420, -3); drive(s, 'soft', 0.55, 0.85); s.eq('lsh', 75, 2); s.eq('peq', 2600, 2.5); }),
 kerbside: K(s => { s.hz('sin', 56, 0.95, { ph: 90 }); s.punch(56, 0.5, 0.05); const k = s.hz('sin', 840, 0.45), c = s.n('nse', 0.35); s.hit(0.26); s.drop(16, 0.016); s.fall(0.018, k); s.fall(0.004, c); s.bright(3400); s.eq('lsh', 90, 3.5); }),
 matchbox: K(s => { s.hz('sin', 55, 0.95, { ph: 90 }); s.punch(55, 0.45, 0.045); const k = s.hz('sin', 410, 0.35); s.hit(0.24); s.drop(15, 0.013); s.fall(0.02, k); s.bright(1100); s.eq('lsh', 90, 3); }),
 doorman: K(s => { s.hz('sin', 50, 0.9, { ph: 90 }); s.punch(50, 0.55, 0.06); const c = s.n('nse', 0.8); s.hit(0.38); s.drop(22, 0.022); s.fall(0.005, c); s.bright(3200); drive(s, 'tube', 0.4, 0.85); s.eq('lsh', 85, 2); }),
 /* ---- SNARES AND CLAPS, mended */
 icepick: W(s => { s.hz('tri', 288, 1); const b = s.hz('sin', 470, 0.5), c = s.hz('sin', 812, 0.25), n = s.n('nse', 0.9); s.hit(0.2); s.drop(8, 0.012); s.fall(0.08, b); s.fall(0.05, c); s.fall(0.16, n); s.bright(5000); s.eq('hp', 220, 0); drive(s, 'soft', 0.2, 1); s.eq('peq', 3600, 3); s.room(0.03, 0.2, 0.4, 1); }),
 shoulderpad: W(s => { s.hz('tri', 183, 1); const b = s.hz('sin', 290, 0.45), n = s.n('nse', 0.9), g = s.n('pink', 0.75); s.hit(0.27, -90); s.drop(14, 0.02); s.fall(0.08, b); s.fall(0.1, n); s.env(0.008, 0.26, 0, 0.1, -150, [s.A.lvl(g), 100]); s.bright(5000); s.eq('hp', 130, 0); s.eq('hsh', 6000, 3); s.side(0.2, 21); drive(s, 'soft', 0.25, 1); }),
 doubletake: W(s => { s.hz('tri', 190, 1); const b = s.hz('sin', 200, 1), n = s.n('nse', 0.8), c = s.hands('pink', 1, 0.6, { rate: 88, burst: 0.06, len: 0.13 }); s.hit(0.22); s.drop(16, 0.016); s.fall(0.03, b); s.fall(0.13, n); s.eq('hp', 150, 0); s.eq('peq', 1300, 3); drive(s, 'hard', 0.4, 1); s.eq('peq', 200, 3); }),
 applause: N(s => { s.hands('nse', 1, 0.7, { rate: 105, burst: 0.06, len: 0.13 }); s.hands('pink', 0.8, 0.5, { rate: 74, burst: 0.07, len: 0.16 }); s.flt('bp', 1350, 0.8); s.hit(0.32, 0); s.eq('peq', 1200, 12, 0.02); drive(s, 'soft', 0.5, 1); s.eq('hp', 480, 0); s.side(0.18, 14); }),
 marblehall: W(s => { s.hz('tri', 174, 1); const b = s.hz('sin', 281, 0.5), n = s.n('nse', 1), p = s.n('pink', 0.6); s.hit(0.26); s.drop(12, 0.02); s.fall(0.09, b); s.fall(0.2, n); s.fall(0.03, p); s.bright(5000); s.eq('hp', 130, 0); drive(s, 'hard', 0.3, 0.95); s.eq('peq', 180, 3); s.room(0.08, 0.4, 0.4, 1); }),
 /* ---- CLOSED HATS */
 tickertape: H(s => { metal(s, 1, 0.5); s.flt('hp', 7200, 0.9); s.hit(0.07); s.bright(5400); s.eq('hp', 5000, 0); }),
 sizzler: H(s => { const n = s.n('nse', 0.8); metal(s, 2.63, 0.3, [205.3, 369.6, 540, 800]); s.flt('hp', 6500, 0.8); s.hit(0.085, 0); s.bright(4800); s.eq('peq', 9500, 3); drive(s, 'soft', 0.2, 1); }),
 pindrop: H(s => { metal(s, 1.7, 0.4, [245, 306, 365, 415, 437, 619]); s.flt('hp', 8800, 1.2); s.hit(0.035, 0); s.eq('hp', 7000, 0); }),
 chopstick: H(s => { const n = s.n('nse', 0.7), k = s.n('pink', 0.8), a = s.hz('sin', 3310, 0.12), b = s.hz('sin', 4870, 0.1); s.flt('hp', 3200, 0.7); s.hit(0.06, 0); s.fall(0.008, k); s.fall(0.02, a); s.fall(0.025, b); s.bright(4200); s.eq('peq', 7600, 4); }),
 needlework: H(s => { const n = s.n('blue', 1), a = metal(s, 3.1, 0.2, [304.4, 522.7, 800]); s.flt('hp', 8000, 0.8); s.hit(0.045, 0); s.eq('hsh', 11000, 2); s.eq('peq', 8200, 3); }),
 pressroom: H(s => { const n = s.n('nse', 0.9); metal(s, 0.87, 0.5, [304.4, 369.6, 540, 800]); s.flt('hp', 3400, 1); s.hit(0.075, 0); s.bright(4800); drive(s, 'hard', 0.5, 0.95); s.eq('peq', 4600, 5); }),
 foilwrap: H(s => { const a = s.hz('sin', 5230, 0.5), m = s.hz('sin', 7411, 0.7, { mode: 1, dst: a }), b = s.hz('sin', 8170, 0.35), q = s.hz('sin', 3127, 0.6, { mode: 1, dst: b }), n = s.n('nse', 0.25); s.hit(0.06, 0); s.fall(0.02, n); s.eq('hp', 5200, 0); s.eq('hsh', 9000, 2); }),
 lampshade: H(s => { const n = s.n('pink', 0.9); metal(s, 1.2, 0.18, [304.4, 540, 800]); s.flt('hp', 4200, 0.7); s.hit(0.08, 0, 0.001); s.eq('lp', 9500, 0); }),
 /* ---- OPEN HATS */
 openroad: H(s => { metal(s, 1, 0.5); s.flt('hp', 7000, 0.9); s.hit(0.62, 0); s.bright(5400); s.eq('hp', 5000, 0); }),
 steamvalve: H(s => { const n = s.n('nse', 0.8); metal(s, 2.63, 0.3, [205.3, 369.6, 540, 800]); s.flt('hp', 6000, 0.8); s.hit(0.5, 0); s.bright(4800); s.eq('peq', 9000, 3); drive(s, 'soft', 0.2, 1); }),
 shutter: H(s => { const n = s.n('nse', 0.9); metal(s, 1.9, 0.35, [304.4, 522.7, 800]); s.flt('hp', 6200, 0.9); s.hit(0.24, -150); s.eq('peq', 8200, 3); drive(s, 'soft', 0.35, 1); }),
 washline: H(s => { const n = s.n('nse', 0.7), k = s.n('blue', 0.6); metal(s, 2.1, 0.3, [205.3, 369.6, 522.7, 800]); s.flt('hp', 4800, 0.7); s.hit(0.85, 0, 0.002); s.fall(0.03, k); s.bright(5100); s.side(0.16, 11); }),
 /* ---- SHAKERS */
 saltcellar: H(s => { const n = s.n('nse', 0.9); s.hit(0.09, 0, 0.018); s.flt('bp', 7200, 0.9); s.bright(5400); s.eq('hp', 3800, 0); }),
 ricebag: H(s => { const n = s.n('pink', 0.8), d = s.n('dust', 1); s.hit(0.12, 0, 0.028); s.flt('hp', 3600, 0.7); s.eq('peq', 5600, 5); s.eq('lp', 12000, 0); }),
 sleighbell: H(s => { [4310, 5470, 6230, 7390, 8650].forEach((f, i) => s.hz('sin', f, 0.3 - i * 0.03)); const n = s.n('blue', 0.6), k = s.n('nse', 0.5); s.hit(0.3, 0, 0.001); s.fall(0.05, n); s.fall(0.012, k); s.eq('hp', 3600, 0); }),
 /* ---- RIDES */
 brassrail: C(s => { const a = s.hz('sin', 3170, 0.3), b = s.hz('sin', 4630, 0.22), k = s.n('pink', 0.6), n = s.n('nse', 0.28); metal(s, 2.4, 0.16, [205.3, 369.6, 540, 800]); s.flt('hp', 2600, 0.7); s.hit(1.6, 0); s.fall(0.6, a); s.fall(0.35, b); s.fall(0.008, k); s.bright(4200); }),
 copperdome: C(s => { const l = [1243, 1987, 2741, 3730].map((f, i) => s.hz('sin', f, 0.16 - i * 0.02)), n = s.n('nse', 0.4), k = s.n('pink', 0.5); metal(s, 2.9, 0.22, [304.4, 522.7, 800]); s.flt('hp', 1500, 0.6); s.hit(1.3, 0); s.fall(0.5, l[2]); s.fall(0.3, l[3]); s.fall(0.006, k); s.eq('hsh', 6000, 3); }),
 gildedcage: C(s => { const n = s.n('nse', 0.6), k = s.hz('sin', 5210, 0.25), t = s.n('blue', 0.6); metal(s, 1.8, 0.3, [205.3, 304.4, 540, 800]); s.flt('hp', 5600, 0.8); s.hit(1.1, 0); s.fall(0.4, k); s.fall(0.01, t); s.bright(4800); drive(s, 'soft', 0.15, 1); }),
};
const G = (t, n = 48) => t.trim().split(/\s+/).map(x => { const [b, v, l] = x.split(':').map(Number); return [b, l || 0.12, n, v]; }), L = LAB.lines;
L.hdhit = G('0:1 1:.45 2:.75 3:1 4:.6 5:.85 6:.5 7:.95'); L.cdhit = G('0:1:1 2:.45:1 4:.8:1 6:.6:1');
L.hdbeat = G([...Array(16)].map((_, i) => i / 2 + ':' + [0.7, 1][i % 2]).join(' '));
L.hdplay = G('0:1 .25:.4 .5:.7 .75:.4 1:.9 1.25:.4 1.5:.75 1.75:.5 2:1 2.25:.4 2.5:.7 2.75:.45 3:.9 3.25:.5 3.375:.55 3.5:.6 3.625:.65 3.75:.75 3.875:.85 4:1 4.25:.4 4.5:.7 4.75:.4 5:.9 5.25:.4 5.5:.75 5.75:.5 6:1 6.333:.6 6.667:.7 7:.9 7.5:.6 7.75:.8');
L.cdbeat = G('0:1 1:.8 1.5:.5 2:.95 3:.8 3.5:.5 4:1 5:.8 5.5:.5 6:.95 7:.8 7.5:.6'); L.cdplay = G([...Array(16)].map((_, i) => i / 2 + ':' + [1, .5, .75, .5][i % 4]).join(' '));
})();
