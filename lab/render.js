/* Plays patches in the REAL engine and hands the sound to lab/server.py. Run in a
   TEN tab on the lab's port. Several channels at once; the recorder is a worklet,
   so a busy page cannot drop a block of it. */
LAB.sleep = ms => new Promise(r => setTimeout(r, ms));
/* the three lines every sound is judged on, 2 bars at 120. [beat, length, midi, velocity] */
LAB.lines = {
  walk: [[0,.45,45,.95],[.75,.2,45,.55],[1.5,.4,48,.8],[2,.45,45,.9],[2.75,.2,57,.6],[3.25,.2,55,.7],[3.5,.45,52,.85],
         [4,.45,41,.95],[4.75,.2,41,.55],[5.5,.4,45,.8],[6,.9,43,.95],[7,.2,55,.6],[7.5,.4,47,.85]],
  long: [[0,1.75,45,.9],[2,1.05,41,.8],[3,.95,43,.95],[4,2.6,45,.7],[6.5,.55,48,.8],[7,.95,40,1]],
  bounce: [[0,.2,45,1],[.5,.2,57,.6],[.75,.2,45,.7],[1,.2,57,.5],[1.5,.35,45,.95],[2,.2,45,.8],[2.5,.2,57,.65],[3,.2,43,.9],[3.25,.2,43,.5],[3.5,.35,55,.75],
           [4,.2,41,1],[4.5,.2,53,.6],[4.75,.2,41,.7],[5,.2,53,.5],[5.5,.35,41,.95],[6,.2,43,.8],[6.5,.2,55,.65],[7,.35,43,1],[7.5,.35,47,.8]],
  /* soft and hard, low, home and high: this is what the faults are read off */
  test: [[0,1,48,.35],[1.6,1,48,1],[3.2,1,36,.9],[4.8,1,60,.9]] };
LAB.TAIL = 0.6;
LAB.rec = async () => {
  if (LAB.recOK) return; LAB.recOK = true;
  const src = 'registerProcessor("lab-rec",class extends AudioWorkletProcessor{constructor(){super();this.on=1;this.b=[];this.port.onmessage=()=>{this.on=0;}}' +
    'process(i){if(!this.on){this.port.postMessage(null);return false;}const c=i[0]||[];const l=c[0]||new Float32Array(128),r=c[1]||l;' +
    'const o=new Float32Array(256);o.set(l,0);o.set(r,128);this.b.push(o);if(this.b.length>=64){this.port.postMessage({f:currentFrame+128,b:this.b});this.b=[];}return true;}});';
  await AC.audioWorklet.addModule(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
};
LAB.play = async (ch, data, line) => {
  setPresetData(ch, 'LAB', data.cat || 'bass', JSON.parse(JSON.stringify(data)));
  const p = S.presets[ch]; p.tr = 0; p.trs = data.xtrs || 0; p.mix.lvl = LAB.own ? data.mix.lvl : 0.6; p.mix.pan = 0;
  p.fx.forEach(f => { if (XTYPES[f.typ] === 'duck') f.typ = 0; });          // the kick is not here to duck to
  engine.rebuildRack(ch); engine.refresh(ch); await LAB.sleep(120);
  const ev = LAB.lines[line], spb1 = 0.5, end = /test$/.test(line) ? 6.4 : LAB.lines[line].beats || 8;   // pads get four bars
  const node = new AudioWorkletNode(AC, 'lab-rec', { numberOfOutputs: 1 }), got = [];
  node.port.onmessage = e => { if (e.data) got.push(e.data); };
  const sink = AC.createGain(); sink.gain.value = 0;
  engine.buses[ch].pan.connect(node); node.connect(sink); sink.connect(AC.destination);
  const t0 = AC.currentTime + 0.35, jobs = [], tr = p.trs || 0;
  const chord = p.ply.some(x => x.typ === 1 && !x.off);                   // noteOn goes round the play rack: one key was one note
  for (const [b, l, m, v] of ev) { const at = t0 + b * spb1, off = at + l * spb1; let vo = null;
    jobs.push([at - 0.16, () => { vo = chord ? engine.trigger(at, ch, m, v) : engine.noteOn(at, ch, m + tr, v);
      /* trigger() notes when a note began, noteOn does not: without it an envelope aimed at another modulator never moves */
      if (!chord) (engine.lastOn = engine.lastOn || {})[ch] = { t: at, vel: v, midi: m + tr }; }]);
    jobs.push([Math.max(at - 0.14, off - 0.12), () => { if (vo && vo.release) vo.release(off); }]); }
  jobs.sort((a, b) => a[0] - b[0]);
  let late = 0;
  for (const [t, f] of jobs) { while (AC.currentTime < t) await LAB.sleep(8); if (AC.currentTime - t > 0.13) late++; f(); }
  const t1 = t0 + end * spb1 + LAB.TAIL; while (AC.currentTime < t1 + 0.25) await LAB.sleep(30);
  node.port.postMessage(0); try { engine.buses[ch].pan.disconnect(node); node.disconnect(); sink.disconnect(); } catch (_) {}
  for (const v of [...engine.act[ch]]) try { v.kill(AC.currentTime); } catch (_) {}
  const sr = AC.sampleRate, n = Math.round((t1 - t0) * sr), out = new Float32Array(n * 2), f0 = Math.round(t0 * sr);
  for (const g of got) g.b.forEach((o, k) => { const at = g.f - (g.b.length - k) * 128 - f0;
    for (let i = 0; i < 128; i++) { const j = at + i; if (j >= 0 && j < n) { out[j * 2] = o[i]; out[j * 2 + 1] = o[128 + i]; } } });
  return { out, late };
};
/* jobs: [{id, data, line, as}]. as: the name to save the line under */
LAB.run = async (jobs, wide = 6) => {
  if (AC.state !== 'running') await AC.resume();
  /* TEN lets go of any live note over 4s old that no key and no pattern owns. The lab's notes are
     owned by neither: every note over 4s in pads round 1 was cut there (all of plong, and the parts of vowels, armonica, stringbow). */
  window.sweepOrphanVoices = () => {};
  await LAB.rec(); const st = LAB.st = { n: jobs.length, done: 0, late: 0, err: [], sr: AC.sampleRate };
  const q = jobs.slice();
  await Promise.all(Array.from({ length: wide }, async (_, k) => { await LAB.sleep(k * 180);
    while (q.length) { const j = q.shift();
      /* a run that was cut off carries on where it stopped */
      if (j.keep && (await fetch('/lab/out/' + j.id + '-' + (j.as || j.line) + '.f32', { method: 'HEAD' })).ok) { st.done++; continue; }
      try { let r = await LAB.play(k + 1, j.data, j.line);
        /* a note called late is a different performance: play it again, never keep it */
        for (let t = 0; t < 3 && r.late; t++) { st.again = (st.again || 0) + 1; r = await LAB.play(k + 1, j.data, j.line); }
        if (r.late) { st.late += r.late; st.err.push(j.id + ' still late'); }
        await fetch('/lab/save/' + j.id + '-' + (j.as || j.line) + '.f32', { method: 'POST', body: r.out.buffer });
      } catch (e) { st.err.push(j.id + ': ' + String(e && e.stack || e).slice(0, 90)); }
      st.done++; } }));
  st.fin = true; await LAB.save('done', st);
};
LAB.save = (name, o) => fetch('/lab/save/' + name + '.json', { method: 'POST', body: JSON.stringify(o) });
