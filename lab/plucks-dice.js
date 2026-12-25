/* WHAT THE PLUCK DICE ROLL. The 50 recipes Gad kept over two rounds, none he killed. STARGAZER and NEONFISH won with their echo and without: the dice have both.
   Wildness picks the shelf: round, warm and dark; club and funk; layers that take turns; strange. The two stars (VELVETROPE ICECUBE) count twice.
   `vary` moves what is safe: levels, colour, speeds, how much effect, and how long it rings, all the layers by the same amount so they keep their order.
   Never ratios, never feedback, never a drive. A sharp filter barely moves; one tuned to a note, not at all.
   TRIM is dB, from the loudest of the three lines: a roll keeps your fader where it is. */
LAB.TRIM = {/*TRIM*/};
LAB.TIERS = [
  'plucks2.velvetrope plucks2.velvetrope plucks2.icecube plucks2.icecube plucks1.candlewax plucks1.raindrop plucks1.inkdrop plucks1.oldtape plucks1.coconut plucks1.toothpick plucks1.pizzicato plucks1.lutestring plucks1.palmwine plucks1.hammerfall plucks2.cellar plucks2.thumbnail plucks2.hibiscus plucks2.innards plucks2.parlour plucks2.spindle plucks2.velours plucks2.coalmine plucks2.paperboat plucks2.lagoon',
  'plucks2.velvetrope plucks2.velvetrope plucks2.icecube plucks2.icecube plucks1.stargazer pluckpairs1.stargazer plucks1.neonfish pluckpairs1.neonfish plucks1.confetti plucks1.sherbet plucks1.sonar plucks1.pinball plucks1.icicle plucks1.bowery plucks1.chickenscratch plucks1.coconut plucks2.skyscraper plucks2.lagoon plucks2.glowstick plucks2.polaroid plucks2.riverbed plucks2.geode plucks2.skylark plucks2.oilslick plucks2.joystick',
  'plucks2.icecube plucks2.icecube plucks2.velvetrope plucks2.velvetrope plucks1.domino plucks1.skipstone plucks1.afterimage plucks1.backdraft plucks1.beadjar plucks1.vowelpop plucks1.confetti plucks1.icicle plucks1.sherbet plucks2.aftershock plucks2.roulette plucks2.oilslick plucks2.riverbed plucks2.geode plucks2.skylark plucks2.choirboy plucks2.spindle plucks2.glowstick',
  'plucks2.icecube plucks2.icecube plucks1.rustbelt plucks1.beadjar plucks1.vowelpop plucks1.skipstone plucks1.domino plucks1.backdraft plucks1.sonar plucks1.pinball plucks1.afterimage plucks2.sputnik plucks2.choirboy plucks2.joystick plucks2.roulette plucks2.aftershock plucks2.innards plucks2.geode'
].map(t => t.split(' '));
LAB.vary = (p, rnd, wild) => {
  const w = 0.5 + wild * 0.8, by = o => Math.pow(2, (rnd() * 2 - 1) * o * w), to = (v, a, b, d = 3) => +clamp(v, a, b).toFixed(d);
  const tuned = new Set(), bends = m => (m.routes || []).some(r => r.addr && r.addr.key === 'pitch'), ring = by(0.4);
  p.mod.forEach(m => { if (m.src === 4) (m.routes || []).forEach(r => { if (r.addr && r.addr.rack === 'flt') tuned.add(r.addr.slot); }); });
  p.osc.forEach((o, i) => { if (o.amt > 0 && i) o.amt = to(o.amt * by(0.35), 0.03, 1); if (o.fine) o.fine = to(o.fine * by(0.6), -14, 14, 1); });
  p.flt.forEach((f, i) => { if (f.typ && !tuned.has(i) && f.q < 6) f.frq = Math.round(clamp(f.frq * by(f.q >= 2.5 ? 0.1 : 0.3), 80, 14000)); });
  p.mod.forEach(m => { if (m.src === 1 && !bends(m) && m.d >= 0.04) m.d = to(m.d * ring, 0.03, 3); if (m.src === 2 && !m.syn) m.rate = to(m.rate * by(bends(m) ? 0.12 : 0.4), 0.05, 26); });
  p.fx.forEach(f => { if (['verb', 'phase', 'pha', 'fla'].includes(XTYPES[f.typ]) && f.mix < 0.8) f.mix = to(f.mix * by(0.35), 0.02, 0.5); });
  if (p.vox.glide > 0.02) p.vox.glide = to(p.vox.glide * by(0.5), 0.02, 0.25);
  return p;
};
/* a plain gain: the clipper at no drive is a straight line until full scale, and it is fed 12dB down */
LAB.trim = (p, db) => { if (Math.abs(db) < 0.7) return p; const f = p.fx.filter(x => !x.typ).pop(); if (!f) throw new Error('no slot for the trim');
  const i = db > 0 ? -6 : -12; Object.assign(f, { typ: XTYPES.indexOf('sat'), p1: 0, p2: 1, p3: DTYPES.indexOf('hard') - 1, p5: +(0.5 + i / 24.08).toFixed(3), p7: +clamp(0.5 + (db - i) / 24.08, 0, 1).toFixed(3), mix: 1, rv: 0 }); return p; };
LAB.roll = (rnd, wild, only) => {
  const T = LAB.TIERS[wild < 0.25 ? 0 : wild < 0.55 ? 1 : wild < 0.8 ? 2 : 3], id = only || T[Math.floor(rnd() * T.length)], [set, k] = id.split('.');
  return { p: LAB.trim(LAB.vary(LAB[set][k](LAB.tools(rnd)), rnd, wild), LAB.TRIM[id] || 0), id: k };
};
