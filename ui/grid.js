"use strict";
/* =====================================================================
   TEN · Studio — step 2: the channel grid.
   Ten columns in the order of the digit row (1…9, then the master on 0), each
   one a lane at ITS OWN length: a 12-step perc and a 32-step lead end level,
   because each divides the same height by its own step count.

   The DOM holds what is read (the digit, the name, the preset); the canvas
   holds what moves (steps, playhead, level, volume). Clicking a column asks
   the keyboard handler to press that digit — the mouse never gets its own
   way of selecting.
   ===================================================================== */
(function(){
const ST = window.STUDIO, put = ST.put;
const ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const HUE = { 0: '#E8EAF0', 1: '#FF7A6B', 2: '#FFB547', 3: '#C7F25A', 4: '#5CF0B5', 5: '#4FD8F0', 6: '#6C9BFF', 7: '#A88BFF', 8: '#F27BD8', 9: '#E8D5A8' };
ST.HUE = HUE;

const host = document.getElementById('st-grid');
host.innerHTML = ORDER.map(i => `
  <div class="sg-gc" id="gc${i}" data-ch="${i}" style="--hue:${HUE[i]}">
    <div class="sg-gh"><span class="sg-gk">${i}</span><div class="sg-gn"><b id="gn${i}"></b><span id="gs${i}"></span></div></div>
    <div class="sg-gl" id="gl${i}"></div>
    <div class="sg-gf" id="gf${i}"></div>
  </div>`).join('');

/* the mouse picks a channel by pressing its digit, through the real handler */
host.addEventListener('click', e => {
  const c = e.target.closest('.sg-gc'); if (!c) return;
  const code = 'Digit' + c.dataset.ch;
  document.dispatchEvent(new KeyboardEvent('keydown', { code, key: c.dataset.ch, bubbles: true }));
  document.dispatchEvent(new KeyboardEvent('keyup', { code, key: c.dataset.ch, bubbles: true }));
});

const pat = () => S.patterns && S.patterns[S.editPat];
const lane = i => { const p = pat(); return p && p.lanes[i]; };
const soloing = () => CHANS().some(i => lane(i) && lane(i).solo);
const audible = i => { const l = lane(i); return !!l && !l.mute && (!soloing() || l.solo || i === 0); };

/* ---- text: names, presets, who is selected, who is silent, who records ---- */
ST.texts.push(() => {
  const p = pat(), rec = !!(p && p.state === 'rec');
  for (const i of ORDER) {
    const pr = i === 0 ? null : S.presets[i];
    /* the preset's own name in bold (the category alone said "Kik" over
       "Kick"), and under it the clip it is playing — engineOf() calls a kick
       a synth, which is true and tells you nothing */
    put(document.getElementById('gn' + i), i === 0 ? 'Master' : (pr && pr.name) || 'Ch ' + i);
    const l = lane(i);
    const sub = i === 0 ? 'scene ' + CLIPKEYS[S.sceneAt | 0]
      : (rec && i === S.curPreset && !S.mSel ? '● REC ' + CLIPKEYS[S.clipAt[i] | 0]
        : 'clip ' + CLIPKEYS[S.clipAt[i] | 0]);
    put(document.getElementById('gs' + i), sub);
    const sel = i === 0 ? !!S.mSel : (i === S.curPreset && !S.mSel);
    const cls = 'sg-gc' + (sel ? ' sg-sel' : '') + (sel && rec ? ' sg-rec' : '') + (!audible(i) && i ? ' sg-dim' : '')
      + (l && l.solo ? ' sg-solo' : '') + (CHSEL.has(i) ? ' sg-pick' : '');
    put(document.getElementById('gc' + i), cls, 'class');
  }
});

/* ---- measure: where each lane and foot sits ---- */
let R = {};
ST.measures.push(r => {
  R = {};
  for (const i of ORDER) R[i] = { lane: r(document.getElementById('gl' + i)), foot: r(document.getElementById('gf' + i)) };
});

/* ---- levels: our own peak follower, decaying by TIME, not by frame —
   chLevel() decays per call, which at 120 fps is four times faster than the
   old 30 fps face it was tuned for ---- */
const buf = new Float32Array(256), PK = {};
let lastLv = 0;
function levels(now) {
  const dt = lastLv ? Math.min(0.1, (now - lastLv) / 1000) : 0; lastLv = now;
  const k = Math.exp(-dt / 0.18);
  for (const i of ORDER) {
    const an = i === 0 ? engine.mAn : engine.buses[i] && engine.buses[i].an;
    let mx = 0;
    if (an && (i === 0 || audible(i))) {
      an.getFloatTimeDomainData(buf);
      for (let n = 0; n < buf.length; n++) { const a = buf[n] < 0 ? -buf[n] : buf[n]; if (a > mx) mx = a; }
    }
    PK[i] = Math.max(mx, (PK[i] || 0) * k);
  }
}

function rr(g, x, y, w, h, r) {
  r = Math.min(r, h / 2, w / 2);
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/* ---- draw: every frame ---- */
ST.draws.push((g, pos) => {
  levels(performance.now());
  const p = pat(); if (!p) return;
  const rec = p.state === 'rec';
  for (const i of ORDER) {
    const box = R[i]; if (!box) continue;
    const l = lane(i), hue = HUE[i], A = box.lane;
    g.globalAlpha = (!audible(i) && i) ? 0.35 : 1;
    if (i === 0) {
      /* the master has no steps of its own: its column is the whole mix, as level */
      const lv = Math.pow(Math.min(1, PK[0] || 0), 0.5), bw = (A.w - 6) / 2;
      g.fillStyle = '#10131A'; rr(g, A.x, A.y, A.w, A.h, 5); g.fill();
      for (let k = 0; k < 2; k++) {
        const v = lv * (k ? 0.94 : 1), x = A.x + 2 + k * (bw + 2), h = (A.h - 4) * v;
        if (h < 1) continue;
        const gr = g.createLinearGradient(0, A.y + A.h, 0, A.y);
        gr.addColorStop(0, '#8CF0D255'); gr.addColorStop(0.8, '#8CF0D2'); gr.addColorStop(1, '#FF5A50');
        g.fillStyle = gr; rr(g, x, A.y + A.h - 2 - h, bw, h, 3); g.fill();
      }
    } else if (l && A.h > 4) {
      const len = l.len, grid = l.grid || 0.25;
      const n = Math.max(1, Math.round(len / grid));
      const ph = T.playing && len > 0 ? (((pos % len) + len) % len) : -1;
      const cur = ph >= 0 ? Math.floor(ph / grid) : -1;
      const gap = n > 24 ? 1 : 2, ch = (A.h - gap * (n - 1)) / n;
      if (ch >= 2) {
        /* the steps: what is on, how hard, and where the playhead is */
        const vel = new Float32Array(n);
        for (const e of l.events) {
          if (!(e.t >= 0) || e.t >= len) continue;
          const s = Math.floor(e.t / grid + 1e-6); if (s < n) vel[s] = Math.max(vel[s], e.vel ?? 0.9);
        }
        for (let s = 0; s < n; s++) {
          const y = A.y + s * (ch + gap), here = s === cur, v = vel[s];
          if (v > 0) {
            if (here) { g.shadowColor = hue; g.shadowBlur = 16; g.fillStyle = '#FFFFFF'; }
            else { g.fillStyle = hue; g.globalAlpha *= 0.4 + 0.6 * v; }
          } else g.fillStyle = here ? (rec && i === S.curPreset ? '#5A2024' : '#262B36') : (s % 4 === 0 ? '#151922' : '#10131A');
          rr(g, A.x, y, A.w, ch, 3); g.fill();
          g.shadowBlur = 0; g.globalAlpha = (!audible(i) && i) ? 0.35 : 1;
        }
      } else {
        /* too many steps for cells: a strip in time, notes as ticks */
        g.fillStyle = '#10131A'; rr(g, A.x, A.y, A.w, A.h, 4); g.fill();
        g.fillStyle = hue;
        for (const e of l.events) { if (e.t >= 0 && e.t < len) g.fillRect(A.x + 2, A.y + (e.t / len) * A.h, A.w - 4, 2); }
        if (ph >= 0) { g.fillStyle = '#FFFFFF'; g.fillRect(A.x, A.y + (ph / len) * A.h, A.w, 1.5); }
      }
    }
    /* the foot: stereo-less level (one peak, drawn as two bars for weight) and the volume line */
    const F = box.foot; g.globalAlpha = 1;
    if (F && F.h > 6) {
      const lv = Math.pow(Math.min(1, PK[i] || 0), 0.5), mh = F.h - 8;
      const bw = (F.w - 3) / 2;
      g.fillStyle = '#12151B'; g.fillRect(F.x, F.y, F.w, mh);
      if (lv > 0.003) {
        const gr = g.createLinearGradient(0, F.y + mh, 0, F.y); gr.addColorStop(0, hue + '55'); gr.addColorStop(1, hue);
        g.fillStyle = gr;
        g.fillRect(F.x, F.y + mh * (1 - lv), bw, mh * lv);
        g.fillRect(F.x + bw + 3, F.y + mh * (1 - lv * 0.94), bw, mh * lv * 0.94);
      }
      const mx = i === 0 ? { lvl: S.mLvl ?? 0.8, pan: 0 } : ((S.presets[i] && S.presets[i].mix) || { lvl: 0.8, pan: 0 });
      g.fillStyle = '#1A1E27'; g.fillRect(F.x, F.y + F.h - 3, F.w, 3);
      g.fillStyle = hue; g.fillRect(F.x, F.y + F.h - 3, F.w * Math.min(1, mx.lvl ?? 0.8), 3);
      const px = F.x + F.w * (0.5 + 0.5 * Math.max(-1, Math.min(1, mx.pan || 0)));
      g.fillStyle = '#E8EAF0'; g.fillRect(px - 1, F.y + F.h - 6, 2, 9);
    }
  }
  g.globalAlpha = 1;
});

ST.moved();
})();
