/* DRUMS, ROUND 5, by genre. GAD: "more very small percussions of all kinds, cymbals should be more gentle, and snares more live sounding"; the kicks are
   Gad's own from here, so there are none. ROUND 4 SAID (30 of 42): all six kicks, stars on the two tiniest woods; long, ringing and scraped percussion died.
   LIVE SNARE (`live`), from the real ones here and Sound on Sound's snare articles: the shell has several notes that do not agree, and the two loudest
   (1 and 1.83) die twice as fast as the rest; the WIRES ANSWER LATE, 8 to 30ms after the stick (the Linn's), where mine started with it;
   they rattle at the shell's own pitch (a ring on the noise); their top dies before their middle; and no two hits are the same (a random step on
   pitch and brightness, a little).
   GENTLE CYMBAL: a soft start of 4 to 25ms, no stick or nearly none, a dip where it hurts (3 to 4k), top falling first. */
(() => {
const { drive } = LAB.leadkit, { box } = LAB.pluckkit, { as, metal } = LAB.drumkit3;
const N = as('snr'), W = as('snr', 0.4), H = as('hh'), C = as('cymb'), P = as('perc'), B = as('wood');
const S5 = LAB.drums5 = {}, GEN = LAB.genre5 = {};
const add = (genre, what, set) => { for (const k in set) { S5[k] = set[k]; GEN[k] = [genre, what]; } };
const dim = (s, hz, d, m = 55) => { const f = s.flt('lp', hz, 0.6); s.env(0.0005, d, 0, d, 0, [s.A.cut(f), m]); return f; };
const crash = (s, k, a, m) => [205.3, 369.6, 540, 800].forEach((f, i) => { const c = s.hz('sqr', f * k, a, { phm: 1, fine: i * 3 - 4 }); if (i < 2) s.hz('sqr', f * k * 1.483, m, { mode: 1, dst: c, phm: 1 }); });
const never = (s, f, cut = 16, pit = 7) => s.lfo({ wav: 4, rate: 9, ltr: 1 }, [s.A.cut(f), cut], [s.A.pitch, pit]);
/* f shell, len ring, wire level, wl wire length, late wires' rise, rat rattle, st stick */
const live = (s, { f = 185, len = 0.3, wire = 0.8, wl = 0.17, late = 0.01, rat = 0.5, st = 0.6, ring = 0.3, top = 5200, drop = 5, wav = 'nse' } = {}) => {
  s.hz('sin', f, 1, { ph: 40 }); const b = s.hz('sin', f * 1.83, 0.75, { ph: 70 }), c = s.hz('sin', f * 1.41, ring), d = s.hz('sin', f * 2.67, ring * 0.7);
  const n = s.n(wav, wire), k = s.n('pink', st), t = s.n('brwn', st * 0.8); if (rat) s.hz('tri', f * 1.02, rat, { mode: 2, dst: n });
  s.hit(Math.max(len, wl * 2)); s.drop(drop, 0.012); s.fall(0.07, b); s.fall(len * 0.45, c, d); s.env(late, +(wl * 1.7).toFixed(3), 0, wl, 0, [s.A.lvl(n), 100]); s.fall(0.006, k); s.fall(0.018, t);
  never(s, s.bright(top)); return n; };
/* ---- SNARES AND CLAPS */
add('boom bap', 'snare', {
 crackedvinyl: W(s => { live(s, { f: 196, len: 0.22, wire: 0.95, wl: 0.13, late: 0.007, rat: 0.4, st: 0.9, top: 3600 }); s.eq('hp', 130, 0); drive(s, 'tube', 0.35, 0.75); s.eq('peq', 210, 3); s.eq('peq', 3000, 2); }),
 stoop: W(s => { live(s, { f: 168, len: 0.26, wire: 1, wl: 0.18, late: 0.012, rat: 0.6, st: 0.7, top: 2800, drop: 7, wav: 'pink' }); s.eq('hp', 110, 0); drive(s, 'soft', 0.35, 0.8); s.eq('peq', 400, -3); box(s, 0.08, 0.25, 0.4); }) });
add('breakbeat', 'snare', {
 backporch: W(s => { live(s, { f: 222, len: 0.34, wire: 0.8, wl: 0.16, late: 0.01, rat: 0.6, st: 0.7, ring: 0.6, top: 5200, drop: 4 }); s.eq('hp', 150, 0); drive(s, 'soft', 0.18, 0.95); box(s, 0.12, 0.3, 0.35); }),
 garageband: W(s => { live(s, { f: 182, len: 0.36, wire: 0.9, wl: 0.21, late: 0.014, rat: 0.5, st: 0.6, ring: 0.45, top: 5600, drop: 4 }); s.eq('hp', 110, 0); s.eq('peq', 480, -3); s.room(0.045, 0.22, 0.55, 1); }) });
add('jungle', 'snare', {
 soundclash: W(s => { live(s, { f: 262, len: 0.24, wire: 0.95, wl: 0.13, late: 0.006, rat: 0.6, st: 0.9, ring: 0.65, top: 5600, drop: 5 }); s.eq('hp', 190, 0); drive(s, 'tube', 0.4, 0.9); s.eq('peq', 1100, 2.5); box(s, 0.12, 0.3, 0.35); }),
 acetate: W(s => { live(s, { f: 236, len: 0.3, wire: 0.75, wl: 0.11, late: 0.008, rat: 0.7, st: 0.8, ring: 0.8, top: 3800, drop: 3 }); s.eq('hp', 170, 0); drive(s, 'soft', 0.4, 0.8); s.eq('peq', 700, 2.5); }) });
add('drum and bass', 'snare', {
 turnpike: W(s => { live(s, { f: 201, len: 0.24, wire: 1, wl: 0.15, late: 0.005, rat: 0.3, st: 1, ring: 0.25, top: 6500, drop: 12 }); s.eq('hp', 160, 0); drive(s, 'hard', 0.35, 1); s.eq('peq', 200, 3.5); s.eq('hsh', 7000, 2.5); }),
 rollercage: W(s => { live(s, { f: 188, len: 0.2, wire: 0.85, wl: 0.1, late: 0.004, rat: 0.5, st: 1, ring: 0.5, top: 5200, drop: 10 }); s.eq('hp', 140, 0); drive(s, 'soft', 0.55, 0.95); s.eq('peq', 900, 2); }) });
add('trap', 'snare', {
 penthouse: W(s => { s.hz('sin', 233, 1, { ph: 60 }); const b = s.hz('sin', 427, 0.6), n = s.n('nse', 1), k = s.n('pink', 0.8), g = s.n('blue', 0.5); s.hit(0.16); s.drop(9, 0.012); s.fall(0.05, b); s.env(0.003, 0.15, 0, 0.15, 25, [s.A.lvl(n), 100]); s.fall(0.007, k); s.fall(0.06, g); never(s, s.bright(7000), 10, 5); s.eq('hp', 200, 0); drive(s, 'soft', 0.35, 1); s.eq('hsh', 8000, 2.5); }) });
add('drill', 'snare', {
 estate: W(s => { s.hz('tri', 286, 0.8); const b = s.hz('sin', 512, 0.8), c = s.hz('sin', 1130, 0.4), n = s.n('nse', 0.9), k = s.n('pink', 1); s.hit(0.1); s.drop(7, 0.008); s.fall(0.04, b); s.fall(0.018, c); s.env(0.002, 0.09, 0, 0.09, 0, [s.A.lvl(n), 100]); s.fall(0.008, k); never(s, s.bright(4600), 12, 6); s.eq('hp', 240, 0); drive(s, 'hard', 0.3, 0.9); s.eq('peq', 1200, 2.5); }) });
add('house', 'clap', {
 loftparty: N(s => { s.hands('nse', 1, 0.6, { rate: 88, burst: 0.05, len: 0.13 }); const p = s.n('pink', 0.6); s.flt('bp', 1250, 0.9); s.hit(0.3, 0); s.fall(0.012, p); s.eq('peq', 1150, 8, 0.03); drive(s, 'soft', 0.35, 1); s.eq('hp', 520, 0); s.side(0.14, 12); }) });
add('techno', 'snare', {
 coldstore: W(s => { s.hz('sin', 176, 0.8); const n = s.n('nse', 1), k = s.n('pink', 0.9), m = s.hz('sqr', 611, 0.35); s.hit(0.2); s.drop(8, 0.01); s.env(0.001, 0.2, 0, 0.2, 0, [s.A.lvl(n), 100]); s.fall(0.006, k); s.fall(0.025, m); s.flt('bp', 2100, 0.7); s.eq('hp', 180, 0); drive(s, 'hard', 0.45, 0.8); s.eq('peq', 2600, 3); }) });
add('trance', 'clap and snare', {
 sunriseset: W(s => { s.hz('sin', 194, 0.9); const h = s.hands('nse', 0.9, 0.7, { rate: 92, burst: 0.05, len: 0.2 }), k = s.n('blue', 0.7), b = s.hz('sin', 355, 0.5); s.hit(0.26); s.drop(9, 0.012); s.fall(0.06, b); s.fall(0.01, k); s.eq('hp', 220, 0); s.eq('peq', 1500, 3); s.eq('hsh', 6500, 4); drive(s, 'soft', 0.25, 1); s.side(0.2, 16); s.room(0.05, 0.35, 0.4, 1); }) });
add('EDM', 'snare', {
 pyrotechnic: W(s => { live(s, { f: 207, len: 0.24, wire: 1, wl: 0.24, late: 0.003, rat: 0, st: 1, ring: 0.2, top: 8000, drop: 14 }); s.eq('hp', 170, 0); drive(s, 'hard', 0.45, 1); s.eq('peq', 205, 4); s.eq('hsh', 6000, 3); s.side(0.16, 14); }) });
add('gabber', 'snare', {
 steeltoe: W(s => { s.hz('tri', 214, 1); const b = s.hz('sqr', 398, 0.4), n = s.n('nse', 1), k = s.n('pink', 1); s.hit(0.2); s.drop(16, 0.016); s.fall(0.05, b); s.env(0.001, 0.17, 0, 0.17, 40, [s.A.lvl(n), 100]); s.fall(0.01, k); s.bright(6000); s.eq('hp', 230, 0); drive(s, 'hard', 0.9, 0.85); s.eq('peq', 1700, 4); s.eq('lp', 11000, 0); }) });
add('hyperpop', 'snare', {
 chromeheart: W(s => { const a = s.hz('sin', 340, 1), m = s.hz('sin', 907, 0.8, { mode: 1, dst: a }), n = s.n('nse', 0.8), q = s.hz('sqr', 1733, 0.4), r = s.hz('sin', 2411, 0.6, { mode: 2, dst: q }), k = s.n('blue', 0.8); s.hit(0.2); s.drop(19, 0.03); s.fall(0.09, m); s.fall(0.06, q); s.env(0.001, 0.12, 0, 0.12, 40, [s.A.lvl(n), 100]); s.fall(0.006, k); s.eq('hp', 260, 0); drive(s, 'hard', 0.7, 1); s.eq('hsh', 7000, 3); }) });
/* ---- SMALL PERCUSSION */
add('minimal techno', 'tiny percussion', {
 dewdrop: P(s => { s.hz('sin', 740, 0.8, { ph: 50 }); s.hit(0.05); s.env(0.02, 0.03, 0, 0.03, 0, [s.A.pitch, 42]); s.eq('hp', 300, 0); }),
 staticspark: P(s => { const n = s.n('nse', 0.9), a = s.hz('sin', 5100, 0.3); s.hit(0.012); s.fall(0.008, a); s.flt('bp', 4800, 1.6); never(s, 0, 28, 0); s.eq('hp', 1800, 0); }),
 fingernail: P(s => { const a = s.hz('sin', 1480, 0.6), b = s.hz('sin', 3370, 0.35), k = s.n('pink', 0.8); s.hit(0.03); s.fall(0.012, b); s.fall(0.004, k); never(s, s.bright(6000), 12, 14); s.eq('hp', 700, 0); }),
 marblerun: P(s => { const a = s.hz('sin', 1120, 0.7), m = s.hz('sin', 1579, 0.45, { mode: 1, dst: a }), k = s.n('nse', 0.3); s.hit(0.07); s.fall(0.02, m); s.fall(0.003, k); s.eq('hp', 500, 0); s.side(0.12, 17); }),
 typewriter: P(s => { const n = s.n('brwn', 1), k = s.n('nse', 0.6), a = s.hz('tri', 2050, 0.35); s.hit(0.03); s.fall(0.014, n); s.fall(0.005, k); s.fall(0.012, a); never(s, s.bright(5000), 20, 10); s.eq('hp', 420, 0); drive(s, 'soft', 0.2, 1); }) });
add('techno', 'tiny percussion', {
 rivet: P(s => { const a = s.hz('sin', 520, 0.8), m = s.hz('sin', 1430, 0.8, { mode: 1, dst: a }), k = s.n('pink', 0.5); s.hit(0.08); s.drop(5, 0.01); s.fall(0.03, m); s.fall(0.004, k); s.eq('hp', 280, 0); drive(s, 'soft', 0.35, 0.9); }),
 pistontap: P(s => { s.hz('sin', 236, 0.9, { ph: 60 }); const a = s.hz('sin', 640, 0.4), n = s.n('brwn', 0.9), k = s.n('pink', 0.4); s.hit(0.09); s.drop(9, 0.012); s.fall(0.03, a); s.fall(0.016, n); s.fall(0.004, k); s.eq('hp', 150, 0); drive(s, 'tube', 0.4, 0.75); }) });
add('house', 'tiny percussion', {
 cuticle: P(s => { s.hz('sin', 505, 0.8, { ph: 60 }); const b = s.hz('sin', 1090, 0.35), n = s.n('brwn', 0.6), k = s.n('pink', 0.5); s.hit(0.09); s.drop(3, 0.012); s.fall(0.03, b); s.fall(0.012, n); s.fall(0.005, k); never(s, s.bright(4200), 14, 8); s.eq('hp', 260, 0); }),
 castaway: B(s => { const a = s.hz('sin', 1870, 0.6), b = s.hz('sin', 2930, 0.45), k = s.n('pink', 0.9), n = s.n('brwn', 0.7); s.hit(0.032); s.fall(0.014, b); s.fall(0.005, k); s.fall(0.01, n); never(s, s.bright(6500), 14, 9); s.eq('hp', 700, 0); box(s, 0.05, 0.2, 0.35); }),
 peppermill: P(s => { s.n('nse', 0.8); s.hit(0.035, 0, 0.012); s.flt('bp', 6200, 1); never(s, 0, 14, 0); s.eq('hp', 3200, 0); }) });
add('trance', 'tiny percussion', {
 raindance: P(s => { const a = s.hz('sin', 988, 0.7), b = s.hz('sin', 1976, 0.25), k = s.n('nse', 0.35); s.hit(0.07); s.drop(12, 0.02); s.fall(0.03, b); s.fall(0.004, k); s.eq('hp', 420, 0); s.side(0.2, 19); }) });
add('trap', 'tiny percussion', {
 snaptrap: P(s => { const n = s.n('nse', 1), a = s.hz('sin', 1650, 0.4), p = s.n('pink', 0.6); s.hit(0.05, 30); s.flt('bp', 2300, 1.4); s.fall(0.01, a); s.fall(0.02, p); never(s, 0, 10, 0); s.eq('hp', 900, 0); drive(s, 'soft', 0.3, 1); s.side(0.1, 11); }),
 doorbell: P(s => { s.hz('sin', 1318, 0.6); const b = s.hz('sin', 3610, 0.25), k = s.n('pink', 0.3); s.hit(0.11); s.fall(0.03, b); s.fall(0.003, k); s.eq('hp', 600, 0); }) });
add('drill', 'tiny percussion', {
 keyring: P(s => { const a = s.hz('sin', 2840, 0.45), b = s.hz('sin', 4390, 0.4), c = s.hz('sin', 6070, 0.3), k = s.n('blue', 0.6); s.hit(0.07); s.fall(0.04, b); s.fall(0.05, c); s.fall(0.004, k); never(s, s.bright(8000), 8, 10); s.eq('hp', 1500, 0); }),
 lockpick: B(s => { s.hz('tri', 812, 0.7); const b = s.hz('sin', 1340, 0.5), k = s.n('pink', 0.9); s.hit(0.045); s.drop(4, 0.006); s.fall(0.02, b); s.fall(0.005, k); never(s, s.bright(5200), 10, 8); s.eq('hp', 380, 0); drive(s, 'soft', 0.3, 1); }) });
add('hyperpop', 'tiny percussion', {
 bubblegum: P(s => { s.hz('sin', 620, 0.8); s.hit(0.06); s.env(0.03, 0.02, 0, 0.02, 60, [s.A.pitch, 62]); s.eq('hp', 260, 0); drive(s, 'soft', 0.3, 1); }),
 tinfoil: P(s => { const a = s.hz('sin', 1890, 0.6), m = s.hz('sin', 2673, 0.9, { mode: 1, dst: a }), b = s.hz('sqr', 3120, 0.3), r = s.hz('sin', 4410, 0.7, { mode: 2, dst: b }); s.hit(0.06); s.drop(8, 0.02); s.fall(0.03, m); s.fall(0.025, b); s.eq('hp', 900, 0); drive(s, 'hard', 0.4, 1); }) });
add('drum and bass', 'tiny percussion', {
 pebbledash: B(s => { s.hz('sin', 668, 0.7, { ph: 60 }); const b = s.hz('sin', 1190, 0.45), k = s.n('pink', 0.9), n = s.n('nse', 0.4); s.hit(0.06); s.drop(4, 0.008); s.fall(0.025, b); s.fall(0.006, k); s.fall(0.02, n); never(s, s.bright(6200), 14, 9); s.eq('hp', 330, 0); drive(s, 'soft', 0.25, 1); }) });
add('jungle', 'tiny percussion', {
 bottlecap: P(s => { s.hz('sin', 1046, 0.5); const b = s.hz('sin', 2210, 0.45), c = s.hz('sin', 3480, 0.25), k = s.n('nse', 0.6); s.hit(0.08); s.fall(0.04, b); s.fall(0.02, c); s.fall(0.005, k); never(s, s.bright(5200), 12, 8); s.eq('hp', 560, 0); drive(s, 'tube', 0.3, 0.8); }) });
add('boom bap', 'tiny percussion', {
 walnutshell: B(s => { s.hz('sin', 455, 0.8, { ph: 60 }); const b = s.hz('sin', 1240, 0.4), n = s.n('brwn', 1), k = s.n('pink', 0.5); s.hit(0.07); s.drop(3, 0.008); s.fall(0.022, b); s.fall(0.015, n); s.fall(0.005, k); never(s, s.bright(2800), 14, 8); s.eq('hp', 220, 0); drive(s, 'tube', 0.25, 0.7); }) });
add('breakbeat', 'tiny percussion', {
 jinglekey: P(s => { [5230, 6480, 7910].forEach(f => s.hz('sqr', f, 0.2, { phm: 1 })); const n = s.n('nse', 0.6), k = s.n('blue', 0.7); s.flt('hp', 4800, 0.7); s.hit(0.06, 0, 0.002); s.fall(0.03, n); s.fall(0.006, k); never(s, s.bright(8000), 12, 6); }) });
/* ---- CYMBALS, gentle */
add('house', 'gentle ride', {
 candlelight: C(s => { crash(s, 2.1, 0.14, 0.4); const t = s.hz('sin', 2960, 0.16), u = s.hz('sin', 4270, 0.1), n = s.n('nse', 0.22); s.flt('hp', 2400, 0.6); dim(s, 3800, 0.4, 42); s.hit(0.8, 0, 0.004); s.fall(0.25, t); s.fall(0.14, u); s.eq('peq', 3600, -4); }) });
add('drum and bass', 'gentle ride', {
 silverlining: C(s => { metal(s, 3.1, 0.13, [205.3, 369.6, 540, 800]); const n = s.n('nse', 0.34), t = s.hz('sin', 3730, 0.14), k = s.n('pink', 0.3); s.flt('hp', 3600, 0.6); dim(s, 5600, 0.2, 40); s.hit(0.5, 0, 0.002); s.fall(0.09, t); s.fall(0.005, k); s.eq('peq', 3800, -3); }) });
add('trance', 'gentle crash', {
 seafoam: C(s => { crash(s, 3, 0.16, 0.5); const n = s.n('nse', 0.75); s.flt('hp', 3200, 0.5); dim(s, 5200, 0.7, 45); s.hit(2.1, 0, 0.02); s.eq('peq', 3600, -5); s.side(0.2, 15); }) });
add('boom bap', 'gentle crash', {
 gatefold: C(s => { crash(s, 1.9, 0.2, 0.7); const n = s.n('pink', 0.7); s.flt('hp', 1700, 0.5); dim(s, 3000, 0.4, 42); s.hit(1.3, 0, 0.008); s.eq('peq', 3200, -4); s.eq('lp', 9000, 0); }) });
add('breakbeat', 'gentle splash', {
 papercrane: C(s => { crash(s, 3.6, 0.18, 0.4); const n = s.n('nse', 0.6); s.flt('hp', 4200, 0.6); dim(s, 5600, 0.15, 42); s.hit(0.42, 0, 0.004); s.eq('peq', 4200, -4); }) });
add('minimal techno', 'gentle cymbal', {
 breathmark: C(s => { const n = s.n('nse', 0.7); metal(s, 4.2, 0.07, [304.4, 522.7, 800]); s.flt('hp', 6000, 0.5); s.hit(0.55, 0, 0.03); s.eq('peq', 5000, -3); s.side(0.18, 13); }) });
/* ---- HATS */
add('trap', 'hat', { icedout: H(s => { metal(s, 1.25, 0.42); const k = s.n('blue', 0.4); s.flt('hp', 7600, 0.9); s.hit(0.042, 0); s.fall(0.006, k); s.bright(9000); s.lfo({ wav: 4, rate: 9, ltr: 1 }, [s.A.pitch, 4]) /* pitch only: a lowpass this high, thrown higher at random, whistles at 24kHz */; s.eq('hp', 6000, 0); }) });
add('jungle', 'hat', { ragtop: H(s => { const n = s.n('nse', 0.8); metal(s, 1.6, 0.3, [245, 365, 437, 619]); s.flt('hp', 4400, 0.7); s.hit(0.1, 0, 0.002); never(s, s.bright(6500), 18, 6); s.eq('peq', 5800, 2.5); drive(s, 'tube', 0.25, 0.85); }) });
add('EDM', 'open hat', { bigtop: H(s => { const n = s.n('nse', 0.85); metal(s, 2.4, 0.28, [205.3, 369.6, 540, 800]); s.flt('hp', 7000, 0.7); s.hit(0.3, -80); s.eq('peq', 9500, 2.5); drive(s, 'soft', 0.2, 1); s.side(0.12, 12); }) });
add('techno', 'open hat', { lasttrain: H(s => { metal(s, 1.12, 0.45); const n = s.n('nse', 0.35); s.flt('hp', 5400, 0.9); s.hit(0.26, -60); s.bright(8000); drive(s, 'soft', 0.4, 0.9); s.eq('hp', 4600, 0); }) });
/* THE GENRES' OWN BEATS. A page is 4 seconds: 120 is 8 beats (32 steps), 180 is 12 (48). X loud, x less, o soft, g a ghost */
const V = { X: 1, x: 0.75, o: 0.5, g: 0.28 }, R3 = a => a + a + a, R2 = a => a + a;
const line = (str, len = 0.12, sw = 0) => { const st = 8 / str.length, o = []; [...str].forEach((c, i) => { if (V[c]) o.push([+((i + (i % 2 ? sw : 0)) * st).toFixed(4), len, 48, V[c]]); }); return o; };
const four = 'X...X...X...X...', two = '....X.......X...';
LAB.beats5 = {
 'boom bap': { sw: 0.28, snr: '....X..g.g..X.......X..g.g..X..o', kik: 'X.x.......X.....X.x....x..X.....', hh: 'X.x.X.x.X.x.X.x.X.x.X.x.X.x.X.xx', perc: '..o...X..o....x...o...X....o..x.' },
 breakbeat: { sw: 0.1, snr: '....X..g.g..X..g....X..o.g..X.oo', kik: 'X.X.......X.....X.X....x..X.....', hh: R2('X.x.X.x.X.x.X.x.'), perc: 'x..o..X..o..x...x..o..X..o..xoo.' },
 jungle: { snr: '....X..g.g..X..g....X..g.g..X..g....X..g.g....X.', kik: 'X.X.......XX....X.X.......XX....X.X.......X.....', hh: R3('X.x.X.x.X.x.X.x.'), perc: R3('..X..x....X..xo.') },
 'drum and bass': { snr: '....X..g....X.g.....X..g....X.......X..g....X.gg', kik: 'X.........X.....X.........X.....X..x......X.....', hh: R3('X.x.X.x.X.x.X.xo'), perc: R3('...X..o...X..o.x') },
 trap: { snr: R2('........X.......'), kik: 'X......X..x.....X.....X...X..x..', hh: 'X.X.X.X.XxX.X.X.X.X.XxxxX.X.X.XX', perc: '...X..x.....X.....X..x....X...xo' },
 drill: { snr: '........X...................X...', kik: 'X..........x....X.....X...x.....', hh: 'X..X..X.X..X..X.X..X..X.X..XxxX.', perc: '...X..X....X..x....X..X...x...X.' },
 house: { snr: R2(two), kik: R2(four), hh: R2('..X...X...X...X.'), perc: 'x..X..x..X..x.X.x..X..x..Xo.x.Xo' },
 techno: { snr: R2(two), kik: R2(four), hh: R2('..X...X...X...X.'), perc: R2('..x..X..x..X..xo') },
 'minimal techno': { snr: R2('....X.......X..g'), kik: R2(four), hh: R2('..x...x...x...x.'), perc: '.x.X..o..x.Xo..x.x.X..o.xx.X.oox' },
 trance: { snr: R2(two), kik: R2(four), hh: R2('..X...X...X...X.'), perc: R2('X..x..X..x..X.x.') },
 EDM: { snr: R2(two), kik: R2(four), hh: R2('..X...X...X...X.'), perc: R2('X..x..X..x..X.x.') },
 gabber: { snr: R3(two), kik: R3(four), hh: R3('..X...X...X...X.'), perc: R3('..X..X..X..X..X.') },
 hyperpop: { snr: '....X..x....X.x.....X..x....X.xx', kik: 'X..X..X...X.X...X..X..X...X.X.x.', hh: R2('X.X.X.X.X.X.XxX.'), perc: '..X..X.X..X..Xxx..X..X.X..X.XxXx' } };
for (const g in LAB.beats5) { const b = LAB.beats5[g], k = 'g5-' + g; for (const c of ['snr', 'hh', 'perc']) LAB.lines[k + '-' + c] = line(b[c], c === 'hh' ? 0.1 : 0.12, b.sw || 0); LAB.lines[k + '-wood'] = LAB.lines[k + '-perc']; LAB.lines[k + '-cymb'] = line('X' + '.'.repeat(31), 1); LAB.lines[k + '-ride'] = line(b.hh.length === 48 ? R3('X.x.X.x.X.x.X.x.') : R2('X.x.X.x.X.x.X.x.'), 0.2, b.sw || 0); }
})();
