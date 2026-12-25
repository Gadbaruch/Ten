/* WHAT THE CHORD DICE ROLL. Recipes Gad kept over four rounds, none he killed, all held to his profile: short release, soft front, a body.
   BASEMENT, SKANK (dub echoes) and ORCHHIT (a hit) are on the shelf but not in here, because they break it on purpose.
   Wildness picks the shelf: warm and plain, dark and funky, moving, strange. The star counts twice.
   A sharp filter barely moves: ZAPP came out 4dB down when its vowel left the chord.
   `vary` moves what is safe: levels, speeds, colour, how much effect. Never ratios, never feedback, never a drive.
   A quarter of the minor ones are voiced as a minor 7 with a 9: he kept 7 of 7 of those in round 3. No 13ths, and always global.
   TRIM is dB, from the louder of held and stabs: a roll keeps your fader where it is. */
LAB.TRIM = {/*TRIM*/};
LAB.TIERS = [
  'chords1.anthem chords1.sunbeam chords1.vapour chords1.harpglass chords2.velvet chords2.ribbon chords2.ahh chords2.pipes chords2.musette chords2.bronze chords2.lowlight chords3.chrysalis chords3.dawnchorus chords3.hornswoggle chords3.undertow chords3.blacksilk chords5.disco chords5.garage',
  'chords4.panther chords4.panther chords4.noir chords4.monolith chords3.obsidian chords3.tarpit chords3.catacomb chords3.undertow chords3.blacksilk chords3.slinky chords3.mothership chords3.wahwah chords3.discothread chords3.hornswoggle chords3.zapp chords3.velcro chords5.garage chords5.filterhouse chords5.talkbox chords2.lowlight chords2.peacock chords2.bronze',
  'chords4.panther chords4.panther chords4.blackwidow chords4.monolith chords3.kaleido chords3.staircase chords3.ascender chords3.formantia chords3.polarity chords3.chrysalis chords3.dawnchorus chords3.velcro chords3.zapp chords3.catacomb chords3.obsidian chords2.jetstream chords2.arcade chords2.peacock chords2.titan chords5.hoover chords5.filterhouse',
  'chords4.panther chords4.blackwidow chords4.monolith chords3.kaleido chords3.polarity chords3.formantia chords3.staircase chords3.velcro chords3.zapp chords2.jetstream chords2.arcade chords2.titan chords5.hoover chords5.talkbox'
].map(t => t.split(' '));
LAB.vary = (p, rnd, wild) => {
  const w = 0.5 + wild * 0.8, by = o => Math.pow(2, (rnd() * 2 - 1) * o * w), to = (v, a, b, d = 3) => +clamp(v, a, b).toFixed(d);
  const tuned = new Set(); p.mod.forEach(m => { if (m.src === 4) (m.routes || []).forEach(r => { if (r.addr && r.addr.rack === 'flt') tuned.add(r.addr.slot); }); });
  p.osc.forEach((o, i) => { if (o.amt > 0 && i) o.amt = to(o.amt * by(0.35), 0.03, 1); if (o.fine) o.fine = to(o.fine * by(0.6), -14, 14, 1); });
  p.flt.forEach((f, i) => { if (f.typ && !tuned.has(i)) f.frq = Math.round(clamp(f.frq * by(f.q >= 2.5 ? 0.1 : 0.3), 80, 14000)); });
  p.mod.forEach(m => { if (m.src === 1 && m.a > 0.3) m.a = to(m.a * by(0.4), 0.3, 4); if (m.src === 2 && !m.syn) m.rate = to(m.rate * by(0.4), 0.05, 14); });
  p.fx.forEach(f => { if (['verb', 'phase', 'pha'].includes(XTYPES[f.typ]) && f.mix < 0.8) f.mix = to(f.mix * by(0.35), 0.02, 0.5); });
  const c = p.ply[0]; if (!c.map && (c.p1 === 3 || c.p1 === 5) && rnd() < 0.25) Object.assign(c, { p1: 5, p4: 3 });
  c.p3 = 1;
  return p;
};
/* a plain gain: the clipper at no drive is a straight line until full scale, and it is fed 12dB down */
LAB.trim = (p, db) => { const f = p.fx.filter(x => !x.typ).pop(); if (!f || Math.abs(db) < 0.7) return p;
  const i = db > 0 ? -6 : -12; Object.assign(f, { typ: XTYPES.indexOf('sat'), p1: 0, p2: 1, p3: DTYPES.indexOf('hard') - 1, p5: +(0.5 + i / 24.08).toFixed(3), p7: +clamp(0.5 + (db - i) / 24.08, 0, 1).toFixed(3), mix: 1, rv: 0 }); return p; };
LAB.roll = (rnd, wild, only) => {
  const T = LAB.TIERS[wild < 0.25 ? 0 : wild < 0.55 ? 1 : wild < 0.8 ? 2 : 3], id = only || T[Math.floor(rnd() * T.length)], [set, k] = id.split('.');
  return { p: LAB.trim(LAB.vary(LAB[set][k](LAB.tools(rnd)), rnd, wild), LAB.TRIM[id] || 0), id: k };
};
