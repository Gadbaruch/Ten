/* DRUMS, ROUND 7: MORE LAYERS. ROUND 6 SAID (27 of 32, stars on RINSEOUT and CORNERSHOP): a real hit inside a synth drum works. Both stars are TWO real hits
   and a crack; a miss, BLOCKPARTY, was one hit under a loud sine. GAD: "getting better a lot. even better, more variety, texture, punchy, more produced".
   PUNCH: `snap` is a separate layer, over in 3 to 6ms, and the body falls at once behind it. `gate` holds the tail up and then shuts it.
   TEXTURE: `tex` cuts a short slice out of a recording that is not a drum (rain, prepared piano, a vowel, a drone, tabla) and shuts it with the drum.
   PRODUCED: one drive for the whole drum, a dip where drums get boxy (400 to 500), a push where they speak, width only up high (`side`), `flam` for a second hand.
   Still no reverb: a room is a gated layer of a big drum. */
(() => {
const { drive } = LAB.leadkit, { as } = LAB.drumkit3, V = LAB.beats5;
const S7 = LAB.drums7 = {}, GEN = LAB.genre7 = {};
const add = (genre, what, set) => { for (const k in set) { S7[k] = set[k]; GEN[k] = [genre, what]; } };
const kit7 = cat => { const F = as(cat); return f => F((s, A) => {
  const play = (f, a, rat, sst, sen, d, at, crv = 0) => { const i = s.o('smp', rat, a, { smp: { f }, lps: 1, sst, sen, phm: 0 }); if (d || at) s.env(at || 0.0003, d || 2, 0, d || 2, crv, [A.lvl(i), 100]); return i; };
  s.hitof = (f, a, rat = 1, d = 0, at = 0, crv = 0) => play('oneshots/' + f + '.flac', a, rat, 0, 1, d, at, crv);
  s.tex = (f, a, start, d, rat = 1, at = 0) => play(f + '.mp3', a, rat, start, 1, d, at);
  s.never = (pit = 6) => s.lfo({ wav: 4, rate: 9, ltr: 1 }, [A.pitch, pit]);
  s.body = (hz, a, d, drop, w = 'sin', t = 0.014) => { const i = s.hz(w, hz, a, { ph: 50 }); if (drop) s.drop(drop, t); s.fall(d, i); return i; };
  s.snap = (hz = 1800, a = 0.3, n = 0.5) => { const i = s.hz('tri', hz, a), k = s.n('nse', n); s.env(0.0003, 0.006, 0, 0.006, 0, [A.lvl(i), 100], [A.lvl(k), 100]); };   /* s.fall shuts ONE layer: its third argument is an amount */
  s.gate = (d, a = 0.0003) => s.hit(d, -160, a);
  s.flam = (ms, mix = 0.35) => s.fx('dly', { p1: ms / 1300, p2: 0, p3: 0, p5: 0.2, mix });
  s.bus = (c, d, mix, dip = -3, push = 3, at = 3000) => { drive(s, c, d, mix); if (dip) s.eq('peq', 450, dip); if (push) s.eq('peq', at, push); };
  f(s, A); }); };
const N = kit7('snr'), T = kit7('tom'), C = kit7('cymb'), P = kit7('perc'), B = kit7('wood'), H = kit7('hh');
for (const g in V) LAB.lines['g5-' + g + '-tom'] = LAB.lines['g5-' + g + '-perc'];
/* ---- SNARES */
add('jungle', 'snare', {
 dubsiren: N(s => { s.hitof('acoustic/vint/snare', 0.9, 1.5, 0.16); s.hitof('acoustic/brsh/snare', 0.6, 1.3, 0.12); s.snap(2600, 0.3, 0.4); s.tex('tabla', 0.35, 0.11, 0.06, 1.4); s.hit(0.50, 45); s.never(8); s.bright(5200); s.eq('hp', 190, 0); s.bus('tube', 0.6, 0.9, -2, 3, 1300); }),
 sandstorm: N(s => { s.hitof('acoustic/jazz/snare', 0.9, 1.12, 0.26); s.hitof('acoustic/latn/snare', 0.5, 1.3, 0.2); s.hitof('shaker/linn-shaker-01', 0.3, 1.2, 0.08); s.body(222, 0.2, 0.05, 6); s.snap(2100, 0.25, 0.3); s.hit(0.56, 45); s.never(8); s.bright(4800); s.eq('hp', 160, 0); s.bus('soft', 0.6, 0.85, 0, 3, 900); s.eq('hsh', 5500, 3); }) });
add('breakbeat', 'snare', {
 rooftopparty: N(s => { s.hitof('acoustic/dry/snare', 0.9, 0.96, 0.24); s.hitof('acoustic/rock/snare', 0.5, 1, 0.2); s.snap(1700, 0.3, 0.4); s.hit(0.62, 45); s.never(7); s.bright(5600); s.bus('soft', 0.45, 0.95, -4, 3, 3400); s.eq('peq', 195, 4); }),
 boombox: N(s => { s.hitof('acoustic/funk/snare', 0.8, 0.98, 0.22); s.hitof('snare/linn-snare-02', 0.6, 1.5, 0.12); s.hitof('hat-closed/linn-hat-closed-05', 0.4, 1, 0.1); s.snap(1500, 0.2, 0.4); s.hit(0.56, 45); s.never(8); s.bright(5000); s.bus('tube', 0.5, 0.85, -3, 2.5, 2600); }) });
add('drum and bass', 'snare', {
 redline: N(s => { s.hitof('acoustic/dry/snare', 0.7, 1.16, 0.16); s.hitof('snare/tr8-snare-12', 0.6, 1.08, 0.13); s.body(204, 1, 0.09, 16); s.snap(2300, 0.4, 0.7); s.hit(0.50, 45); s.never(4); s.bright(7500); s.bus('hard', 0.55, 1, -5, 3, 4200); s.eq('peq', 204, 4); s.side(0.08, 9); }),
 gravedigger: N(s => { s.hitof('acoustic/orch/snare', 0.7, 1.05, 0.15); s.hitof('snare/rx5-snare-14', 0.6, 1.08, 0.14); s.tex('prepiano', 0.4, 0.02, 0.05, 1.5); s.body(178, 0.9, 0.1, 14); s.snap(1600, 0.35, 0.5); s.hit(0.53, 45); s.bright(6200); s.bus('soft', 0.75, 0.95, -4, 3, 2600); s.eq('peq', 178, 4); }) });
add('boom bap', 'snare', {
 subwaytile: N(s => { s.hitof('snare/linn-snare-03', 0.9, 1.02, 0.2); s.hitof('acoustic/dry/rim', 0.4, 0.9, 0.08); s.tex('rain', 0.5, 0.2, 0.1); s.snap(1400, 0.25, 0.3); s.hit(0.50, 45); s.never(9); s.bright(4000); s.bus('tube', 0.6, 0.7, -2, 3.5, 2800); s.eq('peq', 160, 3); }),
 brickdust: N(s => { s.hitof('acoustic/vint/snare', 0.9, 0.88, 0.18); s.hitof('snare/tr808-snare-03', 0.5, 0.98, 0.12); s.hitof('clap/linn-clap-01', 0.35, 0.95, 0.1); s.hit(0.50, 45); s.never(9); s.bright(3600); s.sat('crush', 0.3, 0.35, 0.7); s.eq('peq', 185, 3.5); s.eq('peq', 3000, 3.5); }) });
add('trap', 'snare', {
 diamondcut: N(s => { s.hitof('snare/tr808-snare-22', 0.8, 1.34, 0.18); s.hitof('clap/tr808-clap-01', 0.5, 1.15, 0.14); s.hitof('perc/dr5-perc-07', 0.2, 1, 0.05); s.body(248, 0.4, 0.05, 10); s.snap(3000, 0.3, 0.6); s.hit(0.53, 45); s.never(4); s.bright(8500); s.bus('soft', 0.45, 1, -3, 0); s.eq('hsh', 7500, 4); s.side(0.12, 12); }),
 silkglove: N(s => { s.hitof('acoustic/brsh/rim', 0.8, 1.5, 0.12); s.hitof('snare/tr8-snare-01', 0.7, 1.3, 0.14); s.tex('vowel', 0.3, 0.3, 0.06, 2); s.snap(2400, 0.25, 0.4); s.hit(0.44, 45); s.never(5); s.bright(6500); s.eq('hp', 200, 0); s.bus('soft', 0.4, 1, -3, 3, 5000); }) });
add('drill', 'snare', {
 blackcab: N(s => { s.hitof('acoustic/rock/rim', 0.7, 1.3, 0.1); s.hitof('snare/tr808-snare-17', 0.6, 1.45, 0.1); s.hitof('timbale/rx5-timbale-01', 0.4, 1, 0.07); s.snap(2000, 0.35, 0.5); s.hit(0.38, 45); s.never(5); s.bright(6200); s.eq('hp', 210, 0); s.bus('hard', 0.4, 0.95, -2, 3, 2400); }) });
add('EDM', 'snare', {
 confetticannon: N(s => { s.hitof('acoustic/big/snare', 0.8, 1.12, 0.5, 0, -120); s.hitof('clap/tr8-clap-01', 0.6, 1, 0.2); s.body(212, 1, 0.1, 17); s.snap(2600, 0.4, 0.8); const n = s.n('nse', 0.35); s.env(0.002, 0.26, 0, 0.1, -160, [s.A.lvl(n), 100]); s.gate(0.42); s.bright(9000); s.bus('hard', 0.5, 1, -5, 0); s.eq('peq', 212, 4); s.eq('hsh', 7000, 3); s.side(0.16, 15); }) });
add('gabber', 'snare', {
 sledge: N(s => { s.hitof('acoustic/big/snare', 0.8, 1.25, 0.22); s.hitof('snare/rx5-snare-10', 0.7, 1.3, 0.2); s.body(230, 1, 0.09, 19, 'tri'); s.snap(1900, 0.4, 0.8); s.gate(0.34); s.bright(7500); s.eq('hp', 190, 0); drive(s, 'fuzz', 0.6, 0.85); s.eq('peq', 420, -4); s.eq('peq', 2200, 4); }) });
add('hyperpop', 'snare', {
 sugarrush: N(s => { s.hitof('snare/tr808-snare-17', 0.8, 1.7, 0.16); s.hitof('fx/dr5-fx-02', 0.5, 1.2, 0.08); const a = s.hz('sin', 466, 0.5); s.drop(24, 0.04); s.fall(0.09, a); s.snap(3200, 0.4, 0.7); s.gate(0.24); s.bright(9500); s.eq('hp', 280, 0); s.bus('hard', 0.75, 1, 0, 3, 5200); s.side(0.14, 10); }),
 laserpointer: N(s => { s.hitof('acoustic/dry/snare', 0.7, 1.8, 0.12); s.hitof('perc/rx5-perc-20', 0.35, 1.3, 0.09); const a = s.hz('saw', 330, 0.3), m = s.hz('sin', 817, 0.6, { mode: 1, dst: a }); s.fall(0.07, a); s.fall(0.05, m); s.snap(2800, 0.3, 0.5); s.hit(0.38, 45); s.bright(9000); s.eq('hp', 260, 0); s.sat('crush', 0.45, 0.4, 1); s.eq('hsh', 6500, 3); }) });
add('techno', 'snare', {
 furnacedoor: N(s => { s.hitof('acoustic/orch/snare', 0.7, 0.78, 0.09); s.hitof('perc/rx5-perc-13', 0.55, 0.8, 0.08); s.hitof('acoustic/rock/cowbell', 0.3, 0.6, 0.07); s.tex('drone', 0.4, 0.4, 0.07, 2); s.snap(1500, 0.4, 0.5); s.gate(0.26); s.bright(5200); s.eq('hp', 180, 0); s.bus('hard', 0.6, 0.85, -3, 3, 1900); }) });
/* ---- CLAPS */
add('house', 'clap', {
 discoball: N(s => { s.hitof('clap/tr8-clap-01', 0.8, 1.05, 0.2); s.hitof('clap/linn-clap-01', 0.6, 0.97, 0.15); s.hitof('shaker/linn-shaker-01', 0.3, 1.1, 0.1); s.snap(1900, 0.15, 0.3); s.hit(0.50, 45); s.never(4); s.bright(7500); s.eq('hp', 300, 0); s.bus('soft', 0.4, 1, -2, 3, 1400); s.eq('hsh', 7000, 3); s.side(0.2, 14); }),
 crowdwork: N(s => { s.hitof('clap/tr808-clap-01', 0.7, 0.94, 0.2); s.hitof('clap/tr505-clap-01', 0.6, 1.08, 0.16); s.hitof('acoustic/brsh/snare', 0.35, 1.5, 0.1); s.flam(23, 0.3); s.hit(0.50, 45); s.never(5); s.bright(6500); s.eq('hp', 320, 0); s.bus('tube', 0.35, 0.95, 0, 3, 1200); }) });
add('techno', 'clap', {
 ironlung: N(s => { s.hitof('clap/tr8-clap-07', 0.85, 0.82, 0.1); s.hitof('acoustic/dry/rim', 0.4, 0.7, 0.05); s.tex('rain', 0.4, 0.5, 0.12); s.snap(1300, 0.45, 0.9); s.gate(0.24); s.bright(5600); s.eq('hp', 260, 0); s.bus('hard', 0.55, 0.85, 0, 3, 1500); }) });
add('trance', 'clap', {
 oceanliner: N(s => { s.hitof('clap/tr8-clap-01', 0.8, 0.95, 0.24); s.hitof('acoustic/big/rim', 0.5, 1.5, 0.3, 0, -100); s.hitof('hat-open/tr8-hat-open-04', 0.25, 1, 0.16); s.snap(2300, 0.3, 0.5); s.gate(0.4); s.bright(9000); s.eq('hp', 260, 0); s.bus('soft', 0.4, 1, -3, 0); s.eq('hsh', 7000, 3); s.side(0.24, 17); }) });
add('minimal techno', 'clap', {
 papercut: N(s => { s.hitof('clap/tr8-clap-01', 0.8, 1.5, 0.035); s.hitof('acoustic/funk/rim', 0.5, 1.7, 0.03); s.tex('brushkit', 0.3, 0.06, 0.03, 1.5); s.hit(0.15, 45); s.never(8); s.bright(7000); s.eq('hp', 420, 0); s.bus('soft', 0.3, 1, 0, 2, 3000); }) });
/* ---- PERCUSSION */
add('minimal techno', 'tiny percussion', {
 leakytap: P(s => { s.tex('rain', 0.9, 0.35, 0.03, 1.4); const a = s.hz('sin', 1180, 0.4); s.fall(0.03, a); s.drop(5, 0.01); s.hit(0.1, 0); s.never(12); s.bright(6500); s.eq('hp', 480, 0); drive(s, 'soft', 0.3, 1); }),
 pianotooth: P(s => { s.tex('prepiano', 0.9, 0.015, 0.06, 2.4); s.snap(2600, 0.15, 0.2); s.hit(0.14, 0); s.never(8); s.bright(5600); s.eq('hp', 400, 0); drive(s, 'soft', 0.25, 1); }) });
add('house', 'percussion', {
 handmedown: P(s => { s.hitof('conga/linn-conga-05', 0.8, 1.25, 0.14); s.tex('tabla', 0.5, 0.02, 0.06, 1.2); s.snap(1500, 0.15, 0.25); s.hit(0.3, 0); s.never(8); s.bright(5600); s.eq('hp', 150, 0); s.bus('soft', 0.35, 1, -3, 3, 2600); }),
 bangle: P(s => { s.hitof('perc/dr5-perc-05', 0.5, 1.1, 0.09); s.hitof('acoustic/dry/shaker', 0.6, 1, 0.1); s.hitof('perc/rx5-perc-20', 0.3, 1.2, 0.07); s.hit(0.25, 0); s.never(6); s.bright(8500); s.eq('hp', 2200, 0); drive(s, 'soft', 0.25, 1); s.side(0.12, 9); }) });
add('techno', 'percussion', {
 cogwheel: P(s => { s.hitof('perc/rx5-perc-13', 0.7, 1.1, 0.07); s.hitof('acoustic/rock/cowbell', 0.4, 0.8, 0.06); s.body(262, 0.6, 0.06, 8); s.snap(1700, 0.2, 0.4); s.hit(0.2, 0); s.never(5); s.bright(6000); s.eq('hp', 180, 0); s.bus('hard', 0.55, 0.9, 0, 2, 2200); }) });
add('trap', 'percussion', {
 coinflip: P(s => { s.hitof('perc/rx5-perc-21', 0.6, 1.4, 0.1); s.hitof('acoustic/latn/cowbell', 0.35, 2.4, 0.05); s.snap(3400, 0.2, 0.3); s.hit(0.24, 0); s.never(4); s.bright(8000); s.eq('hp', 700, 0); s.side(0.12, 13); }) });
add('hyperpop', 'percussion', {
 squeaktoy: P(s => { s.tex('vowel', 0.8, 0.2, 0.07, 2.8); const a = s.hz('sin', 880, 0.4); s.env(0.03, 0.03, 0, 0.03, 0, [s.A.pitch, 40]); s.fall(0.06, a); s.snap(3000, 0.2, 0.4); s.hit(0.18, 0); s.bright(8000); s.eq('hp', 420, 0); drive(s, 'hard', 0.5, 1); }) });
add('jungle', 'percussion', {
 bongofury: P(s => { s.hitof('bongo/rx5-bongo-02', 0.8, 1.2, 0.1); s.hitof('conga/tr505-conga-01', 0.4, 1.5, 0.08); s.snap(1900, 0.2, 0.3); s.hit(0.24, 0); s.never(9); s.bright(5600); s.eq('hp', 190, 0); s.bus('tube', 0.5, 0.9, 0, 3, 2400); }) });
add('drill', 'percussion', {
 turnstile: B(s => { s.hitof('wood/dr5-wood-03', 0.7, 1.2, 0.05); s.hitof('acoustic/funk/rim', 0.6, 1.4, 0.05); s.body(520, 0.3, 0.03, 5); s.hit(0.15, 0); s.never(7); s.bright(6200); s.eq('hp', 300, 0); s.bus('soft', 0.4, 1, 0, 3, 2800); }) });
add('breakbeat', 'percussion', {
 spraycan: P(s => { s.hitof('fx/dr5-fx-08', 0.6, 1.1, 0.09, 0.004); s.hitof('perc/rx5-perc-13', 0.35, 1.8, 0.04); s.tex('rain', 0.4, 0.6, 0.08, 1.6); s.hit(0.2, 0); s.never(8); s.bright(8000); s.eq('hp', 900, 0); drive(s, 'soft', 0.35, 1); }) });
/* ---- TOMS */
add('techno', 'tom', {
 boilerplate: T(s => { s.hitof('acoustic/dry/tom', 0.8, 1.15, 0.2); s.hitof('perc/rx5-perc-13', 0.35, 0.7, 0.07); s.body(112, 0.45, 0.12, 14, 'sin', 0.02); s.tex('drone', 0.35, 0.3, 0.08, 2); s.snap(1700, 0.4, 0.8); s.gate(0.3); s.bright(6000); s.bus('hard', 0.45, 0.9, -4, 4, 2600); }) });
add('drum and bass', 'tom', {
 thunderclap: T(s => { s.hitof('acoustic/rock/tom', 0.9, 0.9, 0.4); s.hitof('tom/tr8-tom-01', 0.6, 1, 0.3); s.snap(1700, 0.25, 0.4); s.hit(0.88, 45); s.never(5); s.bright(5600); s.bus('soft', 0.5, 0.95, -5, 3.5, 3400); }) });
add('breakbeat', 'tom', {
 garagedoor: T(s => { s.hitof('acoustic/funk/tom', 0.9, 1.1, 0.35); s.hitof('tom/linn-tom-04', 0.5, 0.95, 0.2); s.snap(1500, 0.2, 0.4); s.hit(0.75, 45); s.never(7); s.bright(5200); s.bus('tube', 0.45, 0.9, -4, 3, 3000); }) });
add('EDM', 'tom', {
 stadiumtom: T(s => { s.hitof('acoustic/big/tom', 0.9, 1.15, 0.45); s.body(124, 0.4, 0.12, 16, 'sin', 0.018); s.snap(2200, 0.45, 1); s.gate(0.5); s.bright(6500); s.bus('soft', 0.5, 1, -5, 3, 4000); s.side(0.1, 14); }) });
/* ---- CYMBALS AND HATS */
add('trap', 'hat', {
 frostbite: H(s => { s.hitof('hat-closed/tr808-hat-closed-01', 0.8, 1.12, 0.05); s.hitof('perc/dr5-perc-07', 0.25, 1.2, 0.03); s.hit(0.12, 0); s.never(4); s.bright(9000); s.eq('hp', 6000, 0); drive(s, 'soft', 0.3, 1); }) });
add('house', 'open hat', {
 champagne: H(s => { s.hitof('hat-open/tr8-hat-open-01', 0.7, 1.02, 0.6); s.hitof('acoustic/jazz/hat-open', 0.35, 1.1, 0.5); s.gate(0.3); s.bright(8500); s.eq('hp', 5000, 0); drive(s, 'soft', 0.3, 1); s.side(0.12, 10); }) });
add('jungle', 'hat', {
 dustbin: H(s => { s.hitof('acoustic/funk/hat-closed', 0.8, 1.15, 0.12); s.hitof('acoustic/dry/hat-closed', 0.5, 1, 0.08); s.hit(0.25, 0); s.never(9); s.bright(6500); s.eq('hp', 1200, 0); s.bus('tube', 0.45, 0.9, 0, 2.5, 5600); }) });
add('trance', 'gentle crash', {
 northernsky: C(s => { s.hitof('acoustic/latn/cymbal', 0.7, 1.1, 6, 0.01); s.hitof('cymbal/rx5-cymbal-04', 0.35, 1.05, 5, 0.02); s.hit(7, 0); s.bright(6500); s.eq('hp', 600, 0); s.eq('peq', 3400, -4); s.eq('hsh', 9000, 2.5); s.side(0.22, 16); }) });
add('minimal techno', 'reverse swell', {
 pullback: C(s => { s.hitof('acoustic/brsh/cymbal', 0.8, 1.3, 0, 0); s.tex('rain', 0.4, 0.1, 0.3, 1.2, 0.3); s.env(0.34, 0.03, 0, 0.03, 0, [s.A.amp, 100]); s.bright(7000); s.eq('hp', 900, 0); s.side(0.16, 12); }) });
add('drum and bass', 'ride', {
 tightwire: C(s => { s.hitof('acoustic/funk/ride', 0.7, 1.05, 0.7); s.hitof('ride/tr8-ride-04', 0.4, 1, 0.5); s.hit(1, 0); s.never(4); s.bright(7500); s.eq('hp', 700, 0); s.eq('peq', 3600, -2); drive(s, 'soft', 0.35, 1); }) });
})();
