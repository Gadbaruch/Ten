/* Plays a song from lab/songs*.js in the real engine: every part on its own channel, recorded apart, and the whole of it after the master. */
LAB.xi = f => Math.log(f / 20) / Math.log(1000);
LAB.SENDS = { 2: [.2, 0], 4: [.2, 0], 6: [.5, .2], 7: [.6, .5], 8: [.6, .4], 9: [.8, 0] };
LAB.setup = (song, mix) => {
  /* the room: a wide plate that stays out of the bass; the echo: three sixteenths, dark */
  Object.assign(S.master[0], { typ: 8, rt: 1, p1: .55, p2: .5, p3: 1, p5: .12, mix: 1 }, song.room || {}); Object.assign(S.master[1], { typ: 1, rt: 1, mix: .8, p1: (.75 * 60 / song.bpm - .02) / 1.3, p2: .4, p3: 3 }, song.echo || {}); engine.rebuildMaster();
  T.bpm = song.bpm; if (engine.applyTempo) engine.applyTempo();
  for (let ch = 1; ch <= 9; ch++) { const o = song.ch[ch], e = libAll().find(x => x.name === o.p && x.factory);
    setPresetData(ch, o.p, e.cat, JSON.parse(JSON.stringify(e.data))); const p = S.presets[ch], M = (mix || {})[ch] || {};
    p.tr = 0; p.trs = 0; p.mix.pan = o.pan || 0; p.mix.lvl = Math.min(4, p.mix.lvl * .8 * (M.g || 1));
    p.fx.forEach(f => { if (XTYPES[f.typ] === 'duck') f.typ = 0; }); p.ply.forEach(x => { x.off = true; });      // the voicing is written out
    const add = u => { const i = p.fx.findIndex((f, j) => !f.typ && !p.fx.slice(j).some(g => g.typ)); if (i >= 0) Object.assign(p.fx[i], { p1: .3, p2: .3, p3: .5, p4: .5, p5: 0, p6: .5, p7: .5, p8: .45, mix: 1, rv: 0 }, u); return i; };
    if (o.hp) add({ typ: 23, p3: 1, p1: LAB.xi(o.hp), p2: .02 });
    for (const q of [...(o.eq || []), ...(M.eq || [])]) add({ typ: 23, p3: q[3] || 4, p1: LAB.xi(q[0]), p2: q[2] == null ? .05 : q[2], p4: .5 + q[1] / 36 });
    if (o.duck) add({ typ: 16, p1: 1, p2: o.duck, p3: o.rel || .16 });
    o.cut = p.flt.map((f, i) => ({ i, f0: f.frq, t: f.typ })).filter(f => f.t === 1 && !p.flt[f.i].off && f.f0 > 160);
    if (!o.cut.length) { const i = add({ typ: 23, p3: 0, p1: .999, p2: .02 }); o.cutfx = i; }
    /* one room and one echo for everybody: send = [room, echo], taken before the fader so it is scaled by it */
    const sd = o.send || (LAB.SENDS[ch] || [0, 0]); sd.forEach((a, i) => a && add({ typ: 14, p1: i + 1, p2: Math.min(1, a * p.mix.lvl) }));
    engine.rebuildRack(ch); engine.refresh(ch); }
};
LAB.auto = (song, au, bar) => { for (const a of au) { let v = a.pts[0][1]; if (bar < a.pts[0][0]) continue;
    for (let i = 0; i < a.pts.length; i++) { const [b, x] = a.pts[i], n = a.pts[i + 1]; if (bar >= b) v = n && bar < n[0] ? x * Math.pow(n[1] / x, (bar - b) / (n[0] - b)) : x; }
    if (a.last && Math.abs(v / a.last - 1) < .004) continue; a.last = v; const o = song.ch[a.ch], p = S.presets[a.ch];
    if (o.cut.length) for (const c of o.cut) { p.flt[c.i].frq = clamp(c.f0 * v, 60, 18000); engine.cutLive(a.ch, c.i); }
    else if (o.cutfx >= 0) { p.fx[o.cutfx].p1 = LAB.xi(clamp(v >= 1 ? 18000 : 5200 * v, 200, 18000)); engine.fxLive(a.ch, o.cutfx, 'p1'); } } };
LAB.song = async (id, mix, tag, stems) => {
  const st = LAB.st = { n: 1, done: 0, late: 0, err: [] };
  try {
    const song = LAB.songs.find(s => s.id === id), { ev, au } = LAB.score(song), spb1 = 60 / song.bpm; if (AC.state !== 'running') await AC.resume();
    window.sweepOrphanVoices = () => {}; await LAB.rec(); S.mLvl = (mix || {}).master || .8; engine.setMaster(); LAB.setup(song, mix); await LAB.sleep(2500);        // samples on their way
    const end = song.bars * 4 * spb1 + 1.8, taps = [], tap = (from, name) => { const node = new AudioWorkletNode(AC, 'lab-rec', { numberOfOutputs: 1 }), got = []; node.port.onmessage = e => e.data && got.push(e.data);
      const z = AC.createGain(); z.gain.value = 0; from.connect(node); node.connect(z); z.connect(AC.destination); taps.push({ name, node, got }); };
    tap(engine.comp, 'mix'); if (stems) for (let ch = 1; ch <= 9; ch++) tap(engine.buses[ch].pan, 's' + ch);
    const t0 = AC.currentTime + .5, jobs = []; let red = 0;
    for (const e of ev) { const at = t0 + e.t * spb1, off = at + e.l * spb1; let vo = null;
      jobs.push([at - .16, () => { vo = engine.noteOn(at, e.ch, e.m, e.v); (engine.lastOn = engine.lastOn || {})[e.ch] = { t: at, vel: e.v, midi: e.m }; }]); jobs.push([Math.max(at - .14, off - .12), () => { if (vo && vo.release) vo.release(off); }]); }
    jobs.sort((a, b) => a[0] - b[0]); let k = 0, seen = 0;
    LAB.auto(song, au, 0);
    while (AC.currentTime < t0 + end) { const n = AC.currentTime; while (k < jobs.length && jobs[k][0] <= n) { if (n - jobs[k][0] > .13) st.late++; jobs[k++][1](); }
      const bar = (n - t0) / spb1 / 4; if (n - seen > .04) { seen = n; LAB.auto(song, au, Math.max(0, bar)); red = Math.min(red, engine.comp.reduction || 0); st.done = Math.floor(bar * 4) / 1e3; } await LAB.sleep(8); }
    st.red = red; await LAB.sleep(200);
    for (const q of taps) { q.node.port.postMessage(0); const mono = q.name !== 'mix', n = Math.round(end * AC.sampleRate), f0 = Math.round(t0 * AC.sampleRate), out = new Float32Array(mono ? n : n * 2);
      for (const g of q.got) g.b.forEach((o, i) => { const at = g.f - (g.b.length - i) * 128 - f0; for (let j = 0; j < 128; j++) { const x = at + j; if (x >= 0 && x < n) { if (mono) out[x] = (o[j] + o[128 + j]) / 2; else { out[x * 2] = o[j]; out[x * 2 + 1] = o[128 + j]; } } } });
      await fetch('/lab/save/song-' + id + '-' + tag + '-' + q.name + '.f32', { method: 'POST', body: out.buffer }); }
  } catch (e) { st.err.push(String(e && e.stack || e).slice(0, 300)); }
  st.done = 1; st.fin = true;
};
