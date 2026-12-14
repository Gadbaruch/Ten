"use strict";
/* =====================================================================
   TEN · Studio — step 4: the channel strip, full width, above the grid.
   Two rows, both generated from the engine's own tables so the strip can
   never disagree with what the arrows walk:

     racks   every MODULES entry with an id — PRST, OSC, FILT, MOD, FX, VOICE,
             PLAY — and for a slot rack its slots as chips (M.abbr). On the
             master (S.mSel) the racks are the master's FX slots instead.
     dials   the params of the rack/slot in focus, exactly the list the old
             face shows: instFields() for PRST, M.flat for flat racks,
             paramsFor(curMod, slot) for slot racks, FX_P for a master slot.
             Values through prepDisp/fmtVal, so per-note prep shows too.

   The focused param (S.curParam or S.slotParam, as flatView says) is the lit
   dial — lit fully only on the sound layer (S.layer ≥ 2), where the arrows
   actually move it; on the grid layer it is shown at rest so you can see
   where you will land.

   DOM: built only when the LIST changes (rack, slot, labels). Values are
   written on change. The arcs are on the canvas, eased toward the value
   every frame so a turn reads as motion and not as a jump.
   ===================================================================== */
(function(){
const ST = window.STUDIO, put = ST.put, HUE = ST.HUE;
const host = document.getElementById('st-strip');
host.className = ''; host.textContent = '';
host.innerHTML = `<div class="ss-racks" id="ss-racks"></div><div class="ss-dials" id="ss-dials"></div>`;
const racksEl = document.getElementById('ss-racks'), dialsEl = document.getElementById('ss-dials');

/* ---- reading the engine ---- */
const safe = (f, d) => { try { return f(); } catch (_) { return d; } };
const RACKS = () => MODULES.map((M, mi) => ({ M, mi })).filter(x => x.M.id);

/* the list of dials in focus, each {lbl, txt, n (0..1 or null), bi} */
function norm(spec, v) {
  if (!spec || typeof v !== 'number' || !isFinite(v)) return null;
  if (spec.type === 'enum') { const n = (spec.opts || []).length; return n > 1 ? Math.max(0, Math.min(1, Math.round(v) / (n - 1))) : null; }
  const lo = spec.min, hi = spec.max;
  if (typeof lo !== 'number' || typeof hi !== 'number' || hi <= lo) return Math.max(0, Math.min(1, v));
  let t = (v - lo) / (hi - lo);
  /* freq and time are heard on a log scale; a linear arc would spend its whole
     sweep on the top octave */
  if ((spec.type === 'freq' || spec.type === 'time') && lo > 0) t = Math.log(v / lo) / Math.log(hi / lo);
  else if (spec.type === 'time') t = Math.sqrt(Math.max(0, t));
  return Math.max(0, Math.min(1, t));
}
function view() {
  const out = { title: '', sub: '', hue: '#8CF0D2', racks: [], dials: [], foc: -1, live: S.layer >= 2, kind: 'slot' };
  if (S.mSel) {
    out.title = 'Master'; out.sub = 'the whole mix'; out.hue = HUE[0];
    const ms = S.master || [], si = S.mSlot | 0;
    out.kind = 'mpr';
    out.racks = [{ name: 'MASTER FX', on: true, mi: -1, slots: ms.map((sl, i) => ({ i, t: sl && sl.typ ? XTYPES[sl.typ] : '+', on: i === si, off: !!(sl && sl.off) })).filter(x => x.t !== '+' || x.on) }];
    const sl = ms[si];
    if (sl) {
      const specs = [{ lbl: 'type', key: 'typ', type: 'enum', opts: XTYPES }].concat(FX_P(sl));
      out.dials = specs.map(sp => { const v = sp.get ? sp.get(sl) : sl[sp.key]; return { lbl: sp.lbl, txt: safe(() => fmtVal(sp, v ?? 0), '—'), n: norm(sp, v ?? 0), bi: sp.min < 0 }; });
      out.foc = S.mParam | 0;
    }
    return out;
  }
  const pi = S.editSnd, pre = S.presets[pi];
  if (!pre) return out;
  out.title = pre.name || 'Ch ' + pi; out.hue = HUE[pi] || out.hue;
  out.sub = 'ch ' + pi + ' · ' + safe(() => engineName(pre), '');
  const cm = S.curMod;
  for (const { M, mi } of RACKS()) {
    const r = { name: M.name, on: mi === cm, key: M.k, mi, slots: [] };
    if (M.slot) {
      const rk = safe(() => modHolder(pre, M.id)[M.id], []) || [];
      /* the slots in USE, plus the one you are on if it is empty — ten chips
         per rack, eight of them '···', was a row of nothing */
      r.slots = rk.map((sl, i) => ({ t: safe(() => M.abbr(sl), '?'), i, on: mi === cm && i === S.curSlot, off: !!(sl && sl.off) }))
        .map(x => ({ ...x, empty: x.t === '···' }))
        .filter(x => !x.empty || x.on)
        .map(x => x.empty ? { ...x, t: '+' } : x);
    }
    out.racks.push(r);
  }
  const M = MODULES[cm];
  if (!M) return out;
  if (M.prs) {
    const F = safe(() => instFields(), []) || [];
    out.dials = F.map(fd => {
      if (fd.spec) { const v = safe(() => fd.spec.get ? fd.spec.get(pre.vox) : pre.vox[fd.spec.key], 0); return { lbl: fd.k, txt: safe(() => fmtVal(fd.spec, v), '—'), n: norm(fd.spec, v), bi: fd.spec.min < 0 }; }
      return { lbl: fd.k, txt: String(safe(() => fd.v(), '')), n: null };
    });
    out.foc = S.curParam | 0; out.kind = 'cp';
  } else {
    const flat = !!M.flat;
    const specs = safe(() => paramsFor(cm, flat ? null : modHolder(pre, M.id)[M.id][S.curSlot]), []) || [];
    out.dials = specs.map(sp => {
      const pd = safe(() => prepDisp(pre, cm, flat ? -1 : S.curSlot, sp), { v: 0, dot: false });
      return { lbl: sp.lbl, txt: (pd.dot ? '• ' : '') + safe(() => fmtVal(sp, pd.v), '—'), n: norm(sp, pd.v), bi: sp.min < 0, dot: pd.dot };
    });
    const fv = safe(() => flatView(cm), flat);
    out.foc = fv ? (S.curParam | 0) : (S.slotParam | 0); out.kind = fv ? 'cp' : 'slot';
  }
  return out;
}

/* ---- DOM, rebuilt only when the shape of the list changes ---- */
let sig = '', V = null, cells = [];
function build(v) {
  racksEl.innerHTML = `<div class="ss-id"><span class="ss-key" id="ss-key"></span><div><b id="ss-title"></b><span id="ss-sub"></span></div></div>`
    + v.racks.map((r, i) => `<div class="ss-rack" id="ss-r${i}"><span class="ss-rn">${r.key ? '<i>' + r.key + '</i>' : ''}${r.name}</span>`
      + r.slots.map((s, j) => `<span class="ss-slot" id="ss-s${i}_${j}" data-i="${s.i}"></span>`).join('') + `</div>`).join('');
  dialsEl.innerHTML = v.dials.map((d, i) => `<div class="ss-d" id="ss-d${i}"><div class="ss-arc"></div><span class="ss-v" id="ss-v${i}"></span><span class="ss-l" id="ss-l${i}"></span></div>`).join('')
    || '<div class="ss-none">nothing to dial here</div>';
  cells = v.dials.map((d, i) => ({ el: document.getElementById('ss-d' + i), arc: null, cur: d.n ?? 0 }));
  cells.forEach((c, i) => {
    c.arc = c.el.firstChild;
    /* a dial: grab it and it is the focused param, drag or wheel turns it
       through the arrow handler (mouseBump), ⇧ coarse, ⌥ fine */
    ST.dial(c.el, { down: () => { ST.enter(); mouseFocus(V.kind, i); },
      step: (d, e) => mouseBump(d, e.shiftKey, e.altKey) });
  });
  /* racks and slots are selections: a click goes there */
  v.racks.forEach((r, i) => {
    document.getElementById('ss-r' + i).addEventListener('click', e => {
      const sEl = e.target.closest('.ss-slot');
      ST.enter();
      if (r.mi < 0) { if (sEl) mouseFocus('msl', +sEl.dataset.i); return; }
      mouseFocus('mod', r.mi);
      if (sEl) mouseFocus('sl', +sEl.dataset.i);
    });
  });
  ST.moved();
}
ST.texts.push(() => {
  const v = view(); V = v;
  const s = (S.mSel ? 'M' : S.editSnd + ':' + S.curMod) + '|' + v.racks.map(r => r.name + r.slots.map(x => x.i).join('.')).join(',') + '|' + v.dials.map(d => d.lbl).join(',');
  if (s !== sig) { sig = s; ST.forget('ss-'); build(v); }
  const key = document.getElementById('ss-key');
  put(key, S.mSel ? '0' : String(S.editSnd));
  host.style.setProperty('--hue', v.hue);
  put(document.getElementById('ss-title'), v.title);
  put(document.getElementById('ss-sub'), v.sub);
  v.racks.forEach((r, i) => {
    put(document.getElementById('ss-r' + i), 'ss-rack' + (r.on ? ' on' : ''), 'class');
    r.slots.forEach((sl, j) => {
      const el = document.getElementById('ss-s' + i + '_' + j);
      put(el, sl.t); put(el, 'ss-slot' + (sl.on ? ' on' : '') + (sl.off ? ' off' : '') + (sl.empty ? ' empty' : ''), 'class');
    });
  });
  v.dials.forEach((d, i) => {
    put(document.getElementById('ss-v' + i), d.txt);
    put(document.getElementById('ss-l' + i), d.lbl);
    put(cells[i].el, 'ss-d' + (i === v.foc ? (v.live ? ' foc live' : ' foc') : '') + (d.n == null ? ' word' : '') + (d.dot ? ' prep' : ''), 'class');
  });
});

/* ---- measure the arcs ---- */
let R = [];
ST.measures.push(r => { R = cells.map(c => r(c.arc)); });

/* ---- draw: the arcs, eased toward the value ---- */
const A0 = Math.PI * 0.75, SW = Math.PI * 1.5;
ST.draws.push(g => {
  if (!V) return;
  const hue = V.hue;
  V.dials.forEach((d, i) => {
    const B = R[i], c = cells[i]; if (!B || !c || d.n == null || B.w < 8) return;
    c.cur += (d.n - c.cur) * 0.35;
    if (Math.abs(d.n - c.cur) < 0.001) c.cur = d.n;
    const foc = i === V.foc, live = foc && V.live;
    const cx = B.x + B.w / 2, cy = B.y + B.h / 2 + 2, rad = Math.min(B.w, B.h) / 2 - 4;
    g.lineCap = 'round';
    g.lineWidth = live ? 5 : 4;
    g.strokeStyle = '#1A1E27';
    g.beginPath(); g.arc(cx, cy, rad, A0, A0 + SW); g.stroke();
    const from = d.bi ? A0 + SW / 2 : A0, to = A0 + SW * c.cur;
    g.strokeStyle = live ? hue : foc ? hue + 'CC' : hue + '88';
    if (live) { g.shadowColor = hue; g.shadowBlur = 14; }
    g.beginPath(); g.arc(cx, cy, rad, Math.min(from, to), Math.max(from, to) + 0.0001); g.stroke();
    g.shadowBlur = 0;
    /* the pointer: where the value is, even at zero */
    g.fillStyle = live ? '#FFFFFF' : '#C3C8D4';
    g.beginPath(); g.arc(cx + Math.cos(to) * rad, cy + Math.sin(to) * rad, live ? 3.5 : 2.5, 0, 6.2832); g.fill();
  });
});
})();
