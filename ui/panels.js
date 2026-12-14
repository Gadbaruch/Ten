"use strict";
/* =====================================================================
   TEN · Studio — step 6: the side panels.
     left   PRESETS  the library for the focused channel's category
            SETTINGS the engine's own SETTINGS rows, by section
     right  CLIPS    a launcher: channels down, letters across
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
const slots = document.querySelectorAll('#st-left>.st-slot, #st-right>.st-slot');
const panel = (n, id, title, extra) => {
  const s = slots[n]; s.className = 'st-panel'; s.removeAttribute('style'); s.id = id; s.textContent = '';
  s.innerHTML = `<div class="sp-h"><b>${title}</b><span class="sp-sub" id="${id}-sub"></span>${extra || ''}</div><div class="sp-b" id="${id}-b"></div>`;
  return $(id + '-b');
};
const pB = panel(0, 'sp-pre', 'Presets', '<button type="button" class="sp-btn" id="sp-save" title="save this sound to the library">save</button>');
const sB = panel(1, 'sp-set', 'Settings');
const cB = panel(2, 'sp-clip', 'Clips');
const nB = panel(3, 'sp-scn', 'Scenes');
const vB = panel(4, 'sp-viz', 'Master');
const ch = () => S.curPreset;
const L = k => CLIPKEYS[k].toUpperCase();

/* ---------------- PRESETS ---------------- */
let preSig = '';
const pool = () => { const p = S.presets[ch()]; return p ? libAll().filter(en => en && en.cat === (p.cat || 'misc')) : []; };
pB.addEventListener('click', e => {
  const r = e.target.closest('.sp-pr'); if (!r || S.mSel) return;
  jumpPreset(ch(), +r.dataset.n);          // its own undo point, as the key's
});
$('sp-save').addEventListener('click', () => { if (!S.mSel) saveToLib(ch()); });
ST.texts.push(() => {
  const p = S.presets[ch()], list = S.mSel || !p ? [] : pool();
  const sig = (S.mSel ? 'm' : ch() + ':' + (p && p.cat)) + ':' + list.length;
  if (sig !== preSig) {
    preSig = sig; ST.forget('sp-pr');
    pB.innerHTML = S.mSel ? '<div class="sp-none">the master has no presets</div>'
      : list.length ? list.map((en, n) => `<div class="sp-row sp-pr" id="sp-pr${n}" data-n="${n}"><span class="sp-n">${n + 1}</span><span class="sp-name">${esc(en.name)}</span></div>`).join('')
      : `<div class="sp-none">no ${esc(p && p.cat || 'misc')} presets in the library</div>`;
  }
  put($('sp-pre-sub'), S.mSel ? '' : (p ? (p.cat || 'misc') + ' · ' + list.length : ''));
  const name = p && p.name;
  list.forEach((en, n) => {
    const el = $('sp-pr' + n);
    if (el && put(el, 'sp-row sp-pr' + (en.name === name ? ' on' : ''), 'class') && en.name === name) el.scrollIntoView({ block: 'nearest' });
  });
  pB.style.setProperty('--hue', HUE[ch()] || '#8CF0D2');
});

/* ---------------- SETTINGS ---------------- */
/* the rows are the engine's own: v() shows, a(d) steps — exactly what ↑↓ on
   the settings layer calls, then saveCfg as it does. A row showing a word is
   stepped by a click (⇧-click back); a row showing a number is a dial. */
let sect = SETSECT[0], setSig = '';
const sH = sB.parentNode.querySelector('.sp-h');
sH.insertAdjacentHTML('beforeend', '<span class="sp-tabs">' + SETSECT.map(g => `<button type="button" class="sp-tab" data-g="${g}" id="sp-tab-${g}">${g}</button>`).join('') + '</span>');
sH.addEventListener('click', e => { const t = e.target.closest('.sp-tab'); if (t) { sect = t.dataset.g; ST.moved(); } });
const isWord = row => { try { return !isFinite(parseFloat(String(row.v()))); } catch (_) { return true; } };
/* a row whose a() takes no direction is an ACTION (check for an update, free
   stuck voices, copy the patch, measure the mic) — a button you press once.
   'build' and 'stuck' SHOW numbers, so they were drawn as dials and every
   notch of a drag ran the action again. */
const isAct = row => typeof row.a === 'function' && row.a.length === 0;
const kindOf = row => isAct(row) ? 'act' : isWord(row) ? 'word' : 'num';
const stepRow = (row, d) => { try { row.a(d); saveCfg(); } catch (e) { console.error('setting', row.n, e); } };
function buildSettings(rows) {
  ST.forget('sp-sv');
  sB.innerHTML = rows.map(row => {
    const i = SETTINGS.indexOf(row);
    return `<div class="sp-row sp-set ${kindOf(row)}" data-i="${i}"><span class="sp-name">${esc(row.n)}</span><span class="sp-v" id="sp-sv${i}"></span></div>`;
  }).join('');
  for (const r of sB.querySelectorAll('.sp-set')) {
    const row = SETTINGS[+r.dataset.i];
    if (r.classList.contains('act')) r.addEventListener('click', () => stepRow(row, 1));
    else if (r.classList.contains('num')) ST.dial(r, { px: 6, step: d => stepRow(row, d) });
    else r.addEventListener('click', e => stepRow(row, e.shiftKey ? -1 : 1));
  }
}
ST.texts.push(() => {
  const rows = setVis().filter(x => (x.g || SETSECT[0]) === sect);
  const sig = sect + ':' + rows.map(x => x.n).join('|');
  if (sig !== setSig) { setSig = sig; buildSettings(rows); }
  for (const row of rows) { let v = ''; try { v = row.v(); } catch (_) {} put($('sp-sv' + SETTINGS.indexOf(row)), String(v)); }
  for (const g of SETSECT) put($('sp-tab-' + g), 'sp-tab' + (g === sect ? ' on' : ''), 'class');
});

/* ---------------- CLIPS ---------------- */
/* channels down, letters across: every letter any channel has used, and one
   more to start a new one. A click is 1+letter: goClip, or recClip when you
   name the one you are on — the key's very line. */
let clipSig = '';
const hasClip = (pi, k) => (S.clipAt && (S.clipAt[pi] ?? 0) === k) || !!(S.clips && S.clips[pi] && S.clips[pi][k]);
cB.addEventListener('click', e => {
  const c = e.target.closest('.sp-c'); if (!c) return;
  const pi = +c.dataset.ch, k = +c.dataset.k;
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
    put($('sp-c' + pi + '-' + k), 'sp-c' + (hasClip(pi, k) ? ' full' : '') + (at ? ' at' : '') + (pi === ch() && !S.mSel ? ' cur' : ''), 'class');
  }
  put($('sp-clip-sub'), 'ch ' + ch() + ' on ' + L(S.clipAt && S.clipAt[ch()] || 0));
});

/* ---------------- SCENES ---------------- */
let scnSig = '';
nB.addEventListener('click', e => {
  const c = e.target.closest('.sp-s'); if (!c) return;
  const k = +c.dataset.k; if (!goScene(k)) recClip(0, k);
});
ST.texts.push(() => {
  const at = S.sceneAt ?? 0, sc = S.scenes || {};
  let top = at; for (const k in sc) if (sc[k]) top = Math.max(top, +k);
  const n = Math.min(CLIPKEYS.length, top + 2);
  if (n + '' !== scnSig) {
    scnSig = n + ''; ST.forget('sp-s');
    nB.innerHTML = Array.from({ length: n }, (_, k) => `<button type="button" class="sp-s" id="sp-s${k}" data-k="${k}">${L(k)}</button>`).join('');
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
