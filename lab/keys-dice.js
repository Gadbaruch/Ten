/* WHAT THE KEYS DICE ROLL. Every recipe Gad kept a sound from, none he killed, and no Rhodes (killed twice).
   Wildness picks the shelf: plain ones, the classics, the textures, the strange. A star counts twice.
   Most of these recipes were judged as ONE sound, so `vary` moves what is safe to move: levels, times, speeds, colour,
   effects. Never ratios, never a filter tuned to the key, never how a note starts: that is what he said yes to.
   TRIM is dB, from the judged rounds: a roll keeps your fader where it is, so a recipe has to arrive level by itself. */
LAB.TRIM = {/*TRIM*/};
LAB.TIERS = [
  'keys2.upright keys1.piano keys1.felt keys1.felt keys1.celeste keys2.marimba keys2.vibes keys2.wurli keys2.tape keys2.clav keys1.tonewheel keys2.house keys2.thumb keys2.toy keys2.musicbox keys1.harmonium',
  'keys2.upright keys1.felt keys1.felt keys1.tongue keys1.tongue keys1.celeste keys2.marimba keys2.vibes keys2.wurli keys2.clav keys2.house keys2.thumb keys2.harp keys2.handpan keys2.poly keys2.voices keys2.combo keys2.glass keys2.pipes keys3.dulcimer keys3.koto keys3.casio keys3.musette keys3.brass keys3.halo keys3.flutes keys3.ensemble keys4.superpluck keys4.pearl keys4.wah keys4.steelstring keys4.handbell keys4.flageolet keys4.bloom keys5.village keys5.village keys5.temper keys5.temper keys5.vespers keys5.carousel keys5.lullaby keys5.fanfare keys5.kite',
  'keys1.tongue keys2.prepared keys2.broken keys2.rake keys3.quills keys3.tube keys3.folded keys3.talk keys3.breath keys3.stab keys3.palm keys3.console keys3.sampler keys3.seasick keys4.cartoon keys4.split keys4.singer keys4.quint keys4.cowbells keys4.ebow keys4.gongs keys4.toms keys4.spring keys4.octaves keys4.whistle keys4.unfold keys4.tabla keys4.congas keys4.icicles keys4.rubber keys4.shawm keys4.triangle keys5.village keys5.village keys5.temper keys5.temper keys5.porcelain keys5.clockwork keys5.shelter keys5.origami keys5.oracle keys5.answer keys5.borealis keys5.seance keys5.tide keys5.ritual keys5.interlock keys5.longbow keys5.cabinet',
  'keys2.prepared keys3.droplets keys3.static keys3.scatter keys3.shuffle keys3.rain keys3.talk keys3.sampler keys3.seasick keys4.dealt keys4.aliased keys4.telephone keys4.shaken keys4.cartoon keys4.spring keys4.unfold keys5.village keys5.temper keys5.lantern keys5.crickets keys5.swarm keys5.kettle keys5.descent keys5.receipt keys5.aviary keys5.interlock keys5.oracle keys5.origami'
].map(t => t.split(' '));
LAB.vary = (p, rnd, wild) => {
  const w = 0.5 + wild * 0.8, by = o => Math.pow(2, (rnd() * 2 - 1) * o * w), to = (v, a, b, d = 3) => +clamp(v, a, b).toFixed(d);
  const tuned = new Set(); p.mod.forEach(m => { if (m.src === 4) (m.routes || []).forEach(r => { if (r.addr && r.addr.rack === 'flt') tuned.add(r.addr.slot); }); });
  p.osc.forEach((o, i) => { if (o.amt > 0 && i) o.amt = to(o.amt * by(0.35), 0.03, 1); if (o.fine) o.fine = to(o.fine * by(0.6), -14, 14, 1); });
  p.flt.forEach((f, i) => { if (f.typ && !tuned.has(i)) f.frq = Math.round(clamp(f.frq * by(0.35), 80, 14000)); });
  p.mod.forEach(m => { if (m.src === 1) { m.d = to(m.d * by(0.5), 0.008, 6); m.r = to(m.r * by(0.4), 0.02, 2); if (m.a > 0.03) m.a = to(m.a * by(0.5), 0.02, 1.5); } if (m.src === 2 && !m.syn) m.rate = to(m.rate * by(0.4), 0.05, 40); });
  p.fx.forEach(f => { if (['verb', 'phase', 'pha', 'grain'].includes(XTYPES[f.typ])) f.mix = to(f.mix * by(0.5), 0.05, 0.5); });
  return p;
};
/* a plain gain: the clipper at no drive is a straight line until full scale, and it is fed 12dB down */
LAB.trim = (p, db) => { const f = p.fx.filter(x => !x.typ).pop(); if (!f || Math.abs(db) < 0.7) return p;
  const i = db > 0 ? -6 : -12; Object.assign(f, { typ: XTYPES.indexOf('sat'), p1: 0, p2: 1, p3: DTYPES.indexOf('hard') - 1, p5: +(0.5 + i / 24.08).toFixed(3), p7: +clamp(0.5 + (db - i) / 24.08, 0, 1).toFixed(3), mix: 1, rv: 0 }); return p; };
LAB.roll = (rnd, wild, only) => {
  const T = LAB.TIERS[wild < 0.25 ? 0 : wild < 0.55 ? 1 : wild < 0.8 ? 2 : 3], id = only || T[Math.floor(rnd() * T.length)], [set, k] = id.split('.');
  return { p: LAB.trim(LAB.vary(LAB[set][k](LAB.tools(rnd)), rnd, wild), LAB.TRIM[id] || 0), id: k };
};
