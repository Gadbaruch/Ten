/* WHAT THE BASS DICE ROLL. Every recipe Gad kept a sound from, and none he killed (slung, solid, worn, jump, tear, ruin).
   Wildness picks the shelf it comes from, as it does for the other kinds: the plain ones, the classics with his
   starred ones among them, the modern ones, and then the dirt. A star counts twice.
   TRIM is dB, measured at the channel (lab/analyse.py, medians), and goes into the drive's own output: a roll keeps
   your fader where it is, so a recipe has to arrive level by itself. */
LAB.TRIM = {"bass3.acid": -2.9, "bass3.dread": -4.9, "bass3.eight": -5.2, "bass3.garage": -3.4, "bass3.growl": -4.5, "bass3.hoover": -3.6, "bass3.juno": -1.2, "bass3.model": -0.7, "bass3.organ": 4.6, "bass3.reese": -1.1, "bass3.roll": -5.7, "bass3.rubber": 1.9, "bass3.slap": -2.1, "bass3.tech": -1.6, "bass3.thump": -0.9, "bass3.warp": -5.9, "bass3.wave": -1.5, "bass4.colour": 0.9, "bass4.deep": -0.2, "bass4.donk": 7.2, "bass4.foghorn": -1.1, "bass4.folder": -4.1, "bass4.growl": -3.4, "bass4.machine": -3.2, "bass4.reese": -0.3, "bass4.riddim": -3.3, "bass4.ring": 1.7, "bass4.roller": 0.7, "bass4.scream": -1.8, "bass4.stepper": -3.2, "bass4.yoi": -3.3, "bass5.blown": -4.3, "bass5.burn": -4.9, "bass5.chainsaw": -2.4, "bass5.choir": -3.1, "bass5.colour": -2.3, "bass5.glass": -1.1, "bass5.gravel": -3.7, "bass5.grinder": -3.6, "bass5.machine": -4.2, "bass5.mirror": -6.6, "bass5.pipe": -3.0, "bass5.preacher": -3.8, "bass5.scream": -1.0, "bass5.statement": -2.3, "bass5.warehouse": -3.8};
LAB.TIERS = [
  'bass3.model bass3.juno bass3.rubber bass3.organ bass3.thump bass3.roll bass3.eight bass3.wave bass3.tech bass4.deep',
  'bass3.model bass3.juno bass3.rubber bass3.organ bass3.thump bass3.roll bass3.eight bass3.wave bass3.tech bass3.warp bass3.garage bass3.slap bass3.acid bass3.reese bass3.dread bass3.hoover bass4.deep bass4.donk bass4.roller bass4.foghorn bass5.statement bass5.pipe bass5.choir bass5.choir bass5.glass bass5.glass bass5.colour bass5.colour bass4.scream',
  'bass3.growl bass3.acid bass3.hoover bass4.growl bass4.yoi bass4.riddim bass4.reese bass4.machine bass4.folder bass4.ring bass4.stepper bass4.foghorn bass4.colour bass4.colour bass4.scream bass4.scream bass5.statement bass5.pipe bass5.choir bass5.choir bass5.glass bass5.glass bass5.colour bass5.colour bass5.scream',
  'bass4.growl bass4.yoi bass4.riddim bass4.machine bass4.ring bass4.stepper bass4.scream bass4.colour bass5.scream bass5.scream bass5.grinder bass5.chainsaw bass5.blown bass5.burn bass5.warehouse bass5.gravel bass5.machine bass5.mirror bass5.preacher bass5.choir bass5.colour'
].map(t => t.split(' '));
LAB.roll = (rnd, wild, only) => {
  const T = LAB.TIERS[wild < 0.25 ? 0 : wild < 0.55 ? 1 : wild < 0.8 ? 2 : 3], id = only || T[Math.floor(rnd() * T.length)], [set, k] = id.split('.');
  const p = LAB[set][k](LAB.tools(rnd)), s = p.fx.filter(f => XTYPES[f.typ] === 'sat').pop();
  if (s) s.p7 = clamp(s.p7 + LAB.TRIM[id] / 24.08, 0, 1);
  return { p, id: k };
};
