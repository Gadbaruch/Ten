"use strict";
/* =====================================================================
   TEN · Studio — step 6: the side panels.
     strip  SOUND    engine, kind and presets of the focused channel, together at
                     the strip's left end: the strip is what is inside it
     right  CHANNEL  this channel, live (drawn by ui/strip.js)
            CLIPS    a launcher: channels down, letters across
            SCENES   desk-wide snapshots
            SCOPE    the master, as a spectrum and a trace
   The mouse presses the engine's own buttons, the same functions the keys
   reach: jumpPreset, saveToLib, a settings row's own a(d), goClip / recClip,
   goScene / recClip. Each takes its own undo point where the key's path does.
   ===================================================================== */
(function(){
const ST = window.STUDIO, put = ST.put, HUE = ST.HUE;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slots = {}; document.querySelectorAll('.st-slot[data-p]').forEach(e => { slots[e.dataset.p] = e; });
const panel = (n, id, title, extra) => {
  const s = slots[n]; s.className = 'st-panel'; s.removeAttribute('style'); s.id = id; s.textContent = '';
  s.innerHTML = `<div class="sp-h"><b id="${id}-t">${title}</b><span class="sp-sub" id="${id}-sub"></span>${extra || ''}</div><div class="sp-b" id="${id}-b"></div>`;
  return $(id + '-b');
};
/* the sound: engine, kind, presets. Folded they are three columns side by side;
   open, they stand down the strip's left (ui/strip.js owns the frame) */
const pB = $('sp-pre-b'), eB = $('sb-e'), kB = $('sb-k');
/* the channel scope is drawn by ui/strip.js into #sp-chs-b. The channel's own
   PRST rack is the first tile of the strip's chain. */
panel(2, 'sp-chs', 'Channel');
const cB = panel(3, 'sp-clip', 'Clips');
cB.insertAdjacentHTML('afterend', '<p id="sp-clip-say"></p>');
const nB = panel(4, 'sp-scn', 'Scenes');
const vB = panel(5, 'sp-viz', 'Master');
const ch = () => S.curPreset;
const L = k => CLIPKEYS[k].toUpperCase();

/* ---------------- PRESETS ---------------- */
let preSig = '';
/* an audio channel's are the takes on the shelf: what jumpPreset picks from */
const aud = () => !S.mSel && isAudioCh(ch());
const pool = () => { const p = S.presets[ch()]; return model() ? procPresets(p.pmodel || PROCNAMES[0]).map(x => ({ name: x.n })) : aud() ? poolView('loop', LOOPCAT).map(i => POOL[i]).filter(Boolean) : p ? libAll().filter(en => en && en.cat === (p.cat || 'misc')) : []; };
const model = () => !S.mSel && isCodeCh(ch());
const take = (f, v) => ST.sound.pick(f, v);
pB.addEventListener('click', e => {
  const r = e.target.closest('.sp-pr'); if (!r || S.mSel) return;
  if (model()) take('preset', +r.dataset.n);
  else { jumpPreset(ch(), +r.dataset.n); ST.sound.hear(); }     // its own undo point, as the key's
});
eB.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) take('engine', b.dataset.v); });
kB.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return;
  if (kindOf() === 'pad') ST.sound.pad(+b.dataset.v); else take(kindOf(), b.dataset.v); });
