/* DRUMS, ROUND 6: A REAL HIT INSIDE A SYNTH DRUM. ROUND 5 SAID (22 of 47): tiny percussion 13 of 21, hats 4 of 4, but every "live" snare died, 10 of 10, and
   5 of 6 cymbals. GAD: "you still have more work to figure out how to do very good synth drums, maybe you should combine with samples".
   So the sample gives what synthesis does badly (loose wires, a room in the wood, dense metal) and is cut to length by its own envelope; the synth gives what a
   sample cannot: a body tuned to the song, a drop, a crack, drive that follows the hand. Never the sample alone.
   Everything here is already in samples/oneshots (CC0 or public domain, and TEN's own acoustic kits).  */
(() => {
const { drive } = LAB.leadkit, { box } = LAB.pluckkit, { as } = LAB.drumkit3;
const S6 = LAB.drums6 = {}, GEN = LAB.genre6 = {};
const add = (genre, what, set) => { for (const k in set) { S6[k] = set[k]; GEN[k] = [genre, what]; } };
const kit6 = cat => { const F = as(cat); return f => F((s, A) => {
  /* file, level, ratio to its own pitch on the home key, d: how long it may ring (0 = all of it), a: attack */
  s.hitof = (f, a, rat = 1, d = 0, at = 0.0003) => { const i = s.o('smp', +(rat * LAB.SMPHOME).toFixed(4), a, { smp: { f: 'oneshots/' + f + '.flac' }, lps: 1, sst: 0, sen: 1, phm: 0 }); if (d || at > 0.001) s.env(at, d || 2, 0, d || 2, 0, [A.lvl(i), 100]); return i; };
  s.never = (cut = 12, pit = 6) => s.lfo({ wav: 4, rate: 9, ltr: 1 }, [A.pitch, pit]);
  s.body = (hz, a, d, drop, w = 'sin') => { const i = s.hz(w, hz, a, { ph: 50 }); if (drop) s.drop(drop, 0.014); s.fall(d, i); return i; };
  s.crack = (hz, a, d = 0.012, w = 'tri') => s.fall(d, s.hz(w, hz, a));
  f(s, A); }); };
LAB.SMPHOME = LAB.SMPHOME || 1;
const N = kit6('snr'), C = kit6('cymb'), P = kit6('perc'), B = kit6('wood'), H = kit6('hh');
add('breakbeat', 'snare', {
 blockparty: N(s => { s.hitof('acoustic/funk/snare', 0.95, 1, 0.3); s.body(207, 0.35, 0.09, 5); s.crack(1900, 0.18); s.hit(0.55, 0); s.never(); s.bright(5200); drive(s, 'soft', 0.3, 0.95); s.eq('peq', 210, 2); s.eq('hsh', 6500, 3); }),
 sweatbox: N(s => { s.hitof('acoustic/rock/snare', 0.85, 1.06, 0.26); s.hitof('snare/linn-snare-03', 0.4, 1.2, 0.12); s.body(196, 0.3, 0.08, 7); s.hit(0.5, 0); s.never(); s.bright(5600); drive(s, 'tube', 0.35, 0.95); s.eq('peq', 480, -4); s.eq('peq', 190, 3); }) });
add('jungle', 'snare', {
 ruffcut: N(s => { s.hitof('acoustic/funk/snare', 1, 1.36, 0.17); s.body(282, 0.25, 0.06, 5); s.crack(2400, 0.22, 0.008); s.hit(0.4, 0); s.never(); s.bright(5200); drive(s, 'tube', 0.55, 0.9); s.eq('hp', 180, 0); s.eq('peq', 1200, 3); }),
 rinseout: N(s => { s.hitof('acoustic/vint/snare', 1, 1.42, 0.2); s.hitof('hat-closed/linn-hat-closed-04', 0.4, 1, 0.09); s.body(258, 0.3, 0.07, 6); s.hit(0.4, 0); s.never(); s.bright(5600); drive(s, 'soft', 0.5, 0.95); s.eq('hp', 170, 0); s.eq('hsh', 5000, 4); }) });
add('drum and bass', 'snare', {
 overpass: N(s => { s.hitof('acoustic/dry/snare', 0.8, 1.1, 0.2); s.hitof('snare/tr8-snare-12', 0.45, 1.05, 0.14); s.body(200, 0.75, 0.1, 13); s.crack(1500, 0.3, 0.01); s.hit(0.45, 0); s.never(0, 4); s.bright(7000); drive(s, 'hard', 0.4, 1); s.eq('peq', 200, 3); s.eq('peq', 480, -3); }),
 nightshift: N(s => { s.hitof('snare/rx5-snare-15', 0.85, 1.1, 0.18); s.hitof('acoustic/rock/snare', 0.4, 1.3, 0.12); s.body(188, 0.8, 0.09, 12); s.hit(0.42, 0); s.never(0, 4); s.bright(6500); drive(s, 'soft', 0.6, 1); s.eq('peq', 190, 3); s.eq('hsh', 7000, 3); }) });
add('boom bap', 'snare', {
 cassettedeck: N(s => { s.hitof('acoustic/vint/snare', 1, 0.95, 0.22); s.body(188, 0.45, 0.08, 7); const k = s.n('pink', 0.7); s.fall(0.008, k); s.hit(0.45, 0); s.never(0, 8); s.bright(4200); drive(s, 'tube', 0.5, 0.75); s.eq('peq', 200, 2.5); s.eq('peq', 3200, 3); }),
 cornershop: N(s => { s.hitof('snare/linn-snare-03', 0.95, 0.92, 0.25); s.hitof('acoustic/funk/snare', 0.4, 0.9, 0.16); s.crack(1300, 0.25, 0.012); s.hit(0.4, 0); s.never(0, 8); s.bright(4600); drive(s, 'soft', 0.55, 0.8); s.eq('hsh', 4000, 4); }) });
add('trap', 'snare', {
 goldtooth: N(s => { s.hitof('snare/tr808-snare-17', 0.9, 1.26, 0.2); s.hitof('clap/tr8-clap-01', 0.5, 1.1, 0.12); s.body(236, 0.4, 0.06, 9); s.hit(0.45, 0); s.never(0, 4); s.bright(8000); drive(s, 'soft', 0.4, 1); s.eq('hp', 180, 0); s.eq('hsh', 7000, 3); }) });
add('drill', 'snare', {
 fireescape: N(s => { s.hitof('acoustic/dry/rim', 0.9, 1.18, 0.12); s.hitof('snare/tr808-snare-22', 0.5, 1.5, 0.09); s.body(296, 0.4, 0.045, 7, 'tri'); s.hit(0.3, 0); s.never(0, 5); s.bright(6000); drive(s, 'hard', 0.35, 0.95); s.eq('hp', 220, 0); s.eq('peq', 2200, 3); }) });
add('house', 'snare', {
 poolside: N(s => { s.hitof('snare/tr8-snare-14', 0.85, 1.05, 0.2); s.hitof('clap/linn-clap-01', 0.5, 1.1, 0.14); s.body(210, 0.3, 0.07, 6); s.hit(0.4, 0); s.never(0, 4); s.bright(6500); drive(s, 'soft', 0.3, 1); s.eq('hsh', 6000, 3); s.side(0.1, 11); }) });
add('techno', 'clap', {
 pressurevalve: N(s => { s.hitof('clap/tr8-clap-07', 0.9, 0.94, 0.17); s.hitof('acoustic/orch/snare', 0.3, 1.5, 0.08); const m = s.hz('sin', 1240, 0.3); s.fall(0.02, m); s.hit(0.35, 0); s.never(0, 4); s.bright(6000); s.eq('hp', 350, 0); drive(s, 'hard', 0.45, 0.95); s.eq('peq', 2400, 2.5); }) });
add('minimal techno', 'snare', {
 paperclip: N(s => { s.hitof('acoustic/orch/rim', 0.9, 1.5, 0.05); s.hitof('clap/tr808-clap-01', 0.35, 1.3, 0.05); s.body(320, 0.25, 0.03, 4); s.hit(0.2, 0); s.never(0, 8); s.bright(6000); s.eq('hp', 240, 0); drive(s, 'soft', 0.2, 1); }) });
add('trance', 'clap and snare', {
 skylight: N(s => { s.hitof('clap/tr8-clap-01', 0.8, 1, 0.2); s.hitof('snare/tr8-snare-12', 0.6, 1.1, 0.2); s.hitof('acoustic/big/snare', 0.35, 1.2, 0.3); s.body(214, 0.35, 0.07, 9); s.hit(0.5, 0); s.bright(8000); drive(s, 'soft', 0.35, 1); s.eq('hp', 180, 0); s.eq('hsh', 7000, 3); s.side(0.16, 15); }) });
add('EDM', 'snare', {
 bigdrop: N(s => { s.hitof('acoustic/big/snare', 0.8, 1.05, 0.38); s.hitof('snare/rx5-snare-14', 0.6, 1.1, 0.2); const n = s.n('nse', 0.3); s.env(0.002, 0.3, 0, 0.3, 0, [s.A.lvl(n), 100]); s.body(204, 0.8, 0.11, 14); s.hit(0.7, 0); s.bright(8000); drive(s, 'hard', 0.45, 1); s.eq('peq', 200, 3); s.eq('peq', 420, -3); s.side(0.14, 14); }) });
add('gabber', 'snare', {
 steelworks: N(s => { s.hitof('snare/rx5-snare-10', 0.9, 1.15, 0.25); s.hitof('acoustic/rock/snare', 0.5, 1.2, 0.16); s.body(220, 0.7, 0.08, 16, 'tri'); s.hit(0.5, 0); s.bright(7000); s.eq('hp', 200, 0); drive(s, 'hard', 0.95, 0.9); s.eq('peq', 1800, 3); }) });
add('hyperpop', 'snare', {
 glitterbomb: N(s => { s.hitof('snare/dr5-snare-35', 0.85, 1.4, 0.2); s.hitof('cowbell/tr808-cowbell-01', 0.35, 1.9, 0.07); const a = s.hz('sin', 410, 0.5), m = s.hz('sin', 1093, 0.7, { mode: 1, dst: a }); s.fall(0.1, a); s.fall(0.05, m); s.drop(16, 0.03); s.hit(0.4, 0); s.bright(9000); drive(s, 'hard', 0.7, 1); s.eq('hp', 260, 0); s.eq('hsh', 7000, 3); }) });
/* ---- CYMBALS: real metal, softened, and a note under it */
add('house', 'gentle ride', {
 lateglow: C(s => { s.hitof('acoustic/jazz/ride', 0.8, 1, 1.6, 0.002); const t = s.hz('sin', 3120, 0.04), u = s.hz('sin', 4710, 0.03); s.fall(0.5, t); s.fall(0.3, u); s.hit(2.2, 0); s.bright(5200); s.eq('hp', 300, 0); s.eq('peq', 3600, -3); drive(s, 'soft', 0.2, 1); }) });
add('drum and bass', 'gentle ride', {
 silktop: C(s => { s.hitof('ride/rx5-ride-02', 0.7, 1.18, 0.5, 0.002); s.hitof('acoustic/latn/ride', 0.35, 1, 0.35); s.hit(0.9, 0); s.bright(5600); s.eq('hp', 480, 0); s.eq('peq', 3800, -3); s.eq('hsh', 9000, 2); }) });
add('techno', 'gentle ride', {
 slowbrass: C(s => { s.hitof('ride/linn-ride-01', 0.75, 0.94, 0.9, 0.002); const a = s.hz('sqr', 2470, 0.05, { phm: 1 }), m = s.hz('sin', 3463, 0.4, { mode: 1, dst: a }); s.fall(0.4, a); s.hit(1.4, 0); s.bright(5200); s.eq('hp', 420, 0); s.eq('peq', 3300, -3); drive(s, 'soft', 0.25, 0.95); }) });
add('trance', 'gentle crash', {
 firstlight: C(s => { s.hitof('acoustic/big/cymbal', 0.85, 1.05, 7, 0.015); const n = s.n('nse', 0.12); s.env(0.03, 1.6, 0, 1.6, 0, [s.A.lvl(n), 100]); s.hit(7, 0); s.bright(5600); s.eq('hp', 420, 0); s.eq('peq', 3200, -4); s.side(0.18, 15); }) });
add('boom bap', 'gentle crash', {
 attic: C(s => { s.hitof('acoustic/vint/cymbal', 0.9, 0.96, 6, 0.004); s.hit(6, 0); s.never(0, 5); s.bright(3400); s.eq('hp', 260, 0); drive(s, 'tube', 0.25, 0.75); s.eq('peq', 2800, -3); }) });
add('breakbeat', 'gentle splash', {
 teaspoon: C(s => { s.hitof('acoustic/orch/cymbal', 0.8, 1.35, 1.1, 0.002); s.hitof('acoustic/dry/cymbal', 0.4, 1.3, 0.6); s.hit(1.6, 0); s.bright(5600); s.eq('hp', 700, 0); s.eq('peq', 4000, -3); }) });
add('jungle', 'gentle ride', {
 oldtin: C(s => { s.hitof('acoustic/vint/ride', 0.9, 1.1, 0.6, 0.001); s.hit(1, 0); s.never(0, 6); s.bright(5600); s.eq('hp', 1100, 0); drive(s, 'tube', 0.3, 0.9); s.eq('peq', 3400, -2); }) });
/* ---- SMALL THINGS */
add('minimal techno', 'tiny percussion', {
 doorhinge: B(s => { s.hitof('acoustic/latn/rim', 0.8, 1.9, 0.035); const a = s.hz('sin', 1340, 0.35); s.fall(0.03, a); s.hit(0.12, 0); s.never(0, 10); s.bright(5600); s.eq('hp', 420, 0); }),
 sugarshake: P(s => { s.hitof('acoustic/dry/shaker', 0.8, 1.1, 0.06); const a = s.hz('sin', 6100, 0.05); s.fall(0.02, a); s.hit(0.15, 0); s.never(0, 8); s.bright(7000); s.eq('hp', 2600, 0); }) });
add('house', 'tiny percussion', {
 fingertap: P(s => { s.hitof('conga/tr8-conga-01', 0.8, 1.7, 0.07); s.crack(1700, 0.2, 0.01, 'sin'); s.hit(0.18, 0); s.never(0, 8); s.bright(5000); s.eq('hp', 220, 0); drive(s, 'soft', 0.2, 1); }),
 tinlid: P(s => { s.hitof('acoustic/latn/cowbell', 0.7, 1.8, 0.05); const a = s.hz('sin', 2210, 0.2); s.fall(0.04, a); s.hit(0.15, 0); s.never(0, 7); s.bright(5600); s.eq('hp', 600, 0); }) });
add('techno', 'tiny percussion', {
 boltaction: P(s => { s.hitof('rim/linn-rim-01', 0.85, 0.8, 0.05); const a = s.hz('sin', 460, 0.5), m = s.hz('sin', 1270, 0.6, { mode: 1, dst: a }); s.fall(0.05, a); s.fall(0.02, m); s.hit(0.16, 0); s.bright(5600); s.eq('hp', 220, 0); drive(s, 'hard', 0.4, 0.95); }) });
add('drum and bass', 'tiny percussion', {
 gravelpit: P(s => { s.hitof('bongo/rx5-bongo-01', 0.8, 1.35, 0.06); s.hitof('acoustic/funk/shaker', 0.4, 1.2, 0.05); s.hit(0.15, 0); s.never(0, 8); s.bright(6500); s.eq('hp', 300, 0); drive(s, 'soft', 0.35, 1); }) });
add('boom bap', 'hat', {
 oldnews: H(s => { s.hitof('acoustic/vint/hat-closed', 0.85, 1.05, 0.08); const n = s.n('nse', 0.15); s.fall(0.03, n); s.hit(0.2, 0); s.never(0, 6); s.bright(6000); s.eq('hp', 700, 0); drive(s, 'tube', 0.3, 0.85); }) });
add('breakbeat', 'open hat', {
 openwindow: H(s => { s.hitof('acoustic/funk/hat-open', 0.8, 1.05, 1.2); s.hit(1.2, 0); s.never(0, 5); s.bright(6500); s.eq('hp', 700, 0); s.eq('peq', 4000, -2); drive(s, 'soft', 0.2, 1); }) });
})();
