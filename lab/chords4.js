/* CHORDS, ROUND 4, a short one (2026-12-25). Two halves.
   AGAIN: eight killed in round 3 on the parts that lost (strut 0 of 4, dusk and creep 2 of 6). The SAME patch, untouched, on a part that won
   (pocket 4 of 4, swellup 4 of 4), so a second kill is about the sound.
   NEW: eight dark ones. Dark kept so far has a voice of its own (obsidian opens, tarpit sweeps, catacomb sings); killed were saws under a low
   filter. So each of these has one thing you could name with your eyes shut. No saturation, short tails, all global, as before. */
(() => {
const Q = { fifth: 1, min: 3, mi7: 5, sus: 6 }, X = { 0: 0, 7: 1, 9: 3, 11: 4 };
const kit = (h, q, o = {}) => { const s = LAB.kit(h); s.p.cat = 'chord';
  Object.assign(s.p.ply[0], { typ: 1, p1: Q[q], p2: 0, p3: 1, p4: X[o.ext || 0], p5: o.inv || 0, p7: o.open || 0, p8: o.bass || 0 }); return s; };
const saw = (s, r, a, f = 0) => s.o('saw', r, a, { phm: 1, fine: f }), sin = (s, r, a, f = 0) => s.o('sin', r, a, { fine: f }), tri = (s, r, a, f = 0) => s.o('tri', r, a, { fine: f });
const pul = (s, r, a, pw, f = 0) => s.o('sqr', r, a, { pw, phm: 1, fine: f });
const wt = (s, a, b, amt, rat = 1, x = {}) => { const w = [a, b].map(n => WTNAMES.indexOf(n)); if (Math.min(...w) < 0) throw new Error('no table ' + a + ' ' + b);
  const i = s.o('wt', rat, amt, { posa: 0.3, posb: 0.3, mrph: 0, fold: 0, phm: 1, ...x }); Object.assign(s.p.osc[i], { wta: w[0], wtb: w[1] }); return i; };
const plate = (s, mix, damp = 0.5, pre = 0.14) => s.fx('verb', { rv: 1, p1: 0.3, p2: damp, p3: 1, p5: pre, mix });
const pha = (s, hz, mix) => s.fx('pha', { p1: (hz - 0.05) / 3, p2: 0.8, p3: 1, mix }), mud = (s, hz = 300, db = -3) => s.eq('peq', hz, db), air = (s, db = 2) => s.eq('hsh', 7500, db);
const grow = (s, t, ...to) => s.env(t, 1, 1, 0.1, 0, ...to), slow = (s, rate, ph, ...to) => s.lfo({ wav: 0, rate, ltr: 1, ph }, ...to), vib = (s, rate, amt) => s.lfo({ wav: 0, rate, ltr: 0 }, [s.A.pitch, amt]);
const N = {
 /* a low chant on an open fifth, and one overtone whistling a tune over it, step by step, the way throat singers do */
 throatsong: h => { const s = kit(h, 'fifth', { bass: 1 }), A = s.A; pul(s, 0.5, 0.5, 0.14); pul(s, 1, 0.35, 0.2, 5); s.vox({ uni: 1 });
   const f = s.flt('fmnt', 330, 4, { par: 1, lvl: 1.3, spr: 0.15 }), w = s.flt('bp', 1500, 30, { par: 1, lvl: 3 }); s.flt('lp', 240, 0.9, { par: 1, lvl: 1.5 });
   s.amp(0.03, 1, 0.95, 0.12); s.lfo({ wav: 4, syn: 1, rdiv: 6, ltr: 1, slew: 0.2 }, [A.cut(w), 48]); grow(s, 2.8, [A.spr(f), 75]); vib(s, 5.2, 0.1); s.eq('hp', 60, 0); s.side(0.28, 15); plate(s, 0.26); s.vel([A.cut(f), 25]); s.press([A.cut(w), 50]); return s.p; },
 /* struck glass gone cold: metal comes up through it while you hold */
 blackmirror: h => { const s = kit(h, 'mi7', { ext: 9, open: 1 }), A = s.A; const a = wt(s, 'glass', 'metal', 0.5, 1, { posa: 0.25, posb: 0.5 }), b = wt(s, 'glass', 'metal', 0.35, 1, { posa: 0.5, posb: 0.2, fine: 8 }); sin(s, 0.5, 0.35);
   s.vox({ uni: 3, sprd: 12, wide: 0.9 }); const f = s.flt('lp', 1100, 1.6); s.amp(0.02, 1, 0.95, 0.12); grow(s, 2.6, [A.wt(a, 'mrph'), 100], [A.cut(f), 45]); slow(s, 0.31, 90, [A.wt(b, 'mrph'), 90]);
   s.eq('hp', 60, 0); mud(s); s.chorus(0.3, 0.08, 0.5); plate(s, 0.22); s.vel([A.cut(f), 45]); return s.p; },
 /* hollow metal an octave under itself, breathing in */
 monolith: h => { const s = kit(h, 'mi7', { ext: 9, bass: 1 }), A = s.A; const a = sin(s, 1, 0.55), m = s.fm(0.5, 0.4, a), b = sin(s, 1, 0.4, 8), n = s.fm(1.5, 0.25, b); s.vox({ uni: 2, sprd: 8, wide: 0.9 });
   const f = s.flt('lp', 1700, 0.8); s.amp(0.03, 1, 0.95, 0.12); grow(s, 2.4, [A.lvl(m), 90]); slow(s, 0.35, 270, [A.lvl(n), 95]); s.eq('hp', 55, 0); mud(s, 320, -2); pha(s, 0.12, 0.3); plate(s, 0.22); s.vel([A.lvl(m), 40], [A.cut(f), 30]); return s.p; },
 /* the organ under the church: stopped pipes, a fifth in the mixture, two ranks drifting apart */
 crypt: h => { const s = kit(h, 'min', { ext: 9, bass: 1 }), A = s.A; const w = wt(s, 'organ', 'organ', 0.45, 1, { posa: 0.05, posb: 0.9 }); tri(s, 0.5, 0.4, 3); const q = pul(s, 3, 0.4, 0.5, -4), t = pul(s, 4, 0.35, 0.5, 5); s.vox({ uni: 2, sprd: 7, wide: 0.9 });
   const f = s.flt('lp', 750, 1.2); s.amp(0.02, 1, 1, 0.1); s.env(1.4, 1, 1, 0.1, 0, [A.lvl(q), 100]); grow(s, 3, [A.lvl(t), 100], [A.wt(w, 'mrph'), 100], [A.cut(f), 62]); s.lfo({ wav: 0, rate: 5.4, ltr: 1 }, [A.cut(f), 16]); s.eq('hp', 60, 0); mud(s, 350, -2.5); s.side(0.28, 16); plate(s, 0.3, 0.45, 0.18); s.vel([A.cut(f), 40]); return s.p; },
 /* low, resonant, prowling in time */
 panther: h => { const s = kit(h, 'mi7', { ext: 9 }), A = s.A; saw(s, 1, 0.5); pul(s, 0.5, 0.4, 0.35, 5); s.vox({ uni: 2, sprd: 9, wide: 0.7 }); const f = s.flt('lp', 230, 4, { pol: 1 }); s.amp(0.012, 0.6, 0.92, 0.07);
   s.lfo({ wav: 1, syn: 1, rdiv: 5, ltr: 1, ph: 270 }, [A.cut(f), 62]); s.env(0.05, 0.25, 0.2, 0.07, 0, [A.cut(f), 40]); s.eq('hp', 60, 0); mud(s, 250, -2.5); pha(s, 0.2, 0.35); s.side(0.22, 12); plate(s, 0.13); s.vel([A.cut(f), 50]); s.press([A.cut(f), 45]); return s.p; },
 /* strings shaking near the bridge */
 blackwidow: h => { const s = kit(h, 'min', { ext: 9, open: 1 }), A = s.A; const a = saw(s, 1, 0.5, -6), b = saw(s, 1, 0.45, 6); sin(s, 0.5, 0.3); s.vox({ uni: 3, sprd: 14, wide: 1 });
   const f = s.flt('lp', 620, 1.2), g = s.flt('peq', 520, 3, { gn: 6 }); s.amp(0.035, 1, 0.95, 0.11); s.lfo({ wav: 1, rate: 11.5, ltr: 0 }, [A.lvl(a), 88], [A.lvl(b), 88], [A.cut(f), 38]); grow(s, 2.4, [A.cut(f), 50], [A.cut(g), 45]); s.lfo({ wav: 5, rate: 3, ltr: 0 }, [A.pitch, 0.14]);
   s.eq('hp', 75, 0); mud(s, 260, -3); plate(s, 0.24, 0.55); s.vel([A.cut(f), 45]); return s.p; },
 /* two peaks winding round each other */
 serpent: h => { const s = kit(h, 'mi7', { ext: 9, open: 1 }), A = s.A; saw(s, 1, 0.5); pul(s, 1, 0.3, 0.3, 6); s.o('sin', 0.5, 0.3); s.vox({ uni: 3, sprd: 12, wide: 0.7 });
   const f = s.flt('bp', 300, 5, { par: 1, lvl: 1.7 }), g = s.flt('bp', 1500, 5, { par: 1, lvl: 1.3 }); s.flt('lp', 330, 0.8, { par: 1, lvl: 0.9 }); s.amp(0.02, 1, 0.95, 0.11); slow(s, 0.45, 270, [A.cut(f), 72]); slow(s, 0.45, 90, [A.cut(g), 66]);
   s.eq('hp', 65, 0); mud(s, 260, -2); s.chorus(0.3, 0.08, 0.4); plate(s, 0.18); s.vel([A.cut(f), 25], [A.cut(g), 25]); s.press([A.cut(g), 45]); return s.p; },
 /* a muted horn section in a dark room, the shake arrives late */
 noir: h => { const s = kit(h, 'mi7', { ext: 9, inv: -1 }), A = s.A; const b = wt(s, 'brass', 'brass', 0.5, 1, { posa: 0.1, posb: 0.45 }), c = wt(s, 'brass', 'brass', 0.35, 1, { posa: 0.25, posb: 0.4, fine: -9 }); tri(s, 0.5, 0.3); s.vox({ uni: 2, sprd: 9, wide: 0.8 });
   const f = s.flt('bp', 620, 1.4, { par: 1, lvl: 1.6 }); s.flt('lp', 420, 0.8, { par: 1, lvl: 1 }); s.amp(0.02, 0.6, 0.92, 0.09); s.env(0.07, 0.3, 0.5, 0.08, 0, [A.cut(f), 45], [A.wt(b, 'mrph'), 70]); s.env(0.001, 0.09, 0, 0.05, 0, [A.pitch, -0.8]); vib(s, 4.8, 0.12);
   s.eq('hp', 70, 0); mud(s, 340, -2.5); s.side(0.24, 13); plate(s, 0.22, 0.5, 0.18); s.vel([A.cut(f), 45]); return s.p; },
};
LAB.chords4 = Object.fromEntries(Object.entries(N).map(([k, f]) => [k, h => { const p = LAB.tight(f)(h);
  for (const x of p.fx) { const t = XTYPES[x.typ]; if (t === 'sat' || t === 'qual' || (t === 'tape' && x.p2 > 0)) throw new Error('drive on ' + k); } return p; }]));
LAB.again4 = 'undertow nocturne blacksilk ironlung midnightdub greasy rubberneck bootleg'.split(' ');
const L = LAB.lines, won = { pocket: L['ownc3-slinky'], swellup: L['ownc3-obsidian'] };
const own = { undertow: 'swellup', nocturne: 'swellup', blacksilk: 'swellup', ironlung: 'swellup', midnightdub: 'pocket', greasy: 'pocket', rubberneck: 'pocket', bootleg: 'pocket',
  throatsong: 'swellup', blackmirror: 'swellup', monolith: 'swellup', crypt: 'swellup', blackwidow: 'swellup', serpent: 'swellup', panther: 'pocket', noir: 'pocket' };
for (const k of [...LAB.again4, ...Object.keys(LAB.chords4)]) { if (!won[own[k]]) throw new Error('no part for ' + k); L['ownc4-' + k] = won[own[k]]; }
})();