/* what the left column is a list of, by engine */
const kindOf = () => { const p = S.presets[ch()]; return isKit(p) ? 'pad' : isCodeCh(ch()) ? 'model' : 'type'; };
$('sp-save').addEventListener('click', () => { if (!S.mSel) saveToLib(ch()); });
const atOf = (p, list) => model() ? clamp(p.psel | 0, 0, list.length - 1) : list.findIndex(en => en.name === (aud() ? engine.audName[ch()] : p.name));
/* ‹ › by the channel's name: the list is folded away while you play */
const stepPre = d => {
  const p = S.presets[ch()], list = pool(); if (S.mSel || !p || !list.length) return;
  const at = atOf(p, list), n = at < 0 ? 0 : (at + d + list.length) % list.length;
  if (model()) { const desk = S.layer < 2; take('preset', n); if (desk) surface(); }
  else { jumpPreset(ch(), n); ST.sound.hear(); }
};
$('ss-pv').addEventListener('click', () => stepPre(-1));
$('ss-nx').addEventListener('click', () => stepPre(1));
/* scroll a list, and only that list */
const show = (el, box) => { const a = el.offsetTop - box.offsetTop, h = el.offsetHeight; if (a < box.scrollTop) box.scrollTop = a; else if (a + h > box.scrollTop + box.clientHeight - 26) box.scrollTop = a + h + 26 - box.clientHeight; };
let sbSig = '', sbFold = '';
ST.texts.push(() => {
  const p = S.presets[ch()], list = S.mSel || !p ? [] : pool();
  const sig = (S.mSel ? 'm' : ch() + ':' + (p && p.cat) + (model() ? p.pmodel : '')) + ':' + list.length + (aud() ? LOOPCAT : '');
  if (sig !== preSig) {
    preSig = sig; ST.forget('sp-pr');
    pB.innerHTML = S.mSel ? '<div class="sp-none">what you change here changes every channel</div>'
      : list.length ? list.map((en, n) => `<div class="sp-row sp-pr" id="sp-pr${n}" data-n="${n}"><span class="sp-n">${n + 1}</span><span class="sp-name">${esc(ST.word.name(en.name))}${en.star ? '<i class="sp-star" title="a favourite">\u2605</i>' : ''}</span></div>`).join('')
      : `<div class="sp-none">no ${esc(p && p.cat || 'misc')} presets in the library</div>`;
  }
  put($('sp-save'), aud() || model() || S.mSel ? 'gone' : '', 'class');
  const at = p && list.length ? atOf(p, list) : -1;
  const fold = $('st-body').className + $('st-strip').className, turned = fold !== sbFold; sbFold = fold;      // the lists changed shape: bring the lit ones back
  list.forEach((en, n) => {
    const el = $('sp-pr' + n);
    if (el && put(el, 'sp-row sp-pr' + (n === at ? ' on' : ''), 'class') | turned && n === at) show(el, pB);
  });
  /* engine and kind: the same choices the arrows walk */
  const k = S.mSel || !p || !ST.view() ? '' : kindOf(), E = k ? ST.sound.picks('engine') : [];
  const K = !k ? [] : k === 'pad' ? Array.from({ length: 12 }, (_, i) => [i, (ST.pcn || NN)[i] + ' ' + ST.word.cat((p.kit && p.kit[i] && p.kit[i].cat) || '')]) : ST.sound.picks(k);
  const s2 = k + K.map(x => x[1]).join();
  if (s2 !== sbSig) { sbSig = s2; ST.forget('sb-');
    eB.innerHTML = E.map(([v, w]) => `<button type="button" data-v="${v}" id="sb-e_${v}" title="${esc(ST.word.engine(v))}">${esc(w)}</button>`).join('');
    kB.innerHTML = K.map(([v, w], n) => `<div class="sp-row sb-r" data-v="${v}" id="sb-k_${n}">${esc(w)}</div>`).join(''); }
  if (!k) return;
  const e0 = ST.sound.now('engine'), k0 = k === 'pad' ? (S.prepFocus == null ? -1 : pcOf(S.prepFocus)) : ST.sound.now(k);
  E.forEach(([v]) => put($('sb-e_' + v), v === e0 ? 'on' : '', 'class'));
  K.forEach(([v], n) => { const el = $('sb-k_' + n); if (el && put(el, 'sp-row sb-r' + (v === k0 ? ' on' : ''), 'class') | turned && v === k0) show(el, kB); });
  /* which list the arrows are in: ←→ goes between them */
  put(kB, 'sp-b' + (HOLD.i && HOLD.iCol === 'type' ? ' foc' : ''), 'class');
  put(pB, 'sp-b' + (HOLD.i && HOLD.iCol !== 'type' ? ' foc' : ''), 'class');
});
/* TWO COLUMNS READ DOWN, THEN ACROSS (Gad, 2026-12-16: the arrows were flipped):
   ↓ is always the one under it */
ST.measures.push(() => { for (const [b, w] of [[kB, 90], [pB, $('st-body').className === 'play' ? 150 : 104]]) {
  const n = b.childElementCount, cols = Math.max(1, Math.floor(b.clientWidth / w)), rows = String(Math.ceil(n / cols)); if (n && b.style.getPropertyValue('--rows') !== rows) b.style.setProperty('--rows', rows); } });

/* ---------------- CLIPS ---------------- */
/* channels down, letters across: every letter any channel has used, and one
   more to start a new one. A click is 1+letter: goClip, or recClip when you
   name the one you are on — the key's very line. */
