/* UMPF: LIGHT CLIPPING FOR KICKS, SNARES AND CLAPS. GAD: "add some clipping and minimal distortion on kicks and snares and claps to make them a more umpf".
   NOT TEN's `clip` effect: that is a limiter, made not to be heard. And NOT another distortion after the first: each one plays the drum 4ms late
   (measured, two are 8). So the drive a drum already has is pushed harder, its own curve and tone kept, and its output turned down by as much.
   A drum with no drive gets one soft clip, before any delay or room so they are not driven too.
   x: how many times harder. pk: the drum's peak on the recorder, used when there is no drive yet. */
LAB.clip = (data, x, pk = 0.2) => {
  const d = JSON.parse(JSON.stringify(data)), T = n => XTYPES.indexOf(n), g = v => Math.log(v) / Math.log(4) / 2;
  let i = d.fx.findIndex(f => f.typ === T('sat') && !f.off && f.p3 !== 5);           // not the bitcrusher
  if (i >= 0) { const f = d.fx[i], k = 1 + f.p1 * 25, k2 = Math.min(26, k * x); f.p1 = +((k2 - 1) / 25).toFixed(3); f.p7 = +Math.max(0, (f.p7 ?? 0.5) - g(Math.pow(k2 / k, 0.6))).toFixed(3); return d; }
  let at = d.fx.length; while (at > 0 && (!d.fx[at - 1].typ || ['dly', 'verb', 'plate'].includes(XTYPES[d.fx[at - 1].typ]))) at--;
  const free = d.fx.findIndex((f, j) => j >= at && !f.typ); if (free < 0) return null;
  const [s] = d.fx.splice(free, 1); d.fx.splice(at, 0, s);
  /* a modulator names an effect by its slot: whatever moved along one is still aimed at */
  d.mod.forEach(m => (m.routes || []).forEach(r => { if (r.addr && r.addr.rack === 'fx' && r.addr.slot >= at && r.addr.slot < free) r.addr.slot++; }));
  const k = Math.min(26, Math.max(1, x * 0.6 / (pk / 0.85)));
  Object.assign(d.fx[at], { typ: T('sat'), p1: +((k - 1) / 25).toFixed(3), p2: 0.95, p3: 0, p5: 0.5, p7: +Math.max(0, 0.5 - g(Math.pow(k, 0.8))).toFixed(3), mix: 1, rv: 0 }); return d; };
/* THE SAME, AT THE END. Where the drive is already near full, pushing it does nothing (snares: under 1dB) and the tone controls behind it build the peak
   up again. So the one drive moves behind them, still before any delay or room: it clips the finished drum, and is no later than it was. */
LAB.clipLate = (data, x) => {
  const d = JSON.parse(JSON.stringify(data)), T = n => XTYPES.indexOf(n), g = v => Math.log(v) / Math.log(4) / 2;
  const i = d.fx.findIndex(f => f.typ === T('sat') && !f.off && f.p3 !== 5); if (i < 0) return null;
  let at = d.fx.length - 1; while (at > i && (!d.fx[at].typ || ['dly', 'verb', 'plate'].includes(XTYPES[d.fx[at].typ]))) at--;
  const [f] = d.fx.splice(i, 1); d.fx.splice(at, 0, f);
  d.mod.forEach(m => (m.routes || []).forEach(r => { if (r.addr && r.addr.rack === 'fx') { const s = r.addr.slot; if (s === i) r.addr.slot = at; else if (s > i && s <= at) r.addr.slot--; } }));
  const k = 1 + f.p1 * 25, k2 = Math.min(26, Math.max(1, k * x)); f.p1 = +((k2 - 1) / 25).toFixed(3); f.p7 = +Math.min(1, Math.max(0, (f.p7 ?? 0.5) - g(Math.pow(k2 / k, 0.6)))).toFixed(3); return d; };
