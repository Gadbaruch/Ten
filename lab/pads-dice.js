/* WHAT THE PAD DICE ROLL. Every recipe Gad kept a sound from over three rounds, none he killed.
   Wildness picks the shelf: the classics, the slow and wide, the strange, the ones that come apart. The star counts twice.
   Each was judged as ONE sound, so `vary` moves what is safe: levels, times, speeds, colour, how much effect. Never ratios, never
   a filter tuned to the key, never a grain's pitch, never feedback. A pad must still swell and still move, so attacks stay under
   4.5 seconds and slow movement stays slow.
   TRIM is dB, from one long chord per sound: a roll keeps your fader where it is. */
LAB.TRIM = {/*TRIM*/};
LAB.TIERS = [
  'pads1.solina pads1.solina pads1.sunset pads1.vangelis pads1.anthem pads1.dawn pads1.sepia pads1.stringbow pads1.pianopad pads1.mall pads2.orchestra pads2.mellotron pads2.violas pads2.consort pads2.cumulus pads2.flute pads2.organist pads2.hollow pads2.candle pads2.fifths',
  'pads1.solina pads1.solina pads1.breathing pads1.shimmer pads1.vowels pads1.dawn pads1.monks pads1.armonica pads1.shoreline pads1.wall pads1.rake pads2.plainsong pads2.crystal pads2.winter pads2.bellows pads2.staircase pads2.tworooms pads2.undertow pads2.lens pads2.software pads2.harbour pads2.highlands pads2.temple pads3.aurora pads3.eventide pads3.noir pads3.organum pads3.landing',
  'pads1.insects pads1.eclipse pads1.machine pads1.rake pads2.dice pads2.whispers pads2.receiver pads2.temple pads2.software pads2.lens pads2.staircase pads3.aurora pads3.frozen pads3.organum pads3.landing pads3.clockwork pads3.prism pads3.orbit pads3.fourwinds pads3.monsoon pads3.ghosts pads3.memory pads3.warpfield pads3.jetstream pads3.spokes pads3.eventide',
  'pads1.insects pads1.machine pads2.receiver pads2.whispers pads2.dice pads3.disintegrate pads3.shatter pads3.rewind pads3.dubplate pads3.bitcathedral pads3.clockwork pads3.ghosts pads3.memory pads3.warpfield pads3.frozen pads3.prism pads3.jetstream pads3.landing pads3.spokes pads3.monsoon'
].map(t => t.split(' '));
LAB.vary = (p, rnd, wild) => {
  const w = 0.5 + wild * 0.8, by = o => Math.pow(2, (rnd() * 2 - 1) * o * w), to = (v, a, b, d = 3) => +clamp(v, a, b).toFixed(d);
  const tuned = new Set(); p.mod.forEach(m => { if (m.src === 4) (m.routes || []).forEach(r => { if (r.addr && r.addr.rack === 'flt') tuned.add(r.addr.slot); }); });
  p.osc.forEach((o, i) => { if (o.amt > 0 && i) o.amt = to(o.amt * by(0.35), 0.03, 1); if (o.fine) o.fine = to(o.fine * by(0.6), -14, 14, 1); });
  p.flt.forEach((f, i) => { if (f.typ && !tuned.has(i)) f.frq = Math.round(clamp(f.frq * by(0.35), 80, 14000)); });
  p.mod.forEach(m => { if (m.src === 1) { if (m.a > 0.03) m.a = to(m.a * by(0.4), 0.03, Math.max(4.5, m.a)); m.r = to(m.r * by(0.35), 0.3, 3.5); }
    if (m.src === 2 && !m.syn) m.rate = to(m.rate * by(0.4), 0.04, 40); });
  p.fx.forEach(f => { if (['verb', 'phase', 'pha', 'grain'].includes(XTYPES[f.typ]) && f.mix < 0.8) f.mix = to(f.mix * by(0.4), 0.02, 0.6); });
  return p;
};
/* a plain gain: the clipper at no drive is a straight line until full scale, and it is fed 12dB down */
LAB.trim = (p, db) => { const f = p.fx.filter(x => !x.typ).pop(); if (!f || Math.abs(db) < 0.7) return p;
  const i = db > 0 ? -6 : -12; Object.assign(f, { typ: XTYPES.indexOf('sat'), p1: 0, p2: 1, p3: DTYPES.indexOf('hard') - 1, p5: +(0.5 + i / 24.08).toFixed(3), p7: +clamp(0.5 + (db - i) / 24.08, 0, 1).toFixed(3), mix: 1, rv: 0 }); return p; };
LAB.roll = (rnd, wild, only) => {
  const T = LAB.TIERS[wild < 0.25 ? 0 : wild < 0.55 ? 1 : wild < 0.8 ? 2 : 3], id = only || T[Math.floor(rnd() * T.length)], [set, k] = id.split('.');
  return { p: LAB.trim(LAB.vary(LAB[set][k](LAB.tools(rnd)), rnd, wild), LAB.TRIM[id] || 0), id: k };
};
