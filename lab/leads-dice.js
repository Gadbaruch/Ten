/* WHAT THE LEAD DICE ROLL. The 54 recipes Gad kept over two rounds, none he killed. SKYLINE without its drive, the way he picked it.
   Wildness picks the shelf: plain, warm and dark; club and funk; things that move; strange. The three stars (SILKBOW DUSK DOMINATOR) count twice.
   `vary` moves what is safe: levels, speeds, colour, slide, how much effect. Never ratios, never feedback, never a drive, never the vibrato's depth;
   its speed moves a little. A sharp filter, or one tuned to the key, barely moves or not at all.
   TRIM is dB, from the loudest of the three lines: a roll keeps your fader where it is. */
LAB.TRIM = {/*TRIM*/};
LAB.TIERS = [
  'leads1.silkbow leads1.silkbow leads2.dusk leads2.dusk leads2.nightlight leads2.lamplight leads2.blackbow leads2.candypaint leads2.lowrider leads1.whistle leads1.skyline leads1.luckyone leads1.honeybee leads1.replicant leads1.reedpipe leads1.apricot leads1.siren leads1.aetherphone leads1.filmstrip leads1.bellhorn',
  'leads1.silkbow leads1.silkbow leads2.dusk leads2.dusk leads2.dominator leads2.dominator leads2.basalt leads2.switchblade leads2.ghostwire leads2.slantsix leads2.hydraulic leads2.lowrider leads2.blackbow leads2.afterglow leads2.ninetynine leads2.sunrise leads2.tropic leads2.pogo leads1.whistle leads1.nightdrive leads1.polymod leads1.luckyone leads1.candy leads1.longwire leads1.loudmouth leads1.festival leads1.replicant',
  'leads2.dominator leads2.dominator leads2.dusk leads2.dusk leads1.silkbow leads1.silkbow leads2.barrel leads2.strobelight leads2.hoodwink leads2.pogo leads2.squeaker leads2.tropic leads2.afterglow leads2.lipgloss leads2.sugarcrash leads2.rewinder leads2.forgery leads2.hydraulic leads1.acidrain leads1.mandala leads1.feedback leads1.stairwell leads1.cartridge leads1.glasswire leads1.polymod leads1.loudmouth leads1.festival leads1.longwire',
  'leads2.dominator leads2.dominator leads2.escalator leads2.switchboard leads2.moth leads2.rewinder leads2.shrapnel leads2.forgery leads2.latex leads2.lipgloss leads2.sugarcrash leads2.squeaker leads2.strobelight leads2.ghostwire leads1.acidrain leads1.mandala leads1.feedback leads1.stairwell leads1.glasswire leads1.cartridge'
].map(t => t.split(' '));
LAB.vary = (p, rnd, wild) => {
  const w = 0.5 + wild * 0.8, by = o => Math.pow(2, (rnd() * 2 - 1) * o * w), to = (v, a, b, d = 3) => +clamp(v, a, b).toFixed(d);
  const tuned = new Set(), bends = m => (m.routes || []).some(r => r.addr && r.addr.key === 'pitch');
  p.mod.forEach(m => { if (m.src === 4) (m.routes || []).forEach(r => { if (r.addr && r.addr.rack === 'flt') tuned.add(r.addr.slot); }); });
  p.osc.forEach((o, i) => { if (o.amt > 0 && i) o.amt = to(o.amt * by(0.35), 0.03, 1); if (o.fine) o.fine = to(o.fine * by(0.6), -14, 14, 1); });
  p.flt.forEach((f, i) => { if (f.typ && !tuned.has(i)) f.frq = Math.round(clamp(f.frq * by(f.q >= 2.5 ? 0.1 : 0.3), 80, 14000)); });
  p.mod.forEach(m => { if (m.src === 1 && m.a > 0.3) m.a = to(m.a * by(0.4), 0.3, 4); if (m.src === 2 && !m.syn) m.rate = to(m.rate * by(bends(m) ? 0.12 : 0.4), 0.05, 14); });
  p.fx.forEach(f => { if (['verb', 'phase', 'pha'].includes(XTYPES[f.typ]) && f.mix < 0.8) f.mix = to(f.mix * by(0.35), 0.02, 0.5); });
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
