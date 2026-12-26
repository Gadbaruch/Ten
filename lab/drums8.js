/* DRUMS, ROUND 8: KICKS, WITH A REAL HIT ON TOP. ROUND 7 SAID (37 of 41): layers of real hits inside a synth drum are the way. GAD: "i think you need another
   round of kicks". The last kicks (round 4) were pure synthesis, so none of them has had this yet.
   THREE FAMILIES he has kept or made: heavy and long (46 to 50Hz, there by 20ms, 250ms and more), a short knock (55 to 66Hz, 80 to 190ms), and his own TUVTR
   (a slide of 29 semitones over 130ms, a bell in it, one drive).
   ONE LOW END. The sub is one sine and it alone bends (`fallto` turns that layer's ratio, not the voice), so the real hit keeps its own pitch. The real hit is
   tuned up out of the sub's way and shut in 20 to 80ms: two lows at once cancel each other. */
(() => {
const { drive } = LAB.leadkit, F = LAB.drumkit3.as('kik'), V = LAB.beats5;
const S8 = LAB.drums8 = {}, GEN = LAB.genre8 = {};
const add = (genre, what, set) => { for (const k in set) { S8[k] = set[k]; GEN[k] = [genre, what]; } };
const K = f => F((s, A) => {
  const play = (f, a, rat, sst, d) => { const i = s.o('smp', rat, a, { smp: { f }, lps: 1, sst, sen: 1, phm: 0 }); s.env(0.0003, d, 0, d, 0, [A.lvl(i), 100]); return i; };
  s.top = (f, a, rat, d) => play('oneshots/' + f + '.flac', Math.min(1, +(a * 1.3).toFixed(2)), rat, 0, d);
  s.tex = (f, a, sst, d, rat = 1) => play(f + '.mp3', a, rat, sst, d);
  s.fallto = (is, st, t, crv = 0) => s.env(0.0003, t, 0, t, crv, ...is.map(i => [['osc', i, 'rat', 'ratio'], +(100 * Math.sqrt(st / 48)).toFixed(1)]));
  /* THE FRONT: a second sine in step with the first, bent by the same fall and gone in 70ms. Without it these were one flat hum (peak 2 to 4dB over average; his keepers 4 to 6, the short ones 9 to 17) */
  s.front = (hz, a, st, t, crv, ph, w, d) => { const i = s.hz(w, hz, +(a * 0.75).toFixed(3), { ph }), j = s.hz(w, hz, 0.7, { ph }); if (st) s.fallto([i, j], st, t, crv); s.env(0.0003, d, 0, d, 0, [A.lvl(j), 100]); return i; };
  s.sub = (hz, a = 0.9, st = 20, t = 0.016, ph = 90, w = 'sin') => s.front(hz, a, st, t, 0, ph, w, 0.07);
  s.slide = (hz, a = 0.9, st = 29, t = 0.15, crv = 140, w = 'sin') => s.front(hz, a, st, t, crv, 60, w, 0.1);
  s.bell = (to, r, a, d) => { const m = s.hz('bel', r, a, { mode: 1, dst: to }); s.env(0.0003, d, 0, d, 120, [A.lvl(m), 100]); return m; };
  s.crack = (hz, a, d = 0.008) => s.fall(d, s.hz('tri', hz, a));
  s.bus = (c, d, mix, low = 2.5, dip = -4, push = 2.5, at = 3200) => { drive(s, c, +(d * 0.5).toFixed(2), mix); if (low) s.eq('lsh', 85, low); if (dip) s.eq('peq', 340, dip); if (push) s.eq('peq', at, push); };
  f(s, A); });
for (const g in V) { const b = V[g].kik, st = 8 / b.length, L = { X: 1, x: 0.75, o: 0.5 }; LAB.lines['g5-' + g + '-kik'] = [...b].map((c, i) => [+((i + (i % 2 ? V[g].sw || 0 : 0)) * st).toFixed(4), 0.12, 48, L[c]]).filter(e => e[3]); }
add('techno', 'kick', {
 concretefloor: K(s => { s.top('kick/tr8-kick-12', 0.5, 1.9, 0.04); s.top('acoustic/dry/kick', 0.35, 2.4, 0.03); s.sub(48.5, 0.95, 21); s.crack(1500, 0.3); s.hit(0.56, 30); s.bright(2800); s.bus('tube', 0.6, 0.75); }),
 generator: K(s => { s.top('kick/rx5-kick-07', 0.5, 1.8, 0.04); const i = s.sub(47, 0.9, 22); s.tex('drone', 0.4, 0.3, 0.16, 1); s.hit(0.62, 30); s.bright(1900); s.bus('hard', 0.55, 0.6, 2, -3, 3, 1500); }),
 ratchetstrap: K(s => { s.top('acoustic/rock/rim', 0.35, 1.2, 0.025); const i = s.slide(46, 0.95, 27, 0.13); s.bell(i, 380, 0.5, 0.07); s.hit(0.45, 30); s.bright(3200); s.bus('soft', 0.6, 0.8, 2, -3, 3, 2400); }) });
add('minimal techno', 'kick', {
 feltstep: K(s => { s.top('acoustic/jazz/kick', 0.6, 1.7, 0.045); s.sub(52, 0.9, 14, 0.012, 70); s.hit(0.30, 30); s.bright(1200); s.eq('lsh', 85, 2); s.eq('peq', 320, -3); }),
 dewpoint: K(s => { s.tex('rain', 0.5, 0.2, 0.02, 1.2); s.top('kick/mrk2-kick-01', 0.5, 1.6, 0.03); s.sub(55, 0.9, 16, 0.012); s.hit(0.24, 30); s.bright(3200); s.bus('soft', 0.2, 1, 2, -3, 0); }) });
add('house', 'kick', {
 marblefloor: K(s => { s.top('kick/tr8-kick-12', 0.7, 1.35, 0.06); s.top('hat-closed/linn-hat-closed-04', 0.2, 1, 0.012); s.sub(51, 0.9, 20); s.hit(0.40, 30); s.bright(3600); s.bus('soft', 0.35, 0.95, 2.5, -4, 2.5, 3400); }),
 citrus: K(s => { s.top('acoustic/funk/kick', 0.6, 1.6, 0.05); s.sub(54, 0.9, 17, 0.013); s.crack(2200, 0.3, 0.006); s.hit(0.29, 30); s.bright(3800); s.bus('soft', 0.3, 1, 2, -5, 3, 4000); }),
 deepend: K(s => { s.top('kick/cr78-kick-02', 0.6, 1.5, 0.06); s.sub(48, 0.95, 14, 0.02, 70); s.fall(0.14, s.hz('tri', 96, 0.25)); s.hit(0.60, 30); s.bright(900); s.bus('tube', 0.3, 0.8, 2, -2, 0); }) });
add('trance', 'kick', {
 lighthouse: K(s => { s.top('kick/dr5-kick-11', 0.55, 1.8, 0.035); s.top('clap/tr8-clap-01', 0.2, 1.2, 0.012); s.sub(51.5, 0.95, 23, 0.018); s.crack(2800, 0.35, 0.006); s.hit(0.36, 30); s.bright(4600); s.bus('soft', 0.5, 0.95, 2.5, -5, 3.5, 4000); }),
 slingshot: K(s => { const i = s.slide(49, 0.95, 25, 0.1, 160); s.bell(i, 520, 0.35, 0.04); s.top('kick/tr505-kick-01', 0.4, 2, 0.03); s.hit(0.38, 30); s.bright(4200); s.bus('soft', 0.45, 0.95, 2.5, -4, 3, 3600); }) });
add('EDM', 'kick', {
 mainstage: K(s => { s.top('acoustic/big/kick', 0.4, 1.8, 0.05); s.top('snare/tr8-snare-12', 0.25, 0.9, 0.02); s.sub(49, 1, 24, 0.02); s.crack(3000, 0.4, 0.007); s.hit(0.56, 30); s.bright(5000); s.bus('hard', 0.4, 0.95, 3, -5, 3, 4200); }),
 pyramid: K(s => { s.top('acoustic/rock/kick', 0.6, 2, 0.05); const i = s.slide(48, 1, 28, 0.12); s.top('perc/rx5-perc-13', 0.25, 0.9, 0.03); s.hit(0.62, 30); s.bright(4400); s.bus('soft', 0.65, 0.9, 2.5, -4, 3, 3000); }) });
add('gabber', 'kick', {
 rotterdust: K(s => { s.top('kick/rx5-kick-07', 0.6, 1.5, 0.06); s.slide(50, 1, 27, 0.16, 120); s.hit(0.43, -40); s.bright(4200); s.eq('peq', 180, 4); drive(s, 'hard', 0.95, 1); s.eq('peq', 420, -3); s.eq('lsh', 90, 3); s.eq('lp', 6500, 0); }),
 wreckingball: K(s => { s.top('acoustic/dry/snare', 0.35, 0.7, 0.05); const i = s.slide(48, 1, 26, 0.12, 100, 'tri'); s.hit(0.48, -60); s.bright(5000); drive(s, 'fuzz', 0.7, 0.8); s.eq('peq', 300, -4); s.eq('lsh', 85, 4); s.eq('peq', 2600, 3); }) });
add('hyperpop', 'kick', {
 bubblewrap: K(s => { s.top('fx/dr5-fx-02', 0.4, 1, 0.03); const i = s.slide(52, 1, 32, 0.11, 100); s.bell(i, 700, 0.5, 0.05); s.hit(0.38, 30); s.bright(6000); s.bus('hard', 0.8, 0.95, 2.5, -3, 3, 4600); }),
 candycrusher: K(s => { s.top('kick/rx5-kick-11', 0.6, 1.8, 0.05); s.sub(50, 1, 24, 0.022); s.hit(0.58, -30); s.bright(4800); s.sat('crush', 0.3, 0.3, 0.8); s.bus('hard', 0.7, 0.9, 2, -3, 3, 3000); }) });
add('trap', 'kick', {
 goldchain: K(s => { s.top('kick/linn-kick-02', 0.6, 1.7, 0.04); s.sub(44, 0.95, 20, 0.016); s.crack(1900, 0.25); s.hit(1.00, 30); s.bright(2600); s.bus('soft', 0.35, 0.85, 2, -3, 3, 2800); }),
 backseat: K(s => { s.top('acoustic/vint/kick', 0.6, 1.7, 0.04); s.top('rim/linn-rim-01', 0.2, 0.8, 0.015); s.sub(46, 0.95, 17, 0.014); s.fall(0.3, s.hz('tri', 92, 0.18)); s.hit(0.96, 30); s.bright(2200); s.bus('tube', 0.5, 0.65, 2, -3, 3, 2200); }) });
add('drill', 'kick', {
 midnightbus: K(s => { s.top('kick/tr505-kick-01', 0.6, 1.8, 0.03); s.sub(47, 0.95, 24, 0.024); s.hit(0.97, 30); s.bright(2400); s.bus('hard', 0.35, 0.75, 2, -4, 3, 2600); }),
 elevatorpitch: K(s => { s.top('wood/dr5-wood-03', 0.3, 0.8, 0.02); const i = s.slide(45, 0.95, 24, 0.17, 160); s.bell(i, 300, 0.35, 0.09); s.hit(0.90, 30); s.bright(2600); s.bus('soft', 0.5, 0.8, 2, -3, 2.5, 2400); }) });
add('boom bap', 'kick', {
 oldcouch: K(s => { s.top('kick/linn-kick-02', 0.85, 1.05, 0.09); s.top('acoustic/funk/kick', 0.4, 1.5, 0.05); s.sub(57, 0.75, 9, 0.014, 60); s.hit(0.26, 30); s.bright(1700); s.bus('tube', 0.6, 0.7, 2, -2, 3.5, 2600); }),
 crateback: K(s => { s.top('acoustic/vint/kick', 0.85, 1.25, 0.08); s.tex('rain', 0.35, 0.4, 0.06); s.sub(60, 0.75, 8, 0.012, 60); s.hit(0.21, 30); s.bright(1500); s.sat('crush', 0.25, 0.3, 0.7); s.bus('soft', 0.5, 0.75, 2.5, -2, 3, 2200); }) });
add('breakbeat', 'kick', {
 sneakerbox: K(s => { s.top('acoustic/funk/kick', 0.9, 1.25, 0.08); s.top('acoustic/dry/kick', 0.4, 2, 0.03); s.sub(58, 0.75, 10, 0.012); s.hit(0.24, 30); s.bright(3000); s.bus('soft', 0.55, 0.9, 2.5, -4, 3.5, 3200); }),
 pavement: K(s => { s.top('acoustic/rock/kick', 0.85, 1.35, 0.08); s.top('kick/rx5-kick-09', 0.5, 1.6, 0.04); s.sub(55, 0.85, 12, 0.013); s.hit(0.25, 30); s.bright(3400); s.bus('tube', 0.5, 0.85, 2.5, -5, 3, 3600); }) });
add('jungle', 'kick', {
 tapeloop: K(s => { s.top('acoustic/funk/kick', 0.9, 1.6, 0.07); s.top('acoustic/funk/hat-closed', 0.25, 1, 0.03); s.sub(62, 0.8, 10, 0.012); s.hit(0.19, 30); s.bright(2600); s.bus('tube', 0.7, 0.8, 2, -2, 3, 1800); }),
 soundsystem: K(s => { s.top('acoustic/brsh/kick', 0.8, 1.5, 0.06); s.sub(49, 0.95, 16, 0.016); s.crack(1600, 0.3); s.hit(0.80, 30); s.bright(1900); s.bus('soft', 0.5, 0.8, 2.5, -3, 3, 2200); }) });
add('drum and bass', 'kick', {
 steeltoecap: K(s => { s.top('kick/rx5-kick-07', 0.6, 1.7, 0.04); s.top('acoustic/dry/kick', 0.45, 2.2, 0.03); s.sub(56, 1, 20, 0.014); s.crack(2600, 0.4, 0.006); s.hit(0.21, 30); s.bright(4600); s.bus('hard', 0.5, 0.95, 3, -6, 3.5, 3800); }),
 pistonhead: K(s => { s.top('acoustic/rock/tom', 0.35, 1.8, 0.04); s.top('kick/dr5-kick-11', 0.5, 1.9, 0.03); const i = s.slide(53, 1, 24, 0.07, 150); s.hit(0.24, 30); s.bright(4200); s.bus('soft', 0.8, 0.9, 3, -5, 3, 2800); }) });
})();