let clipSig = '';
/* has it anything IN it: notes, or a take. A letter that exists and is empty is
   not drawn as full, or every channel of a new set looks recorded */
const played = (pi, k) => {
  const here = (S.clipAt && S.clipAt[pi] || 0) === k, c = S.clips && S.clips[pi] && S.clips[pi][k];
  const ln = here ? S.patterns[S.editPat] && S.patterns[S.editPat].lanes[pi] : c && c.lane;
  return !!(ln && ln.events && ln.events.length);
};
const hasClip = (pi, k) => (S.clipAt && (S.clipAt[pi] ?? 0) === k) || !!(S.clips && S.clips[pi] && S.clips[pi][k]);
cB.addEventListener('click', e => {
  const c = e.target.closest('.sp-c'); if (!c) return;
  const pi = +c.dataset.ch, k = +c.dataset.k;
  /* the clip you click is the one you mean to play: go to its channel too */
  if (pi !== ch() || S.mSel) { const at = (S.clipAt && S.clipAt[pi] || 0) === k; ST.tap('Digit' + pi, { key: String(pi) }); if (at) return; }
  if (!goClip(pi, k)) recClip(pi, k);
});
cB.parentNode.querySelector('.sp-h').addEventListener('click', e => {
  const h = e.target.closest('.sp-ck'); if (h) goSnaps(+h.dataset.k);   // 0+letter: every channel to it
});
ST.texts.push(() => {
  const chs = CHANS();
  let top = 0;
  for (const pi of chs) for (let k = 0; k < CLIPKEYS.length; k++) if (hasClip(pi, k)) top = Math.max(top, k);
  const n = Math.min(CLIPKEYS.length, top + 2);
  const sig = chs.join(',') + ':' + n;
  if (sig !== clipSig) {
    clipSig = sig; ST.forget('sp-c');
    const head = '<div class="sp-cr sp-chd"><span></span>' + Array.from({ length: n }, (_, k) => `<span class="sp-ck" data-k="${k}" title="every channel to ${L(k)}">${L(k)}</span>`).join('') + '</div>';
    cB.innerHTML = head + chs.map(pi => `<div class="sp-cr" style="--hue:${HUE[pi] || '#8CF0D2'}"><span class="sp-cn">${pi}</span>` +
      Array.from({ length: n }, (_, k) => `<span class="sp-c" id="sp-c${pi}-${k}" data-ch="${pi}" data-k="${k}"></span>`).join('') + '</div>').join('');
    cB.style.setProperty('--n', n);
  }
  for (const pi of chs) for (let k = 0; k < n; k++) {
    const at = (S.clipAt && S.clipAt[pi] || 0) === k;
    put($('sp-c' + pi + '-' + k), 'sp-c' + (played(pi, k) ? ' full' : hasClip(pi, k) ? ' used' : '') + (at ? ' at' : '') + (pi === ch() && !S.mSel ? ' cur' : ''), 'class');
  }
  put($('sp-clip-say'), top && Object.keys(S.scenes || {}).length ? '' : top ? 'A scene is everything at once: every sound, note and level. The next letter starts an empty one, and offers a copy.' : 'An empty box starts another version of that channel. The letter on top moves every channel at once.');      // until there is a second one
  put($('sp-clip-sub'), 'ch ' + ch() + ' on ' + L(S.clipAt && S.clipAt[ch()] || 0));
});

/* ---------------- SCENES ---------------- */
/* A NEW SCENE IS NINE EMPTY CHANNELS, and so is a new letter for everyone: the
   music stops. Until something is in them, the one you came from is offered */
