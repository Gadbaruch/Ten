"use strict";
/* =====================================================================
   TEN · Studio — the pictures. Pure drawing: each function takes the 2D
   context, a box {x,y,w,h}, the slot's own values and a hue, and draws what
   the slot DOES — a waveform, a filter's response, an envelope's shape, an
   LFO's cycle, a compressor's transfer curve. Nothing here reads or writes
   engine state except the live nodes it is handed (an analyser, a
   compressor's reduction), which it only reads.
   ===================================================================== */
(function(){
const D = window.STUDIO.draw = {};
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---- one cycle of a wave, -1..1, by name ---- */
const HARM = { org: [1, 0.5, 0.33, 0, 0.25, 0, 0, 0.2], bel: [1, 0, 0.6, 0, 0, 0.45, 0, 0, 0.3], vox: [1, 0.7, 0.5, 0.35, 0.2, 0.12], mtl: [1, 0, 0.8, 0, 0.6, 0, 0.7, 0, 0.5] };
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
D.waveAt = (name, t, skew) => {
  t = ((t % 1) + 1) % 1;
  switch (name) {
    case 'sin': case 'sine': return Math.sin(TAU * t);
    case 'tri': case 'triangle': return t < 0.25 ? t * 4 : t < 0.75 ? 2 - t * 4 : t * 4 - 4;
    case 'saw': case 'sawtooth': return 1 - 2 * t;
    case 'sqr': case 'square': return t < 0.5 ? 1 : -1;
    case 's&h': return [0.6, -0.3, 0.9, -0.8, 0.2, -0.5, 0.7, -0.1][Math.floor(t * 8)];
    case 'drft': return Math.sin(TAU * t) * 0.6 + Math.sin(TAU * t * 2.7 + 1) * 0.3;
    default: {
      const h = HARM[name];
      if (h) { let v = 0, n = 0; h.forEach((a, k) => { v += a * Math.sin(TAU * (k + 1) * t); n += a; }); return v / n * 1.4; }
      return null;                                   // noise and samples: the caller draws texture
    }
  }
};
D.wave = (g, B, name, amp, hue, cycles = 1.5) => {
  const mid = B.y + B.h / 2, a = B.h / 2 * 0.9 * clamp(amp ?? 1, 0.06, 1);
  g.strokeStyle = hue; g.lineWidth = 1.5; g.beginPath();
  if (D.waveAt(name, 0) == null) {               // nse, pink, smp…: a band of grain
    seed = 11; for (let i = 0; i <= B.w; i += 2) { const y = mid + rnd() * a; i ? g.lineTo(B.x + i, y) : g.moveTo(B.x + i, y); }
  } else for (let i = 0; i <= 64; i++) {
    const x = B.x + i / 64 * B.w, y = mid - D.waveAt(name, i / 64 * cycles) * a;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
};

/* ---- a filter's response, from a real BiquadFilterNode, so the curve is
   the browser's own maths and cannot drift from what you hear ---- */
let bq = null, fq = null, mag = null, ph = null;
const NF = 96, F0 = 20, F1 = 20000;
const fx = (B, f) => B.x + Math.log(f / F0) / Math.log(F1 / F0) * B.w;
D.freqX = fx;
D.xFreq = (B, x) => F0 * Math.pow(F1 / F0, clamp((x - B.x) / B.w, 0, 1));
D.response = (type, f, q, gain, two) => {
  if (typeof AC === 'undefined') return null;
  if (!bq) { bq = AC.createBiquadFilter(); fq = new Float32Array(NF); mag = new Float32Array(NF); ph = new Float32Array(NF); for (let i = 0; i < NF; i++) fq[i] = F0 * Math.pow(F1 / F0, i / (NF - 1)); }
  bq.type = type; bq.frequency.value = clamp(f, 10, 22000); bq.gain.value = gain || 0;
  /* the engine's own Q rule (qFor): lowpass/highpass under 1 is −12..0 dB */
  const qq = two ? Math.sqrt(Math.max(0.0001, q)) : q;
  bq.Q.value = ((type === 'lowpass' || type === 'highpass') && qq < 1) ? (qq - 1) * 12 : qq;
  bq.getFrequencyResponse(fq, mag, ph);
  const out = new Float32Array(NF);
  for (let i = 0; i < NF; i++) out[i] = 20 * Math.log10(Math.max(1e-5, two ? mag[i] * mag[i] : mag[i]));
  return out;
};
/* dB → y: +24 at the top, −36 at the bottom, 0 a third of the way down */
const dbY = (B, db) => B.y + B.h * (24 - clamp(db, -36, 24)) / 60;
D.dbY = dbY;
D.curve = (g, B, db, hue, fill) => {
  if (!db) return;
  g.beginPath();
  for (let i = 0; i < db.length; i++) { const x = B.x + i / (db.length - 1) * B.w, y = dbY(B, db[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  if (fill) { g.save(); g.lineTo(B.x + B.w, B.y + B.h); g.lineTo(B.x, B.y + B.h); g.closePath(); g.fillStyle = hue + '18'; g.fill(); g.restore(); g.beginPath();
    for (let i = 0; i < db.length; i++) { const x = B.x + i / (db.length - 1) * B.w, y = dbY(B, db[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); } }
  g.strokeStyle = hue; g.lineWidth = 2; g.stroke();
};
D.grid = (g, B) => {
  g.strokeStyle = '#141820'; g.lineWidth = 1; g.beginPath();
  for (const f of [100, 1000, 10000]) { const x = Math.round(fx(B, f)) + 0.5; g.moveTo(x, B.y); g.lineTo(x, B.y + B.h); }
  const z = Math.round(dbY(B, 0)) + 0.5; g.moveTo(B.x, z); g.lineTo(B.x + B.w, z);
  g.stroke();
  g.fillStyle = '#3A404D'; g.font = '500 9px ui-monospace,monospace';
  for (const [f, l] of [[100, '100'], [1000, '1k'], [10000, '10k']]) g.fillText(l, fx(B, f) + 3, B.y + B.h - 3);
};

/* ---- a live spectrum behind a picture, from an AnalyserNode ---- */
const specBuf = new WeakMap();
D.spectrum = (g, B, an, hue, alpha = 0.5) => {
  if (!an) return;
  let s = specBuf.get(an);
  if (!s || s.raw.length !== an.frequencyBinCount) { s = { raw: new Float32Array(an.frequencyBinCount), sm: new Float32Array(64) }; specBuf.set(an, s); }
  an.getFloatFrequencyData(s.raw);
  const ny = (AC && AC.sampleRate || 48000) / 2, n = s.raw.length;
  g.beginPath(); g.moveTo(B.x, B.y + B.h);
  for (let i = 0; i < 64; i++) {
    const f = F0 * Math.pow(F1 / F0, i / 63), b = Math.min(n - 1, Math.round(f / ny * n));
    const v = clamp((s.raw[b] + 100) / 80, 0, 1);          // −100..−20 dBFS
    s.sm[i] += (v - s.sm[i]) * (v > s.sm[i] ? 0.5 : 0.12);
    g.lineTo(B.x + i / 63 * B.w, B.y + B.h - s.sm[i] * B.h);
  }
  g.lineTo(B.x + B.w, B.y + B.h); g.closePath();
  const gr = g.createLinearGradient(0, B.y, 0, B.y + B.h); gr.addColorStop(0, hue + Math.round(alpha * 160).toString(16).padStart(2, '0')); gr.addColorStop(1, hue + '08');
  g.fillStyle = gr; g.fill();
};
/* ---- a live trace ---- */
const timeBuf = new WeakMap();
D.trace = (g, B, an, hue, gainUp = 1) => {
  if (!an) return 0;
  let t = timeBuf.get(an);
  if (!t || t.length !== an.fftSize) { t = new Float32Array(an.fftSize); timeBuf.set(an, t); }
  an.getFloatTimeDomainData(t);
  /* start on a rising zero crossing so a steady tone stands still */
  let s0 = 0; for (let i = 1; i < t.length / 2; i++) if (t[i - 1] < 0 && t[i] >= 0) { s0 = i; break; }
  const n = Math.floor(t.length / 2), mid = B.y + B.h / 2; let pk = 0;
  g.beginPath();
  for (let i = 0; i < n; i++) { const v = t[s0 + i] || 0; pk = Math.max(pk, Math.abs(v)); const x = B.x + i / (n - 1) * B.w, y = mid - clamp(v * gainUp, -1, 1) * B.h / 2; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.strokeStyle = hue; g.lineWidth = 1.5; g.stroke();
  return pk;
};

/* ---- an envelope: attack, decay to sustain, hold, release ----
   Times are drawn on a square-root scale so a 5 ms attack and a 2 s release
   are both visible. Returns the handle points, for the editor. */
D.envPts = (B, a, d, s, r) => {
  const ta = Math.sqrt(Math.max(0, a)), td = Math.sqrt(Math.max(0, d)), tr = Math.sqrt(Math.max(0, r)), th = 0.45;
  const tot = ta + td + th + tr || 1, u = B.w / tot, top = B.y + 3, bot = B.y + B.h - 2;
  const sy = bot - (bot - top) * clamp(s, 0, 1);
  const A = { x: B.x + ta * u, y: top }, Dp = { x: A.x + td * u, y: sy }, H = { x: Dp.x + th * u, y: sy }, R = { x: H.x + tr * u, y: bot };
  return { O: { x: B.x, y: bot }, A, D: Dp, H, R };
};
D.env = (g, B, a, d, s, r, crv, hue, fill) => {
  const P = D.envPts(B, a, d, s, r), k = clamp((crv || 0) / 200, -1, 1);
  /* the curve bends each segment: positive is snappier, negative is slower */
  const seg = (p0, p1) => { const cx = p0.x + (p1.x - p0.x) * (0.5 - k * 0.45), cy = p1.y + (p0.y - p1.y) * (0.5 - k * 0.45); g.quadraticCurveTo(cx, k >= 0 ? cy : p0.y + (p1.y - p0.y) * 0.5, p1.x, p1.y); };
  g.beginPath(); g.moveTo(P.O.x, P.O.y);
  g.lineTo(P.A.x, P.A.y); seg(P.A, P.D); g.lineTo(P.H.x, P.H.y); seg(P.H, P.R);
  if (fill) { g.save(); g.lineTo(P.O.x, P.O.y); g.fillStyle = hue + '16'; g.fill(); g.restore(); }
  g.strokeStyle = hue; g.lineWidth = 2; g.stroke();
  return P;
};

/* ---- an LFO: two cycles of its wave, skewed and phased ---- */
D.lfo = (g, B, wav, skew, phase, hue, t) => {
  const k = clamp((skew || 0) / 100, -0.95, 0.95), p0 = (phase || 0) / 360;
  const warp = u => { u = ((u % 1) + 1) % 1; const m = 0.5 + k * 0.5; return u < m ? u / m * 0.5 : 0.5 + (u - m) / (1 - m) * 0.5; };
  const mid = B.y + B.h / 2, a = B.h / 2 * 0.86;
  g.beginPath();
  for (let i = 0; i <= 96; i++) { const u = i / 96 * 2, v = D.waveAt(wav, warp(u + p0)) ?? 0; const x = B.x + i / 96 * B.w, y = mid - v * a; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.strokeStyle = hue; g.lineWidth = 2; g.stroke();
  if (t != null) {                                  // where it is now, if it runs free
    const u = (t % 2 + 2) % 2, v = D.waveAt(wav, warp(u + p0)) ?? 0;
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(B.x + u / 2 * B.w, mid - v * a, 3.5, 0, TAU); g.fill();
  }
};

/* ---- a compressor: in dB across, out dB up, with the knee ---- */
D.comp = (g, B, thr, ratio, knee, hue, inDb, gr) => {
  const lo = -60, X = db => B.x + (db - lo) / -lo * B.w, Y = db => B.y + B.h - (db - lo) / -lo * B.h;
  g.strokeStyle = '#1A1E27'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(lo), Y(lo)); g.lineTo(X(0), Y(0)); g.stroke();
  const out = i => { const o = i - thr, kk = knee || 0;
    if (2 * o < -kk) return i;
    if (2 * Math.abs(o) <= kk) return i + (1 / ratio - 1) * (o + kk / 2) * (o + kk / 2) / (2 * kk || 1);
    return thr + o / ratio; };
  g.beginPath();
  for (let i = 0; i <= 60; i++) { const di = lo + i; i ? g.lineTo(X(di), Y(out(di))) : g.moveTo(X(di), Y(out(di))); }
  g.strokeStyle = hue; g.lineWidth = 2; g.stroke();
  /* the threshold, and the live input riding the curve */
  g.strokeStyle = hue + '55'; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(X(thr), B.y); g.lineTo(X(thr), B.y + B.h); g.stroke(); g.setLineDash([]);
  if (inDb != null && inDb > lo) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(X(Math.min(0, inDb)), Y(out(Math.min(0, inDb))), 4, 0, TAU); g.fill(); }
  return { x: X(thr), y: Y(out(thr)) };
};

/* ---- a delay: the dry hit, then each repeat at its time, each one fdbk
   quieter; ping-pong alternates them above and below the line ---- */
D.echo = (g, B, sec, fb, pong, mix, color, hue) => {
  const win = Math.max(1.2, sec * 5.5), X = t => B.x + 6 + t / win * (B.w - 12), mid = pong ? B.y + B.h / 2 : B.y + B.h - 4, hh = pong ? B.h / 2 - 6 : B.h - 10;
  g.strokeStyle = '#1A1E27'; g.lineWidth = 1; g.beginPath(); g.moveTo(B.x, mid + 0.5); g.lineTo(B.x + B.w, mid + 0.5); g.stroke();
  g.lineCap = 'round';
  g.strokeStyle = '#8A90A0'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0), mid); g.lineTo(X(0), mid - hh); g.stroke();
  let a = clamp(mix ?? 0.5, 0.05, 1), first = null;
  for (let n = 1; n < 40; n++) {
    const t = n * sec; if (t > win) break;
    const dir = pong && n % 2 === 0 ? -1 : 1, h = hh * a;
    /* colour in the loop: dark repeats warm toward amber, bright toward white */
    g.strokeStyle = color < -0.05 ? `rgba(255,181,71,${0.35 + a * 0.65})` : color > 0.05 ? `rgba(232,234,240,${0.35 + a * 0.65})` : hue;
    g.globalAlpha = 0.35 + 0.65 * a; g.lineWidth = 3;
    g.beginPath(); g.moveTo(X(t), mid); g.lineTo(X(t), mid - dir * h); g.stroke();
    if (!first) first = { x: X(t), y: mid - dir * h };
    a *= fb; if (a < 0.02) break;
  }
  g.globalAlpha = 1; g.lineCap = 'butt';
  return first || { x: X(sec), y: mid - hh * 0.5 };
};
/* ---- a reverb: the pre-delay gap, then a dense tail that fades over its
   size; damping darkens it as it goes ---- */
D.tail = (g, B, sec, damp, pre, hue) => {
  const win = Math.max(1, sec * 1.25 + pre), X = t => B.x + 4 + t / win * (B.w - 8), bot = B.y + B.h - 4, hh = B.h - 10;
  seed = 5;
  for (let i = 0; i < 180; i++) {
    const t = pre + i / 180 * sec, e = Math.exp(-3 * (t - pre) / Math.max(0.05, sec));
    const h = hh * e * (0.5 + 0.5 * Math.abs(rnd()));
    const dark = clamp(damp * (t - pre) / Math.max(0.05, sec) * 1.6, 0, 1);
    g.strokeStyle = `hsla(${165 + dark * 30},${70 - dark * 50}%,${62 - dark * 30}%,${0.25 + e * 0.6})`;
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(t), bot); g.lineTo(X(t), bot - h); g.stroke();
  }
  g.strokeStyle = '#8A90A0'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0), bot); g.lineTo(X(0), bot - hh); g.stroke();
  return { pre: { x: X(pre), y: bot - hh * 0.5 }, end: { x: X(pre + sec), y: B.y + 4 + hh * clamp(damp, 0, 1) } };
};
/* ---- a waveshaper: input across, output up, the engine's own curve ---- */
D.shaper = (g, B, curve, hue, inPk) => {
  const cx = B.x + B.w / 2, cy = B.y + B.h / 2, r = Math.min(B.w, B.h) / 2 - 6;
  g.strokeStyle = '#1A1E27'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - r, cy + r); g.lineTo(cx + r, cy - r); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke();
  if (!curve) return { x: cx, y: cy };
  g.beginPath();
  for (let i = 0; i < curve.length; i += 8) { const x = cx - r + i / (curve.length - 1) * 2 * r, y = cy - curve[i] * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.strokeStyle = hue; g.lineWidth = 2; g.stroke();
  if (inPk != null) { const i = Math.round(clamp((Math.min(1, inPk) + 1) / 2, 0, 1) * (curve.length - 1)); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(cx - r + i / (curve.length - 1) * 2 * r, cy - curve[i] * r, 4, 0, TAU); g.fill(); }
  const k = Math.round(curve.length * 0.85);
  return { x: cx - r + k / (curve.length - 1) * 2 * r, y: cy - curve[k] * r };
};
/* ---- a modulated effect: the sweep of its LFO, depth as height; tremolo
   draws the wave it chops ---- */
D.sweep = (g, B, hz, depth, hue, t, trem) => {
  const mid = B.y + B.h / 2, a = (B.h / 2 - 6) * clamp(depth, 0.03, 1), cyc = clamp(hz, 0.05, 20) * 1.5;
  if (trem) {                                       // a tone, its loudness riding the LFO
    g.beginPath();
    for (let i = 0; i <= 240; i++) { const u = i / 240, env = 1 - clamp(depth, 0, 1) * (0.5 + 0.5 * Math.sin(TAU * u * Math.min(cyc, 6))), y = mid - Math.sin(TAU * u * 40) * (B.h / 2 - 6) * env; i ? g.lineTo(B.x + u * B.w, y) : g.moveTo(B.x + u * B.w, y); }
    g.strokeStyle = hue + '99'; g.lineWidth = 1; g.stroke();
    return { x: B.x + B.w * 0.5, y: mid - (B.h / 2 - 6) * (1 - clamp(depth, 0, 1)) };
  }
  g.beginPath();
  for (let i = 0; i <= 120; i++) { const u = i / 120, y = mid - Math.sin(TAU * u * Math.min(cyc, 8)) * a; i ? g.lineTo(B.x + u * B.w, y) : g.moveTo(B.x + u * B.w, y); }
  g.strokeStyle = hue; g.lineWidth = 2; g.stroke();
  if (t != null) { const u = ((t * clamp(hz, 0.05, 20)) % 1 + 1) % 1; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(B.x + 8, mid - Math.sin(TAU * u) * a, 4, 0, TAU); g.fill(); }
  return { x: B.x + B.w * 0.5, y: mid - a };
};
/* ---- a level history with a line across it: the gate's threshold, or the
   ducker's gain ---- */
D.history = (g, B, hist, at, hue, line, below) => {
  const n = hist.length, bw = B.w / n;
  for (let i = 0; i < n; i++) {
    const k = (at + i) % n, v = clamp(hist[k], 0, 1), h = v * (B.h - 6);
    g.fillStyle = line != null && v < line ? (below || '#3A404D') : hue;
    g.fillRect(B.x + i * bw, B.y + B.h - 3 - h, Math.max(1, bw - 1), h);
  }
  if (line != null) { const y = B.y + B.h - 3 - clamp(line, 0, 1) * (B.h - 6); g.strokeStyle = '#E8EAF0'; g.lineWidth = 1.5; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(B.x, y); g.lineTo(B.x + B.w, y); g.stroke(); g.setLineDash([]); return { x: B.x + B.w - 12, y }; }
  return null;
};
/* ---- unison: each voice a line, fanned by detune up and down, spread by
   stereo width across ---- */
D.unison = (g, B, n, cents, wide, hue) => {
  n = Math.max(1, Math.round(n || 1));
  const cx = B.x + B.w / 2, cy = B.y + B.h / 2, maxC = 50, hw = (B.w / 2 - 10) * clamp(wide, 0, 1), hh = (B.h / 2 - 8) * clamp(cents / maxC, 0, 1);
  g.strokeStyle = '#1A1E27'; g.lineWidth = 1; g.beginPath(); g.moveTo(B.x, cy); g.lineTo(B.x + B.w, cy); g.moveTo(cx, B.y); g.lineTo(cx, B.y + B.h); g.stroke();
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1) * 2 - 1, x = cx + u * hw, y = cy - u * hh;
    g.fillStyle = hue; g.globalAlpha = n === 1 ? 1 : 0.55 + 0.45 * (1 - Math.abs(u));
    g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
  /* one voice has nothing to spread: say how to get more rather than leave a
     handle that seems to do nothing */
  g.fillStyle = '#8A90A0'; g.font = '500 10px ui-monospace,monospace';
  g.fillText(n === 1 ? '1 voice · wheel adds more' : n + ' voices', B.x + 8, B.y + 14);
  return { x: cx + hw, y: cy - hh };
};
})();
