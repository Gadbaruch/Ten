/* LEADS, ROUND 1. One voice, on top of everything, that you want to hear for a whole song.
   From what the rounds taught: one take per idea, each made a different way; layers that take turns; velocity changes the CHARACTER; no cheap
   digital edge; a little space, never a wash. What a lead adds: it SLIDES (mono, glide only when notes overlap), and its vibrato comes LATE,
   once you hold (`late`). The C3 key gives C4 here (REG): a lead lives an octave over the keys.
   EVERY lead is judged on the same three lines: in chords round 3 the part decided the picks. Classics are after published recipes: the Lucky Man
   (unison, long glide), sync swept by an envelope, seven saws turned down to make room, 40ms portamento on a modern mono lead.
   DRIVE: loved on bass, hated on chords, unknown here. So two leads are in twice, `clean` and driven, unmarked. */
(() => {
const REG = 2, K0 = LAB.kit;
const kit = (h, glide = 0.045, v = {}) => { const s = K0(h), o = s.o; s.p.cat = 'lead'; Object.assign(s.p.vox, { mode: 1, glide, ...v });
  s.o = (w, r, a, x) => o(w, r * REG, a, x); s.fm = (r, a, dst, x = {}) => s.o('sin', r, a, { mode: 1, dst, ...x });
  const nmod = () => s.p.mod.findIndex(m => !m.src);
  /* vibrato that arrives: an LFO at almost nothing (at nothing it is never built), and an envelope on its depth. Measured: the depth ends at
     1 + twice the envelope's amount, and 10 there is about 48 cents from top to bottom */
  s.late = (rate, amt, t = 0.7, wav = 0) => { const i = nmod(); s.lfo({ wav, rate, ltr: 0 }, [s.A.pitch, 1]); s.env(t, 1, 1, 0.1, 0, [['mod', i, 'amt', 'amt'], +((amt * 0.8 - 1) / 2).toFixed(2)]); return i; };
  return s; };
const saw = (s, r, a, f = 0) => s.o('saw', r, a, { phm: 1, fine: f }), sin = (s, r, a, f = 0) => s.o('sin', r, a, { fine: f }), tri = (s, r, a, f = 0) => s.o('tri', r, a, { fine: f });
const pul = (s, r, a, pw, f = 0) => s.o('sqr', r, a, { pw, phm: 1, fine: f });
const wt = (s, a, b, amt, rat = 1, x = {}) => { const w = [a, b].map(n => WTNAMES.indexOf(n)); if (Math.min(...w) < 0) throw new Error('no table ' + a + ' ' + b);
  const i = s.o('wt', rat, amt, { posa: 0.3, posb: 0.3, mrph: 0, fold: 0, phm: 1, ...x }); Object.assign(s.p.osc[i], { wta: w[0], wtb: w[1] }); return i; };
const sup = (s, uni, sprd, wide = 0.85) => s.vox({ uni, sprd, wide });
const pong = (s, mix, fb = 0.32, sec = 0.375, col = -0.2) => s.fx('dly', { p1: (sec - 0.02) / 1.3, p2: fb, p3: 3, p5: col, mix });
const plate = (s, mix, size = 0.45, damp = 0.4, pre = 0.1) => s.fx('verb', { rv: 1, p1: size, p2: damp, p3: 1, p5: pre, mix });
const pha = (s, hz, mix) => s.fx('pha', { p1: (hz - 0.05) / 3, p2: 0.8, p3: 1, mix }), air = (s, db = 2) => s.eq('hsh', 7500, db), mud = (s, hz = 350, db = -2.5) => s.eq('peq', hz, db);
/* drive with the level put back, the smooth curves he kept on the basses */
const drive = (s, c, d, tone = 0.8, mix = 1) => s.sat(c, d, mix, tone, { p5: 0.42, p7: +(0.5 - 0.3 * Math.log(1 + 25 * d) / Math.log(4)).toFixed(3) });
const grow = (s, t, ...to) => s.env(t, 1, 1, 0.12, 0, ...to), snap = (s, d, ...to) => s.env(0.001, d, 0, Math.min(d, 0.2), 0, ...to);
const slow = (s, rate, ph, ...to) => s.lfo({ wav: 0, rate, ltr: 1, ph }, ...to), sync = (s, wav, rdiv, ...to) => s.lfo({ wav, syn: 1, rdiv, ltr: 1 }, ...to);
const skyline = clean => h => { const s = kit(h, 0.04), A = s.A; saw(s, 1, 0.55); saw(s, 2, 0.25, 5); const n = s.o('pink', 1, 0.1); sup(s, 7, 24, 0.9); const f = s.flt('lp', 4200, 0.8); s.amp(0.006, 0.8, 0.85, 0.22); snap(s, 0.12, [A.cut(f), 40], [A.lvl(n), 80]); s.late(5.4, 11, 0.8);
  s.eq('hp', 180, 0); if (!clean) drive(s, 'soft', 0.22, 0.85); air(s, 2.5); pong(s, 0.2); plate(s, 0.2, 0.55); s.vel([A.cut(f), 50]); s.press([A.cut(f), 40]); return s.p; };
const lucky = clean => h => { const s = kit(h, 0.13), A = s.A; saw(s, 1, 0.5, -5); saw(s, 1, 0.45, 5); pul(s, 0.5, 0.4, 0.42); const f = s.flt('lp', 850, 1.8, { pol: 1 }); s.amp(0.008, 0.6, 0.85, 0.16); s.env(0.03, 0.55, 0.45, 0.15, 0, [A.cut(f), 58]); s.late(5.6, 13, 0.6); s.key([A.cut(f), 35]);
  s.eq('hp', 90, 0); if (!clean) drive(s, 'asym', 0.35, 0.6); s.side(0.16, 11); pong(s, 0.16, 0.28); plate(s, 0.12); s.vel([A.cut(f), 50]); s.press([A.cut(f), 45]); return s.p; };
const N = {
 /* ---- supersaws */
 skyline: skyline(0),
 /* the drop: three octaves and a click of noise */
 festival: h => { const s = kit(h, 0.03), A = s.A; saw(s, 1, 0.5); saw(s, 0.5, 0.3, -4); pul(s, 2, 0.22, 0.3, 5); const n = s.o('nse', 1, 0.12); sup(s, 5, 28, 0.8); const f = s.flt('lp', 6000, 0.7); s.amp(0.003, 0.4, 0.8, 0.1); snap(s, 0.05, [A.pitch, 3], [A.lvl(n), 90]); s.eq('hp', 160, 0); drive(s, 'soft', 0.4, 0.85); mud(s); air(s, 3); plate(s, 0.24, 0.5, 0.3); s.fx('comp', { p1: 0.5, p2: 0.25, p3: 0.3, p4: 0.35, mix: 0.4 }); s.vel([A.cut(f), 45]); return s.p; },
 /* seven saws on one long slide, opening like a door */
 sleepwalk: h => { const s = kit(h, 0.22), A = s.A; saw(s, 1, 0.55); tri(s, 1, 0.4, 3); sup(s, 6, 17, 0.9); const f = s.flt('lp', 750, 1.4, { pol: 1 }); s.amp(0.04, 1, 0.95, 0.3); grow(s, 2.4, [A.cut(f), 72]); s.late(4.6, 10, 1.2); s.eq('hp', 130, 0); s.chorus(0.3, 0.08, 0.4); pong(s, 0.22, 0.4); plate(s, 0.24, 0.6); s.vel([A.cut(f), 50]); s.press([A.cut(f), 50]); return s.p; },
 /* sugar: tight, scooped, with a mouth on it */
 candy: h => { const s = kit(h, 0.05), A = s.A; saw(s, 1, 0.5); saw(s, 2, 0.35, -5); sup(s, 5, 15, 0.8); const f = s.flt('fmnt', 900, 2.2, { par: 1, lvl: 1.4, spr: 0.35 }); s.flt('hp', 2600, 0.7, { par: 1, lvl: 0.3 }); s.flt('lp', 1100, 0.7, { par: 1, lvl: 1 }); s.amp(0.004, 0.3, 0.75, 0.08); s.env(0.001, 0.07, 0, 0.05, 0, [A.pitch, -3]); s.env(0.05, 0.22, 0.3, 0.1, 0, [A.spr(f), 60], [A.cut(f), 30]); s.eq('hp', 200, 0); s.side(0.22, 9); pong(s, 0.14, 0.25, 0.1875); s.vel([A.cut(f), 40]); return s.p; },
 /* after midnight: resonant, half closed, sweeping behind the beat */
 nightdrive: h => { const s = kit(h, 0.06), A = s.A; saw(s, 1, 0.5); pul(s, 0.5, 0.35, 0.35, 6); sup(s, 5, 18, 0.8); const f = s.flt('lp', 620, 3, { pol: 1 }); s.amp(0.006, 0.7, 0.8, 0.18); s.env(0.004, 0.3, 0.25, 0.15, 0, [A.cut(f), 55]); sync(s, 0, 2, [A.cut(f), 45]); s.eq('hp', 100, 0); mud(s, 300); pha(s, 0.15, 0.35); pong(s, 0.24, 0.42, 0.375, -0.4); plate(s, 0.16); s.vel([A.cut(f), 50]); return s.p; },
 /* ---- analogue, one voice */
 luckyone: lucky(0),
 /* the west coast whistle */
 whistle: h => { const s = kit(h, 0.1), A = s.A; sin(s, 2, 0.7); const b = saw(s, 2, 0.1, 4), c = sin(s, 4, 0.08); const f = s.flt('lp', 3200, 0.9); s.amp(0.012, 1, 0.95, 0.09); s.late(5.8, 13, 0.4); s.eq('hp', 250, 0); drive(s, 'soft', 0.12, 0.8); s.side(0.2, 14); pong(s, 0.14, 0.25); plate(s, 0.12); s.vel([A.lvl(b), 55], [A.lvl(c), 40]); return s.p; },
 /* the second oscillator torn by the first */
 ripcord: h => { const s = kit(h, 0.03), A = s.A; const a = saw(s, 1, 0.12), y = s.o('saw', 1.35, 0.6, { mode: 3, dst: a }); pul(s, 0.5, 0.22, 0.5, 4); const f = s.flt('lp', 3600, 1); s.amp(0.003, 0.5, 0.8, 0.09); s.env(0.004, 0.5, 0.2, 0.1, 0, [A.rat(y), 62]); s.late(5.5, 10, 0.6); s.eq('hp', 150, 0); drive(s, 'asym', 0.25, 0.75); s.side(0.24, 12); plate(s, 0.14); s.vel([A.rat(y), 35], [A.cut(f), 35]); s.press([A.rat(y), 50]); return s.p; },
 /* pulse swarm through a slow chorus */
 honeybee: h => { const s = kit(h, 0.05), A = s.A; const a = pul(s, 1, 0.45, 0.35), b = pul(s, 1, 0.4, 0.2, 7), c = saw(s, 0.5, 0.2, -5); const f = s.flt('lp', 2300, 1.1); s.amp(0.007, 0.8, 0.88, 0.14); s.lfo({ wav: 1, rate: 0.9, ltr: 0 }, [A.pw(a), 78]); s.lfo({ wav: 1, rate: 1.37, ltr: 0 }, [A.pw(b), 65]); snap(s, 0.2, [A.cut(f), 42]); s.late(5.2, 9, 0.8); s.eq('hp', 140, 0); s.chorus(0.5, 0.16, 0.6); air(s, 2); pong(s, 0.14); s.vel([A.cut(f), 45]); return s.p; },
 /* hands in the air, no keys */
 aetherphone: h => { const s = kit(h, 0.2), A = s.A; sin(s, 1, 0.6); const a = tri(s, 1, 0.25, 2), b = sin(s, 2, 0.14), c = sin(s, 3, 0.07), n = s.o('pink', 1, 0.04); const f = s.flt('peq', 1100, 1.4, { gn: 6 }); s.amp(0.07, 1, 1, 0.22); s.late(5.1, 17, 0.35); s.lfo({ wav: 5, rate: 1.5, ltr: 0 }, [A.pitch, 0.4]); s.eq('hp', 120, 0); drive(s, 'soft', 0.15, 0.65); s.room(0.28, 0.6, 0.45, 2); s.vel([A.lvl(b), 45], [A.lvl(c), 45]); s.press([A.lvl(c), 50]); return s.p; },
 /* the silver box, up where it screams */
 acidrain: h => { const s = kit(h, 0.07), A = s.A; saw(s, 1, 0.8); const f = s.flt('lp', 420, 9, { pol: 1 }); s.amp(0.002, 0.6, 0.6, 0.05); s.env(0.001, 0.24, 0.12, 0.08, 0, [A.cut(f), 66]); slow(s, 0.13, 270, [A.cut(f), 40]); s.key([A.cut(f), 30]); s.eq('hp', 110, 0); drive(s, 'asym', 0.5, 0.7); s.side(0.18, 10); pong(s, 0.16, 0.35, 0.375); s.vel([A.cut(f), 62]); s.press([A.cut(f), 45]); return s.p; },
 /* rain on neon: brass that swells after you play it */
 replicant: h => { const s = kit(h, 0.09), A = s.A; saw(s, 1, 0.5, -7); saw(s, 1, 0.5, 7); const p = pul(s, 1, 0.25, 0.35), q = sin(s, 1, 0.2); const f = s.flt('lp', 480, 1, { pol: 1 }), g = s.flt('hp', 160, 0.7); s.amp(0.05, 0.8, 0.9, 0.5); s.env(0.22, 1.2, 0.55, 0.5, 0, [A.cut(f), 76]); s.late(5, 10, 0.9); s.lfo({ wav: 1, rate: 0.6, ltr: 0 }, [A.pw(p), 60]); s.chorus(0.35, 0.07, 0.45); plate(s, 0.34, 0.75, 0.3); s.vel([A.cut(f), 55]); s.press([A.cut(f), 55]); return s.p; },
 /* one oscillator bending another, wooden then wild */
 polymod: h => { const s = kit(h, 0.04), A = s.A; const a = saw(s, 1, 0.5), m = s.fm(1.5, 0.3, a), b = pul(s, 0.5, 0.25, 0.5, 5); const f = s.flt('lp', 1900, 1.6, { pol: 1 }); s.amp(0.003, 0.6, 0.75, 0.12); s.env(0.001, 0.45, 0.25, 0.1, 0, [A.lvl(m), 75], [A.cut(f), 40]); s.late(5.7, 9, 0.6); s.eq('hp', 120, 0); s.side(0.24, 13); plate(s, 0.18, 0.4); s.vel([A.lvl(m), 60], [A.cut(f), 35]); s.press([A.lvl(m), 55]); return s.p; },
 /* ---- digital */
 /* a cartridge with a good engineer */
 cartridge: h => { const s = kit(h, 0), A = s.A; const a = pul(s, 1, 0.45, 0.25), b = pul(s, 2, 0.4, 0.125), c = tri(s, 0.5, 0.4), d = pul(s, 1.5, 0.3, 0.25); s.amp(0.002, 0.25, 0.75, 0.04); s.env(0.001, 0.045, 0, 0.02, 0, [A.pitch, 36]); s.lfo({ wav: 2, rate: 15, ltr: 1 }, [A.lvl(b), 100]); s.lfo({ wav: 2, rate: 7.5, ltr: 1, ph: 180 }, [A.lvl(d), 85]); s.late(6.5, 13, 0.4, 1); s.eq('hp', 120, 0); s.eq('lp', 7000, 0); s.side(0.12, 9); s.vel([A.lvl(b), 60], [A.lvl(d), 50]); return s.p; },
 /* glass horn: the bell speaks first, the horn holds */
 bellhorn: h => { const s = kit(h, 0.05), A = s.A; const a = sin(s, 1, 0.6), m = s.fm(1, 0.35, a), b = sin(s, 2, 0.35, 3), n = s.fm(7, 0.25, b), c = sin(s, 1, 0.25, -6); s.amp(0.004, 1, 0.85, 0.16); s.env(0.08, 0.6, 0.65, 0.15, 0, [A.lvl(m), 72]); snap(s, 0.35, [A.lvl(b), 90], [A.lvl(n), 85]); s.late(5.3, 10, 0.7); s.eq('hp', 130, 0); s.chorus(0.35, 0.1, 0.4); plate(s, 0.22, 0.5); s.vel([A.lvl(m), 45], [A.lvl(n), 45]); s.press([A.lvl(m), 50]); return s.p; },
 /* cold wire turning while you hold it */
 glasswire: h => { const s = kit(h, 0.06), A = s.A; const a = wt(s, 'glass', 'metal', 0.55, 1, { posa: 0.2, posb: 0.6 }), b = wt(s, 'glass', 'fifths', 0.35, 1, { posa: 0.5, posb: 0.3, fine: 8 }); sin(s, 1, 0.3); s.vox({ uni: 2, sprd: 9, wide: 0.9 }); const f = s.flt('lp', 3400, 0.9); s.amp(0.006, 0.9, 0.85, 0.2); grow(s, 1.7, [A.wt(a, 'mrph'), 100], [A.wt(a, 'posa'), 70]); slow(s, 0.7, 270, [A.wt(b, 'mrph'), 85]); s.late(5, 7, 0.8); s.eq('hp', 160, 0); s.side(0.2, 12); plate(s, 0.24, 0.55, 0.45); s.vel([A.cut(f), 45], [A.wt(a, 'mrph'), 35]); return s.p; },
 /* it says wow, then yeah */
 loudmouth: h => { const s = kit(h, 0.07), A = s.A; saw(s, 1, 0.55); pul(s, 1, 0.3, 0.3, 6); const f = s.flt('vowl', 620, 6, { par: 1, lvl: 2, spr: 0.1 }); s.flt('lp', 420, 0.7, { par: 1, lvl: 0.7 }); s.amp(0.006, 0.7, 0.88, 0.1); s.env(0.14, 0.45, 0.35, 0.15, 0, [A.spr(f), 92]); s.late(5.5, 9, 0.7); s.eq('hp', 130, 0); drive(s, 'tube', 0.25, 0.75); s.side(0.2, 11); pong(s, 0.12, 0.25); s.vel([A.spr(f), 50]); s.press([A.spr(f), 60]); return s.p; },
 /* ---- breath, reeds and bows */
 /* chiff, tone, and the air around it */
 reedpipe: h => { const s = kit(h, 0.03), A = s.A; sin(s, 1, 0.6); const a = tri(s, 2, 0.16, 3), b = sin(s, 3, 0.1), n = s.o('pink', 1, 0.5); const f = s.flt('bp', 1500, 1.6, { par: 1, lvl: 1 }); s.flt('lp', 1300, 0.7, { par: 1, lvl: 1 }); s.amp(0.03, 1, 0.92, 0.12); s.env(0.012, 0.09, 0.28, 0.08, 0, [A.lvl(n), 100]); snap(s, 0.06, [A.pitch, -2]); s.late(5, 9, 0.7); s.eq('hp', 200, 0); s.side(0.18, 12); plate(s, 0.28, 0.6, 0.35); s.vel([A.lvl(a), 65], [A.lvl(b), 55], [A.lvl(n), 45]); s.press([A.lvl(b), 50]); return s.p; },
 /* apricot wood, a double reed, a drone under it far away */
 apricot: h => { const s = kit(h, 0.11), A = s.A; const a = pul(s, 1, 0.45, 0.18), b = saw(s, 1, 0.2, 4), n = s.o('pink', 1, 0.12); const f = s.flt('lp', 850, 0.9), g = s.flt('peq', 720, 2.2, { gn: 8 }), k = s.flt('peq', 1900, 3, { gn: 4 }); s.amp(0.045, 1, 0.95, 0.14); snap(s, 0.12, [A.pitch, -2.5]); s.late(4.8, 13, 0.55); s.lfo({ wav: 5, rate: 2, ltr: 0 }, [A.lvl(b), 40], [A.pitch, 0.3]); s.eq('hp', 180, 0); plate(s, 0.3, 0.65, 0.45); s.vel([A.cut(f), 68], [A.lvl(a), 40]); s.press([A.cut(f), 45]); return s.p; },
 /* two strings and a bow, close to the ear */
 silkbow: h => { const s = kit(h, 0.09), A = s.A; saw(s, 1, 0.5); const b = pul(s, 1, 0.22, 0.12, 5), n = s.o('blue', 1, 0.1); const f = s.flt('lp', 2600, 0.8), g = s.flt('peq', 480, 3, { gn: 6 }), k = s.flt('peq', 1400, 3, { gn: 7 }), q = s.flt('ntc', 900, 2); s.amp(0.05, 1, 0.95, 0.12); s.env(0.02, 0.12, 0.3, 0.1, 0, [A.lvl(n), 90]); s.late(5.9, 15, 0.4); s.env(0.09, 0.4, 0.55, 0.1, 0, [A.cut(f), 35]); s.eq('hp', 220, 0); s.side(0.14, 9); s.room(0.18, 0.4, 0.4, 3); s.vel([A.cut(f), 45], [A.lvl(b), 40]); return s.p; },
 /* cupped hands round a small tin reed */
 tinreed: h => { const s = kit(h, 0.03), A = s.A; pul(s, 1, 0.4, 0.22, -7); pul(s, 1, 0.4, 0.28, 7); const c = pul(s, 2, 0.14, 0.4, 3), n = s.o('pink', 1, 0.1); const f = s.flt('bp', 950, 1.3, { par: 1, lvl: 1.6 }); s.flt('lp', 800, 0.7, { par: 1, lvl: 0.7 }); s.amp(0.018, 0.8, 0.9, 0.08); s.lfo({ wav: 0, rate: 4.6, ltr: 1, ph: 270 }, [A.cut(f), 42]); snap(s, 0.09, [A.pitch, -2]); s.eq('hp', 220, 0); drive(s, 'soft', 0.3, 0.7); s.room(0.18, 0.4, 0.45, 2); s.vel([A.cut(f), 40], [A.lvl(c), 40]); s.press([A.cut(f), 50]); return s.p; },
 /* a voice with nobody in it */
 siren: h => { const s = kit(h, 0.14), A = s.A; const v = wt(s, 'vox', 'vox', 0.6, 1, { posa: 0.15, posb: 0.65 }), w = wt(s, 'vox', 'vox', 0.3, 1, { posa: 0.4, posb: 0.2, fine: 7 }), n = s.o('pink', 1, 0.14); const f = s.flt('lp', 2600, 0.7), g = s.flt('peq', 2900, 2, { gn: 5 }); s.amp(0.06, 1, 0.95, 0.25); s.late(5.4, 14, 0.5); grow(s, 1.4, [A.wt(v, 'mrph'), 90]); s.eq('hp', 180, 0); s.side(0.16, 13); plate(s, 0.32, 0.7, 0.35); s.vel([A.cut(f), 45], [A.wt(v, 'posa'), 35]); s.press([A.wt(v, 'mrph'), 60]); return s.p; },
 /* ---- loud */
 /* the string dies and the amp takes over */
 feedback: h => { const s = kit(h, 0.08), A = s.A; const a = saw(s, 0.5, 0.45), b = pul(s, 1, 0.3, 0.3, 4), k = sin(s, 3, 0.5), q = sin(s, 4, 0.3, 4); const f = s.flt('lp', 2400, 1), g = s.flt('hp', 180, 0.8); s.amp(0.002, 3, 0.75, 0.15); grow(s, 1.3, [A.lvl(k), 100]); grow(s, 2.6, [A.lvl(q), 100]); s.env(0.001, 1.6, 0.35, 0.2, 0, [A.lvl(a), 100], [A.lvl(b), 100]); s.late(5.2, 14, 0.8); drive(s, 'tube', 0.6, 0.65); s.eq('peq', 900, 3); s.eq('lp', 5500, 0); s.side(0.2, 14); plate(s, 0.18, 0.45); s.vel([A.cut(f), 40]); return s.p; },
 /* a hard floor at four in the morning */
 screech: h => { const s = kit(h, 0.07), A = s.A; saw(s, 1, 0.5, -11); saw(s, 1, 0.5, 11); pul(s, 0.5, 0.3, 0.4); const f = s.flt('bp', 900, 6, { par: 1, lvl: 2.6 }); s.flt('lp', 420, 0.8, { par: 1, lvl: 0.5 }); s.amp(0.004, 0.5, 0.9, 0.07); s.env(0.16, 0.5, 0.35, 0.1, 0, [A.cut(f), 74]); s.env(0.05, 0.12, 0, 0.05, 0, [A.pitch, 4]); s.late(7, 14, 0.3); s.eq('hp', 180, 0); drive(s, 'tube', 0.55, 0.9); s.eq('peq', 2400, 4); drive(s, 'soft', 0.3, 0.75); s.side(0.24, 9); plate(s, 0.18, 0.5, 0.35); s.vel([A.cut(f), 45]); s.press([A.cut(f), 55]); return s.p; },
 /* ice cold square, nothing round it but its own echo */
 tundra: h => { const s = kit(h, 0.05), A = s.A; pul(s, 1, 0.6, 0.5); const b = pul(s, 0.5, 0.25, 0.5, 3), c = sin(s, 3, 0.1); const f = s.flt('lp', 1700, 1.2); s.amp(0.003, 0.35, 0.45, 0.07); s.env(0.001, 0.09, 0, 0.05, 0, [A.pitch, 9]); snap(s, 0.16, [A.cut(f), 45], [A.lvl(c), 80]); s.eq('hp', 130, 0); s.side(0.3, 16); pong(s, 0.26, 0.45, 0.375, -0.5); s.vel([A.cut(f), 45]); return s.p; },
 /* goa: the filter plays its own sixteenths */
 mandala: h => { const s = kit(h, 0.05), A = s.A; saw(s, 1, 0.5); saw(s, 1, 0.4, 9); const y = s.fm(0.5, 0.15, 0); const f = s.flt('lp', 520, 5, { pol: 1 }); s.amp(0.003, 1, 0.92, 0.07); s.lfo({ wav: 4, syn: 1, rdiv: 12, ltr: 1, slew: 0.05 }, [A.cut(f), 60]); sync(s, 0, 1, [A.cut(f), 42]); s.eq('hp', 140, 0); drive(s, 'asym', 0.25, 0.75); pha(s, 0.3, 0.35); s.side(0.2, 10); pong(s, 0.22, 0.4, 0.375); s.vel([A.cut(f), 40], [A.lvl(y), 40]); return s.p; },
 /* ---- built from layers */
 /* the note, then its fifth, then its octave, stacking up while you hold */
 stairwell: h => { const s = kit(h, 0.05), A = s.A; const a = tri(s, 1, 0.6), b = pul(s, 1.5, 0.35, 0.5, 4), c = pul(s, 2, 0.35, 0.5, -4), d = sin(s, 3, 0.4, 3); const f = s.flt('lp', 1500, 1.2); s.vox({ uni: 1 }); s.amp(0.005, 1, 0.9, 0.18); s.env(0.45, 1, 1, 0.15, 0, [A.lvl(b), 100]); s.env(1, 1, 1, 0.15, 0, [A.lvl(c), 100]); s.env(1.8, 1, 1, 0.15, 0, [A.lvl(d), 100], [A.cut(f), 45]); s.eq('hp', 140, 0); s.side(0.18, 12); pong(s, 0.16); plate(s, 0.2, 0.5); s.vel([A.cut(f), 45]); return s.p; },
 /* a school film about the sea */
 filmstrip: h => { const s = kit(h, 0.07), A = s.A; tri(s, 1, 0.5, -6); const a = saw(s, 1, 0.3, 7), b = sin(s, 2, 0.18), d = s.o('dust', 1, 0.05); const f = s.flt('lp', 1500, 1.1); s.amp(0.012, 1.2, 0.75, 0.25); s.lfo({ wav: 0, rate: 0.55, ltr: 0 }, [A.pitch, 0.9]); s.lfo({ wav: 5, rate: 3, ltr: 0 }, [A.pitch, 0.5]); snap(s, 0.25, [A.cut(f), 40]); s.eq('hp', 160, 0); s.fx('tape', { p1: 0.14, p2: 0.3, mix: 1 }); s.eq('hsh', 4500, -3); s.chorus(0.35, 0.1, 0.5); pong(s, 0.2, 0.38, 0.375, -0.5); s.room(0.16, 0.5, 0.55, 3); s.vel([A.cut(f), 45], [A.lvl(b), 40]); return s.p; },
 /* plucked wire that turns into bowed wire */
 longwire: h => { const s = kit(h, 0.06), A = s.A; const a = sin(s, 1, 0.55), m = s.fm(3, 0.35, a), b = saw(s, 1, 0.45, 5), c = pul(s, 1, 0.3, 0.2, -5), n = s.o('nse', 1, 0.2); s.vox({ uni: 2, sprd: 7, wide: 0.9 }); const f = s.flt('lp', 2300, 0.9); s.amp(0.002, 1, 0.88, 0.2); snap(s, 0.03, [A.lvl(n), 100]); snap(s, 0.3, [A.lvl(m), 90]); s.env(0.35, 1, 1, 0.15, 0, [A.lvl(b), 100], [A.lvl(c), 100]); s.late(5.4, 11, 0.8); s.eq('hp', 150, 0); pha(s, 0.18, 0.25); s.side(0.18, 11); plate(s, 0.22, 0.5); s.vel([A.lvl(m), 50], [A.cut(f), 45]); return s.p; },
};
LAB.leads1 = N;
LAB.leadkit = { kit, saw, sin, tri, pul, wt, sup, pong, plate, pha, air, mud, drive, grow, snap, slow, sync };
LAB.pairs1 = { skyline: skyline(1), luckyone: lucky(1) };
const C = (t, beats = 16) => Object.assign(t.trim().split(/\s*\|\s*/).flatMap(x => { const [b, l, v, ...n] = x.split(/\s+/).map(Number); return n.map(m => [b, l, m, v]); }), { beats });
const L = LAB.lines;
/* notes that overlap slide. A minor, so no chord has to be guessed */
L.ltune = C('0 1.6 .85 57|1.5 .6 .65 60|2 1.8 .95 64|4 .6 .8 62|4.5 .6 .65 60|5 .85 .85 62|6 1.7 .9 57|8 1.1 .85 55|9 1.1 .8 57|10 1.8 1 65|12 .6 .8 64|12.5 .6 .7 62|13 2.5 .95 60');
L.lriff = C('0 .3 1 57|.5 .2 .55 57|.75 .45 .9 69|1.5 .3 .85 67|2 .3 .9 64|2.5 .2 .55 64|2.75 .9 1 62|4 .3 1 57|4.5 .2 .55 57|4.75 .45 .9 60|5.5 .3 .85 62|6 .8 .95 64|6.75 .7 .8 62|8 .3 1 57|8.5 .2 .55 57|8.75 .45 .9 69|9.5 .3 .85 67|10 .3 .9 64|10.5 .2 .55 64|10.75 .9 1 60|12 .3 1 53|12.5 .2 .55 53|12.75 .45 .9 57|13.5 .3 .85 60|14 1.6 1 59');
L.lheld = C('0 5.6 .55 57|6 .9 1 57|7 .8 1 64|8 4.1 .9 64|12 3.6 .95 60');
})();