let scnSig = '', deskK = null, sAt, sCame, rAt, rCame, rowLast = false;
const rowAt = () => { const a = CHANS().map(i => (S.clipAt && S.clipAt[i]) || 0); return a.every(x => x === a[0]) ? a[0] : -1; };
const bare = () => S.patterns[S.editPat].lanes.every((l, i) => !i || !l || !l.events.length), full = c => !!(c && c.lane && c.lane.events && c.lane.events.length);
function deskOffer() {
  const s = S.sceneAt ?? 0, r = rowAt(); if (sAt !== undefined && s !== sAt) { sCame = sAt; rowLast = false; } sAt = s; if (r >= 0) { if (rAt !== undefined && r !== rAt) { rCame = rAt; rowLast = true; } rAt = r; }
  if (!bare()) return null;
  const sc = sCame !== undefined && sCame !== s && ((S.scenes || {})[sCame] || []).some(full) ? { scene: 1, k: sCame } : null;
  const ro = r >= 0 && rCame !== undefined && rCame !== r && CHANS().some(i => full(((S.clips || {})[i] || {})[rCame])) ? { k: rCame } : null;
  return rowLast ? ro || sc : sc || ro;
}
ST.copyDesk = () => { if (!deskK) return false; (deskK.scene ? sceneFrom : rowFrom)(deskK.k); ST.moved(); return true; };
nB.addEventListener('click', e => {
  if (e.target.closest('#sp-from')) { ST.copyDesk(); return; }
  const c = e.target.closest('.sp-s'); if (!c) return;
  const k = +c.dataset.k; if (!goScene(k)) recClip(0, k);
});
ST.texts.push(() => {
  const at = S.sceneAt ?? 0, sc = S.scenes || {};
  let top = at; for (const k in sc) if (sc[k]) top = Math.max(top, +k);
  const n = Math.min(CLIPKEYS.length, top + 2);
  deskK = deskOffer(); const sg = n + (deskK ? (deskK.scene ? 's' : 'r') + deskK.k : '');
  if (sg !== scnSig) {
    scnSig = sg; ST.forget('sp-s');
    nB.innerHTML = Array.from({ length: n }, (_, k) => `<button type="button" class="sp-s" id="sp-s${k}" data-k="${k}">${L(k)}</button>`).join('') + (deskK ? `<button type="button" id="sp-from">${deskK.scene ? 'copy scene ' + L(deskK.k) : 'copy every clip ' + L(deskK.k)}</button>` : '');
  }
  for (let k = 0; k < n; k++) put($('sp-s' + k), 'sp-s' + (sc[k] || k === at ? ' full' : '') + (k === at ? ' at' : ''), 'class');
  put($('sp-scn-sub'), 'on ' + L(at) + ' · ⇧ 0+letter');
});

/* ---------------- THE MASTER SCOPE ---------------- */
let V = null, fd = null, td = null, sm = null;
ST.measures.push(r => { V = r(vB); });
ST.draws.push(g => {
  const a = engine && engine.mAn; if (!V || !a || V.h < 20) return;
  if (!fd || fd.length !== a.frequencyBinCount) { fd = new Uint8Array(a.frequencyBinCount); td = new Uint8Array(a.fftSize); sm = new Float32Array(56); }
  a.getByteFrequencyData(fd); a.getByteTimeDomainData(td);
  const pad = 12, x0 = V.x + pad, w = V.w - pad * 2, y0 = V.y + 6, h = V.h - 12;
  const N = sm.length, bw = w / N, nyq = (AC && AC.sampleRate || 48000) / 2;
  /* log-spaced bars, 30 Hz to 16 kHz, eased so they breathe instead of flicker */
  const spec = h * 0.55, base = y0 + spec;
  for (let i = 0; i < N; i++) {
    const f0 = 30 * Math.pow(16000 / 30, i / N), f1 = 30 * Math.pow(16000 / 30, (i + 1) / N);
    let b0 = Math.floor(f0 / nyq * fd.length), b1 = Math.max(b0 + 1, Math.ceil(f1 / nyq * fd.length)), m = 0;
    for (let b = b0; b < b1 && b < fd.length; b++) m = Math.max(m, fd[b]);
    const v = m / 255; sm[i] += (v - sm[i]) * (v > sm[i] ? 0.55 : 0.12);
    const bh = Math.max(1, Math.pow(sm[i], 1.6) * spec);
    const t = i / N, hue = 165 + t * 110;             // mint into violet, low to high
    g.fillStyle = `hsla(${hue},70%,${50 + sm[i] * 20}%,${0.18 + sm[i] * 0.5})`;
    g.fillRect(x0 + i * bw + 1, base - bh, Math.max(1, bw - 2), bh);
  }
  /* the trace below: what the speakers are being asked to do, right now */
  const ty = base + (h - spec) / 2 + 4, th = (h - spec) / 2 - 8;
  g.strokeStyle = '#8CF0D2AA'; g.lineWidth = 1.5; g.beginPath();
  for (let i = 0; i < td.length; i++) {
    const x = x0 + i / (td.length - 1) * w, y = ty + (td[i] - 128) / 128 * th;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
});
ST.texts.push(() => { put($('sp-viz-sub'), (T.playing ? '▶ ' : '') + Math.round(T.bpm) + ' bpm'); });

ST.moved();
})();
