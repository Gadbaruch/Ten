/* Run a job file inside TEN and close up after: node lab/go.js <job.js> [seconds]
   One browser, one page, gone when the job is. The browse CLI is not used here: on a
   busy machine it takes its server for dead and starts another beside it. */
const path = require('path'), fs = require('fs'), os = require('os');
const { chromium } = require(path.join(os.homedir(), '.claude/skills/gstack/node_modules/playwright'));
(async () => {
  const lim = (+process.argv[3] || 75) * 1000, t0 = Date.now();
  const b = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  let code = 0;
  try {
    const p = await b.newPage();
    /* 48k whatever the Mac is playing through: a headset with its mic on drops the output to 16k, and the takes with it */
    await p.addInitScript(() => { const K = window.AudioContext; window.AudioContext = class extends K { constructor(o) { super({ ...o, sampleRate: 48000 }); } }; });
    p.on('pageerror', e => console.log('page error:', String(e).slice(0, 200)));
    await p.goto('http://localhost:3036/' + (process.env.TENPAGE || ''), { waitUntil: 'load' });
    await p.waitForFunction(() => { try { return typeof fxwReady !== 'undefined' && !!fxwReady && libAll().length > 100; } catch (_) { return false; } }, null, { timeout: 20000 });
    for (const f of ['bass.js', 'bass2.js', 'bass3.js', 'bass4.js', 'bass5.js', 'render.js', 'keys1.js', 'keys2.js', 'keys3.js', 'keys4.js', 'keys5.js', 'pads1.js', 'pads2.js', 'pads3.js', 'chords1.js', 'chords2.js', 'chords3.js', 'chords4.js', 'chords5.js', 'leads1.js', 'leads2.js', 'plucks1.js', 'plucks2.js', 'drums1.js', 'drums2.js', 'drums3.js', 'drums4.js', 'drums5.js', 'drums6.js', 'drums7.js', 'drums8.js', 'clip.js', 'songs1.js', 'songplay.js']) await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, f), 'utf8') });
    const up = Date.now() - t0;
    await p.evaluate('(async()=>{engine.comp.disconnect(AC.destination);' + fs.readFileSync(process.argv[2], 'utf8') + '\n})()');
    let st = null, seen = -1, at = Date.now();
    for (;;) { st = await p.evaluate(() => window.LAB.st || null);
      if (!st && Date.now() - at < 8000) { await new Promise(r => setTimeout(r, 100)); continue; }   // still loading the recorder
      if (!st || st.fin) break;
      if (st.done !== seen) { seen = st.done; at = Date.now(); }
      if (Date.now() - at > 50000 || Date.now() - t0 > lim) { console.log('STOPPED EARLY'); code = 2; break; }
      await new Promise(r => setTimeout(r, 400)); }
    console.log(JSON.stringify(st), 'start', up + 'ms', 'total', Date.now() - t0 + 'ms');
    if (!st || st.err.length) code = 1;
  } catch (e) { console.log(String(e).slice(0, 400)); code = 1; }
  await b.close(); process.exit(code);
})();
