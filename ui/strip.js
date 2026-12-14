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
host.innerHTML = `<div class="ss-id"><div class="ss-who"><span class="ss-key" id="ss-key"></span><div><b id="ss-title"></b><span id="ss-sub"></span></div></div>
  <div class="ss-hand"><span id="ss-hl"></span><b id="ss-hv"></b></div><div class="ss-hint" id="ss-hint"></div></div>
  <div class="ss-cells" id="ss-cells"></div>
  <div class="ss-scope"><div class="ss-sh"><b id="ss-sch"></b><span>live</span></div><i id="ss-scope"></i><span class="ss-pk" id="ss-pk"></span></div>`;
const cellsEl = document.getElementById('ss-cells');
const $ = id => document.getElementById(id);

/* ---- reading the engine ---- */
const safe = (f, d) => { try { return f(); } catch (_) { return d; } };
/* the cloud's defaults for a key a take was saved without — the old face's GDEF2 */
const GDEF = { pos: 0, spray: 0.05, size: 0.12, dens: 20, semis: 0, jit: 0, shape: 0.5, rev: 0.1, width: 0.5, scan: 1, gain: 0.8, fade: 0.06, flow: 0.5, dif: 0, live: 0, frz: 0, fb: 0, pmode: 0 };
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
    out.editing = true;
    out.pi = 0; out.rid = 'fx'; out.slot = ms[si]; out.si = si;
    out.racks = [{ name: 'MASTER FX', id: 'fx', objs: ms, on: true, mi: -1, sum: '', slots: ms.map((sl, i) => ({ i, t: sl && sl.typ ? XTYPES[sl.typ] : '+', on: i === si, off: !!(sl && sl.off) })).filter(x => x.t !== '+' || x.on) }];
    const sl = ms[si];
    if (sl) {
      const specs = FX_P(sl).concat([SP('route', 'rt', 'enum', { opts: ['mstr', 'send'] })]);   // the engine's own list, as S.mParam indexes it
      out.dials = specs.map(sp => { const v = sp.get ? sp.get(sl) : sl[sp.key]; return { sp, raw: v ?? 0, lbl: sp.lbl, txt: safe(() => fmtVal(sp, v ?? 0), '—'), n: norm(sp, v ?? 0), bi: sp.min < 0 }; });
      out.foc = S.mParam | 0;
    }
    return out;
  }
  /* the strip follows the channel you are ON. Its dials are the engine's
     editing context (instFields, flatView… read S.editSnd, set by return), so
     they show only for the channel being edited; any other channel shows its
     racks and slots, and return or a click opens it */
  const pi = S.layer >= 2 ? S.editSnd : S.curPreset, pre = S.presets[pi];
  out.pi = pi; out.editing = pi === S.editSnd;
  if (!pre) return out;
  out.title = pre.name || 'Ch ' + pi; out.hue = HUE[pi] || out.hue;
  out.sub = 'ch ' + pi + ' · ' + safe(() => engineName(pre), '');
  const cm = S.curMod;
  for (const { M, mi } of RACKS()) {
    const r = { name: M.name, id: M.id, on: mi === cm && out.editing, key: M.k, mi, slots: [], objs: [], sum: M.prs ? (pre.name || '') : '' };
    if (M.slot && !(M.id === 'osc' && safe(() => isCodeCh(pi) || isAudioCh(pi) || isGranCh(pi), false))) {   // procedural and audio have no operators to chip
      const rk = safe(() => modHolder(pre, M.id)[M.id], []) || [];
      r.objs = rk;
      /* the slots in USE, plus the one you are on if it is empty — ten chips
         per rack, eight of them '···', was a row of nothing */
      r.slots = rk.map((sl, i) => ({ t: safe(() => M.abbr(sl), '?'), i, on: out.editing && mi === cm && i === S.curSlot, off: !!(sl && sl.off) }))
        .map(x => ({ ...x, empty: x.t === '···' }))
        .filter(x => !x.empty || x.on)
        .map(x => x.empty ? { ...x, t: '+' } : x);
    }
    out.racks.push(r);
  }
  const M = MODULES[cm];
  if (!M || !out.editing) return out;
  out.rid = M.id;
  /* a KIT edits one pad at a time, and until a note has been played no pad is
     picked: every per-pad rack's arrows do nothing (the engine says "play a
     pad"). Show the pads to pick from instead of a rack of dead controls. */
  if (safe(() => isKit(pre), false) && S.prepFocus == null && M.id !== 'fx' && !M.prs) {
    out.needPad = true;
    out.pads = Array.from({ length: 12 }, (_, i) => ({ i, nn: NN[i], name: safe(() => (pre.kit && pre.kit[i] && pre.kit[i].name) || '', '') }));
    return out;
  }
  /* a PROCEDURAL channel's OSC rack is its model's eight code params — the
     arrows there go to codeAction(), indexed by curParam — not the synth's
     operators, which it does not play. The strip drew the operators, and
     every control on it was dead. */
  if (M.id === 'osc' && safe(() => isCodeCh(pi), false)) {
    const cp = pre.cp || [1, 1, 1, 0.5, 0, 0, 0.5, 0.3];
    out.dials = (safe(() => CODEF(), []) || []).map((sp, i) => { const v = cp[i] ?? 0; return { sp, raw: v, lbl: sp.lbl, txt: safe(() => fmtVal(sp, v), '—'), n: norm(sp, v), bi: false }; });
    out.foc = S.curParam | 0; out.kind = 'cp'; out.code = true;
    return out;
  }
  /* an AUDIO channel's OSC rack is the audio page — the tape's numbers, then
     the cloud's — through audAction(), indexed by curParam, read the way the
     old face reads them (the cloud's defaults are its GDEF2). Same trap as the
     procedural one: the strip drew operators nothing plays. */
  if (M.id === 'osc' && safe(() => isAudioCh(pi) || isGranCh(pi), false)) {
    const gr = pre.gr || {}, au = pre.au || {};
    out.dials = (safe(() => AUDPAGE(), []) || []).map(sp => {
      const st = sp.st === 'gr' ? gr : au;
      const v = safe(() => sp.get ? sp.get(st) : st[sp.key] ?? (sp.st === 'gr' ? GDEF[sp.key] : AUDDEF[sp.key] ?? 0), 0);
      return { sp, raw: v, lbl: sp.lbl, txt: safe(() => fmtVal(sp, v), '—'), n: norm(sp, v), bi: sp.min < 0 };
    });
    out.foc = S.curParam | 0; out.kind = 'cp'; out.code = true;
    return out;
  }
  if (M.slot) { out.si = S.curSlot; out.slot = safe(() => modHolder(pre, M.id)[M.id][S.curSlot], null); }
  else if (M.flat) out.slot = pre[M.id] || null;
  if (M.prs) {
    const F = safe(() => instFields(), []) || [];
    out.dials = F.map(fd => {
      if (fd.spec) { const v = safe(() => fd.spec.get ? fd.spec.get(pre.vox) : pre.vox[fd.spec.key], 0); return { sp: fd.spec, raw: v, lbl: fd.k, txt: safe(() => fmtVal(fd.spec, v), '—'), n: norm(fd.spec, v), bi: fd.spec.min < 0 }; }
      return { lbl: fd.k, txt: String(safe(() => fd.v(), '')), n: null };
    });
    out.foc = S.curParam | 0; out.kind = 'cp';
  } else {
    const flat = !!M.flat;
    const specs = safe(() => paramsFor(cm, flat ? null : modHolder(pre, M.id)[M.id][S.curSlot]), []) || [];
    out.dials = specs.map(sp => {
      const pd = safe(() => prepDisp(pre, cm, flat ? -1 : S.curSlot, sp), { v: 0, dot: false });
      return { sp, raw: pd.v, lbl: sp.lbl, txt: (pd.dot ? '• ' : '') + safe(() => fmtVal(sp, pd.v), '—'), n: norm(sp, pd.v), bi: sp.min < 0, dot: pd.dot };
    });
    const fv = safe(() => flatView(cm), flat);
    out.foc = fv ? (S.curParam | 0) : (S.slotParam | 0); out.kind = fv ? 'cp' : 'slot';
  }
  return out;
}

/* ---- what a slot IS, for its picture and its editor ---- */
const DR = () => ST.draw;
const edKind = (rid, sl) => {
  if (!sl) return null;
  if (rid === 'osc') return sl.amt > 0.001 ? 'osc' : null;
  if (rid === 'flt') return sl.typ ? 'flt' : null;
  if (rid === 'mod') return sl.src === 1 ? 'env' : sl.src === 2 ? 'lfo' : null;
  if (rid === 'fx') return fxKind(XTYPES[sl.typ]);
  if (rid === 'vox') return 'uni';
  if (rid === 'ply') return PLYK.has(PTYPES[sl.typ]) ? 'ply' : null;
  return null;
};
const PLYK = new Set(['chord', 'arp', 'grv', 'euc', 'chc', 'vel', 'rndp', 'hmnz', 'flam', 'rtc', 'len', 'cyc', 'spry']);
/* each play type's handle: x / y params, px per step, and what the wheel turns */
const PLYH = { chord: ['inv', 'sprd', 18, 18, 'chord'], arp: ['div', 'oct', 14, 14, 'mode'], grv: [null, 'amt', 0, 3, 'src'],
  euc: ['hits', null, 10, 0, 'hits'], chc: [null, 'chance', 0, 3], vel: [null, 'amt', 0, 3], rndp: [null, 'amt', 0, 3], hmnz: [null, 'range', 0, 2],
  flam: ['gap', 'level', 3, 3, 'hits', true], rtc: ['divs', 'fade', 12, 4, 'bnce', false, true], len: ['length', null, 4, 0, 'add'], cyc: ['gate', null, 4, 0],
  spry: ['dens', 'sprd', 4, 5, 'chaos'] };
const plyX = () => ({ chordShape, GROOVES, ARPDIVB, grvTyp: S.grv ? S.grv.typ : 0, t: T.playing ? ((posNow() % 4) + 4) % 4 / 4 : null });
const fxKind = t => ({ comp: 'comp', limit: 'comp', dly: 'dly', verb: 'verb', sat: 'sat', drv: 'sat', phase: 'swp', fla: 'swp', pha: 'swp', trm: 'swp', gate: 'gate', duck: 'duck' })[t] || null;
/* a dial's number, read off its own text ("520ms", "4.8Hz", "ch3") */
const dialNum = (lbl, d) => { const x = V && V.dials.find(q => q.lbl === lbl); const n = x && parseFloat(String(x.txt).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : d; };
const FTW = sl => (typeof FTYPE_W !== 'undefined' && FTYPE_W[sl.typ]) || 'bandpass';
const tm = sl => (sl.tmul ?? 100) / 100;
const bus = pi => pi === 0 ? engine.mAn : engine.buses[pi] && engine.buses[pi].an;
const live = (pi, si) => { const b = pi ? engine.buses[pi] : null; return b && b.fxLive && b.fxLive[si]; };

/* ---- DOM, rebuilt only when the shape of the list changes ----
   Every rack is a cell across the strip (canvas board 10). The rack you are
   in widens: a drawn editor for what the slot does (filter, envelope, LFO,
   compressor, oscillator) beside its dials. The others draw each slot as a
   small picture, so the whole instrument reads at a glance, and a click goes
   anywhere in it. The live scope at the end is this channel, after its FX. */
let sig = '', V = null, cells = [], EK = null;
const chips = (r, i) => r.slots.map((s, j) => `<span class="ss-slot" id="ss-s${i}_${j}" data-i="${s.i}"></span>`).join('');
const rows = (r, i) => r.slots.map((s, j) => `<div class="ss-sr" data-i="${s.i}"><span class="ss-slot" id="ss-s${i}_${j}" data-i="${s.i}"></span><i class="ss-pic" id="ss-p${i}_${j}"></i></div>`).join('');
/* ---- WHAT EACH PARAM GETS. A dial is for an amount you sweep. A choice of
   two is a toggle, a choice of a few is a row of buttons, a long list is a
   menu, and a count (hits, octaves, voices) is a stepper — turning a knob to
   land on "3" is slower than pressing + twice. ---- */
const optsOf = sp => (sp.opts || []).map((o, k) => ({ o: String(o), k })).filter(x => !(sp.skip && sp.skip.has && sp.skip.has(x.k)));
function ctlKind(d) {
  const sp = d.sp;
  if (!sp) return INFO.has(d.lbl) ? 'info' : 'step';          // a word field with no spec: ±1, unless it only tells you something
  if (sp.type === 'enum') {
    const os = optsOf(sp);
    if (os.length <= 2) return 'tog';
    if (os.length <= 4 && os.every(x => x.o.length <= 7)) return 'seg';
    return 'menu';
  }
  if (sp.type === 'lin' && (sp.step || 0) >= 1 && isFinite(sp.min) && isFinite(sp.max) && (sp.max - sp.min) / sp.step <= 32) return 'step';
  return 'dial';
}
/* fields the engine shows but never moves (its adjust returns on them) */
const INFO = new Set(['ainfo', 'kinfo', 'ginfo']);
/* PICK A KIT PAD. The keyboard picks one by playing it, so the first pick
   plays a note — any note key: which pad a key lands on depends on the
   octave and the scale, and working that out here would be a second copy of
   the keyboard. Then PRST's own `pad` field steps to the pad you clicked,
   the way ↑↓ on it does, and the rack you were in comes back. */
function pickPad(pc) {
  const cm = S.curMod, si = S.curSlot;
  if (S.prepFocus == null) {
    const full = safe(() => kbFull(), false), c = (full ? KBSEQ : Object.keys(NOTEKEYS_PIANO))[0];
    if (c) ST.tap(c);
    if (S.prepFocus == null) { flash('play a pad on the keyboard to pick it'); return; }
  }
  const pm = MODULES.findIndex(M => M.prs);
  if (pm >= 0 && pcOf(S.prepFocus) !== pc) {
    mouseFocus('mod', pm);
    const fi = (safe(() => instFields(), []) || []).findIndex(f => f.k === 'pad');
    if (fi >= 0) {
      mouseFocus('cp', fi);
      const up = ((pc - pcOf(S.prepFocus)) + 12) % 12 <= 6;
      for (let n = 0; n < 12 && pcOf(S.prepFocus) !== pc; n++) mouseBump(up ? 1 : -1, false, false);
    }
    mouseFocus('mod', cm); if (MODULES[cm] && MODULES[cm].slot) mouseFocus('sl', si);
  }
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function ctlHtml(d, k) {
  const K = d.kind;
  const lab = `<span class="ss-l" id="ss-l${k}"></span>`;
  if (K === 'dial') return `<div class="ss-d" id="ss-d${k}"><div class="ss-arc"></div><span class="ss-v" id="ss-v${k}"></span>${lab}</div>`;
  if (K === 'seg') return `<div class="ss-c seg" id="ss-d${k}">${lab}<div class="ss-segs">${optsOf(d.sp).map(x => `<button data-o="${x.k}" id="ss-o${k}_${x.k}">${esc(x.o)}</button>`).join('')}</div></div>`;
  if (K === 'info') return `<div class="ss-c info" id="ss-d${k}"><span class="ss-v" id="ss-v${k}"></span></div>`;
  if (K === 'step') return `<div class="ss-c step" id="ss-d${k}">${lab}<div class="ss-stp"><button data-b="-1">−</button><span class="ss-v" id="ss-v${k}"></span><button data-b="1">+</button></div></div>`;
  return `<div class="ss-c ${K}" id="ss-d${k}">${lab}<button class="ss-pill"><span class="ss-v" id="ss-v${k}"></span>${K === 'menu' ? '<i>▾</i>' : ''}</button></div>`;
}
/* walk an enum to an option through the arrow, one step at a time, so
   skipped options, wraps and the undo point are the engine's own */
function seek(i, target) {
  ST.enter(); mouseFocus(V.kind, i);
  /* as many steps as the list is long — a cap of 48 left MOD's dest (60+
     destinations) three short of voice1·pitch, and unable to get back to 0 */
  const lim = (((V.dials[i] || {}).sp || {}).opts || []).length + 8;
  for (let n = 0; n < lim; n++) {
    const d = view().dials[i]; if (!d) return;
    const cur = Math.round(d.raw); if (cur === target) break;
    mouseBump(target > cur ? 1 : -1, false, false);
    if (Math.round(view().dials[i].raw) === cur) break;      // the end of the list: it will not go further
  }
  V = view();
}
let menuEl = null;
function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
function openMenu(i, anchor) {
  closeMenu();
  const d = V.dials[i], b = anchor.getBoundingClientRect(), cur = Math.round(d.raw);
  menuEl = document.createElement('div'); menuEl.className = 'ss-menu'; menuEl.id = 'ss-menu'; menuEl.style.setProperty('--hue', V.hue);
  menuEl.innerHTML = optsOf(d.sp).map(x => `<button data-o="${x.k}"${x.k === cur ? ' class="on"' : ''}>${esc(x.o)}</button>`).join('');
  document.body.appendChild(menuEl);
  const h = menuEl.offsetHeight, up = b.top - h - 6 > 0;
  menuEl.style.left = Math.min(innerWidth - menuEl.offsetWidth - 8, b.left) + 'px';
  menuEl.style.top = (up ? b.top - h - 6 : b.bottom + 6) + 'px';
  menuEl.addEventListener('pointerdown', e => e.stopPropagation());
  menuEl.addEventListener('click', e => { const o = e.target.closest('[data-o]'); if (!o) return; seek(i, +o.dataset.o); closeMenu(); });
}
addEventListener('pointerdown', e => { if (menuEl && !e.target.closest('.ss-c.menu')) closeMenu(); });
addEventListener('keydown', e => { if (menuEl && e.code === 'Escape') closeMenu(); }, true);
function build(v) {
  closeMenu();
  v.dials.forEach(d => { d.kind = ctlKind(d); });
  EK = v.editing ? edKind(v.rid, v.slot) : null;
  const nD = v.dials.filter(d => d.kind === 'dial').length;
  const ctlHtmlAll = v.dials.map((d, k) => d.kind === 'dial' ? '' : ctlHtml(d, k)).join('');
  const dialHtml = v.dials.map((d, k) => d.kind === 'dial' ? ctlHtml(d, k) : '').join('');
  const paneHtml = v.needPad ? `<div class="ss-pads"><span class="ss-none">a kit edits one pad — play one, or pick it here</span>${v.pads.map(x => `<button data-pad="${x.i}"><b>${x.nn}</b>${x.name && x.name.toUpperCase() !== x.nn.toUpperCase() ? `<span>${esc(x.name)}</span>` : ''}</button>`).join('')}</div>`
    : !v.dials.length ? '<div class="ss-none">nothing to dial here</div>'
    : `<div class="ss-pane">${ctlHtmlAll ? `<div class="ss-ctl">${ctlHtmlAll}</div>` : ''}${dialHtml ? `<div class="ss-dials${nD > 7 ? ' many' : ''}">${dialHtml}</div>` : ''}</div>`;
  cellsEl.innerHTML = v.racks.map((r, i) => `<div class="ss-cell${r.on ? ' wide' : ''}" id="ss-r${i}">`
      + `<div class="ss-ch"><span class="ss-rn">${r.key ? '<i>' + r.key + '</i>' : ''}${r.name}</span>${r.on ? '<span class="ss-row">' + chips(r, i) + '</span>' : ''}</div>`
      + (r.on ? `<div class="ss-body">${EK ? `<div class="ss-ed ed-${EK}" id="ss-ed"></div>` : ''}${paneHtml}</div>`
              : `<div class="ss-list">${rows(r, i)}${r.sum ? `<span class="ss-sum" id="ss-sum${i}"></span>` : ''}${!r.slots.length && !r.sum ? '<span class="ss-sum dim">—</span>' : ''}</div>`)
      + `</div>`).join('');
  cells = v.dials.map((d, i) => ({ el: $('ss-d' + i), arc: null, cur: d.n ?? 0, kind: d.kind }));
  cells.forEach((c, i) => {
    if (!c.el) return;
    const focus = () => { ST.enter(); mouseFocus(V.kind, i); };
    const turnIt = { down: focus, step: (d, e) => mouseBump(d, e.shiftKey, e.altKey) };
    if (c.kind === 'dial') {
      c.arc = c.el.firstChild;
      /* a dial: grab it and it is the focused param, drag or wheel turns it
         through the arrow handler (mouseBump), ⇧ coarse, ⌥ fine */
      ST.dial(c.el, turnIt);
    } else if (c.kind === 'step') {
      ST.dial(c.el.querySelector('.ss-v'), { ...turnIt, px: 14 });
      c.el.querySelectorAll('[data-b]').forEach(b => {
        b.addEventListener('pointerdown', e => e.stopPropagation());
        b.addEventListener('click', e => { e.stopPropagation(); focus(); mouseBump(+b.dataset.b, e.shiftKey, e.altKey); });
      });
    } else if (c.kind === 'seg') {
      c.el.addEventListener('click', e => { const o = e.target.closest('[data-o]'); if (o) { e.stopPropagation(); seek(i, +o.dataset.o); } });
    } else if (c.kind === 'tog') {
      c.el.addEventListener('click', e => { e.stopPropagation(); const os = optsOf(V.dials[i].sp), cur = Math.round(V.dials[i].raw); const nx = os.find(x => x.k !== cur); if (nx) seek(i, nx.k); });
    } else if (c.kind === 'menu') {
      const pill = c.el.querySelector('.ss-pill');
      pill.addEventListener('click', e => { e.stopPropagation(); if (menuEl && menuEl._i === i) { closeMenu(); return; } focus(); openMenu(i, pill); menuEl._i = i; });
      /* the wheel still walks a menu, one option a notch, without opening it */
      c.el.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); c._wh = (c._wh || 0) + e.deltaY; if (Math.abs(c._wh) >= 40) { const d = c._wh < 0 ? 1 : -1; c._wh = 0; focus(); mouseBump(d, false, false); } }, { passive: false });
    }
  });
  if (EK) editor($('ss-ed'));
  /* a pad is picked the way the keyboard picks it: by playing it */
  const pp = cellsEl.querySelector('.ss-pads');
  if (pp) pp.addEventListener('click', e => { const b = e.target.closest('[data-pad]'); if (!b) return; e.stopPropagation(); pickPad(+b.dataset.pad); });
  /* racks and slots are selections: a click goes there */
  v.racks.forEach((r, i) => {
    $('ss-r' + i).addEventListener('click', e => {
      if (e.target.closest('.ss-d,.ss-ed,.ss-c')) return;
      const sEl = e.target.closest('[data-i]');
      ST.enter();
      if (r.mi < 0) { if (sEl) mouseFocus('msl', +sEl.dataset.i); return; }
      mouseFocus('mod', r.mi);
      if (sEl) mouseFocus('sl', +sEl.dataset.i);
    });
  });
  ST.moved();
}

/* ---- the editor's hands: drag a handle and it turns the params it is
   tied to, each through the same arrow the dial uses (focus that param,
   mouseBump), so every move is the engine's own step and undo ---- */
let HANDLES = [], grab = null;
const turn = (lbl, d, e) => {
  const i = V.dials.findIndex(x => x.lbl === lbl); if (i < 0 || !d) return;
  mouseFocus(V.kind, i); mouseBump(d, e.shiftKey, e.altKey);
};
function editor(el) {
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    ST.enter();
    let best = null, bd = 1e9;
    for (const h of HANDLES) { const dd = Math.hypot(h.x - e.clientX, h.y - e.clientY); if (dd < bd) { bd = dd; best = h; } }
    if (!best) return;
    grab = { h: best, x: e.clientX, y: e.clientY, ax: 0, ay: 0 };
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
  });
  el.addEventListener('pointermove', e => {
    if (!grab) {                                  // hover: which handle you would take
      let best = null, bd = 1e9;
      for (const h of HANDLES) { const dd = Math.hypot(h.x - e.clientX, h.y - e.clientY); if (dd < bd) { bd = dd; best = h; } }
      hoverH = best && best.id; return;
    }
    const h = grab.h;
    grab.ax += e.clientX - grab.x; grab.ay += grab.y - e.clientY; grab.x = e.clientX; grab.y = e.clientY;
    if (h.follow) h.follow(e);
    else if (h.x_) { const px = h.xpx || 4; while (Math.abs(grab.ax) >= px) { const d = grab.ax > 0 ? 1 : -1; grab.ax -= d * px; turn(h.x_, h.xinv ? -d : d, e); } }
    if (h.y_) { const px = h.ypx || 4; while (Math.abs(grab.ay) >= px) { const d = grab.ay > 0 ? 1 : -1; grab.ay -= d * px; turn(h.y_, h.yinv ? -d : d, e); } }
  });
  const end = e => { if (!grab) return; grab = null; try { el.releasePointerCapture(e.pointerId); } catch (_) {} };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('pointerleave', () => { if (!grab) hoverH = null; });
  /* the wheel turns the handle under the mouse, along its first axis */
  el.addEventListener('wheel', e => {
    e.preventDefault();
    let best = null, bd = 1e9;
    for (const h of HANDLES) { const dd = Math.hypot(h.x - e.clientX, h.y - e.clientY); if (dd < bd) { bd = dd; best = h; } }
    if (!best) return;
    el._wh = (el._wh || 0) + e.deltaY;
    while (Math.abs(el._wh) >= 30) { const d = el._wh < 0 ? 1 : -1; el._wh += d * 30; turn(best.w_ || best.y_ || best.x_, d, e); }
  }, { passive: false });
}
let hoverH = null;
/* for tools/probe.js `strip`: what the strip believes, read the same way it draws */
ST.stripView = () => view();

ST.texts.push(() => {
  const v = view(); V = v;
  const ek = v.editing ? edKind(v.rid, v.slot) : null;
  const s = (S.mSel ? 'M' : v.pi + ':' + v.editing + ':' + S.curMod + (v.needPad ? ':pad' : '')) + '|' + ek + '|' + v.racks.map(r => r.name + (r.on ? '*' : '') + r.slots.map(x => x.i).join('.')).join(',') + '|' + v.dials.map(d => d.lbl).join(',');
  if (s !== sig) { sig = s; ST.forget('ss-'); build(v); }
  put($('ss-key'), S.mSel ? '0' : String(v.pi));
  host.style.setProperty('--hue', v.hue);
  put($('ss-title'), v.title);
  put($('ss-sub'), v.sub);
  put($('ss-sch'), S.mSel ? 'master' : 'ch ' + v.pi);
  /* in your hands: the focused param, big — or the way in */
  const fd = v.dials[v.foc];
  put($('ss-hl'), !v.editing ? 'not open' : fd ? (v.live ? 'in your hands · ' : 'next · ') + fd.lbl : '');
  put($('ss-hv'), !v.editing ? '↵ return' : fd ? fd.txt : '');
  put($('ss-hint'), v.live ? (EK ? 'drag the picture · ' : '') + '← → walks · ↑↓ turns · esc out' : '↵ return opens it · or click');
  put(host, (v.live ? 'live' : '') + (v.editing ? '' : ' closed'), 'class');
  v.racks.forEach((r, i) => {
    if (r.sum) put($('ss-sum' + i), r.sum);
    r.slots.forEach((sl, j) => {
      const el = $('ss-s' + i + '_' + j);
      put(el, sl.t); put(el, 'ss-slot' + (sl.on ? ' on' : '') + (sl.off ? ' off' : '') + (sl.empty ? ' empty' : ''), 'class');
    });
  });
  v.dials.forEach((d, i) => {
    if ($('ss-v' + i)) put($('ss-v' + i), d.txt);
    put($('ss-l' + i), d.lbl);
    const c = cells[i]; if (!c || !c.el) return;
    const st = (i === v.foc ? (v.live ? ' foc live' : ' foc') : '') + (d.dot ? ' prep' : '');
    if (c.kind === 'dial') put(c.el, 'ss-d' + st + (d.n == null ? ' word' : ''), 'class');
    else {
      put(c.el, 'ss-c ' + c.kind + st + (c.kind === 'tog' && Math.round(d.raw) > 0 ? ' yes' : ''), 'class');
      if (c.kind === 'seg') { const cur = Math.round(d.raw); optsOf(d.sp).forEach(x => put($('ss-o' + i + '_' + x.k), x.k === cur ? 'on' : '', 'class')); }
    }
  });
});

/* ---- measure: the arcs, every slot picture, the editor, the scope ---- */
let R = [], PICS = [], ED = null, SC = null;
ST.measures.push(r => {
  R = cells.map(c => c.arc ? r(c.arc) : null);
  PICS = [];
  if (V) V.racks.forEach((rk, i) => { if (!rk.on) rk.slots.forEach((sl, j) => { const el = $('ss-p' + i + '_' + j); if (el) PICS.push({ B: r(el), rk, sl: rk.objs[sl.i], si: sl.i }); }); });
  const ed = $('ss-ed'); ED = ed ? r(ed) : null;
  /* as many control rows as the pane is tall; the rest flow into columns */
  const ctl = document.querySelector('.ss-ctl');
  /* fold the dials into two rows when one row would make them thinner than a thumb */
  const dl = document.querySelector('.ss-pane .ss-dials');
  if (dl) { const n = dl.children.length, cell = dl.closest('.ss-cell'),
      room = cell.clientWidth - 24 - (document.querySelector('.ss-ed') ? Math.min(420, Math.max(130, cell.clientWidth * 0.34)) + 12 : 0) - (ctl ? ctl.offsetWidth + 8 : 0),
      many = n > 7 || (n > 2 && room / n < 56);
    /* a third row when two would still run off the end — the audio page is
       sixteen dials beside its controls, and at 1280 the last column fell
       out of the rack and its arcs were painted over FILT */
    const rowsN = !many ? 1 : (n > 8 && Math.ceil(n / 2) * 44 > room) ? 3 : 2;
    if (dl.classList.contains('many') !== many) dl.classList.toggle('many', many);
    if (dl.classList.contains('r3') !== (rowsN === 3)) dl.classList.toggle('r3', rowsN === 3);
    if (dl.style.getPropertyValue('--rows') !== String(rowsN)) dl.style.setProperty('--rows', rowsN);
    /* the dials hold their width so the PICTURE gives way first, not them */
    const mw = Math.ceil(n / rowsN) * 44 + 'px'; if (dl.style.minWidth !== mw) dl.style.minWidth = mw; }
  if (ctl) { const h = ctl.parentElement.clientHeight, first = ctl.firstElementChild, rh = first ? first.offsetHeight + 1 : 40; const gr = 'repeat(' + Math.max(1, Math.floor((h + 1) / rh)) + ',max-content)'; if (ctl.style.gridTemplateRows !== gr) ctl.style.gridTemplateRows = gr; }
  SC = r($('ss-scope'));
});

/* ---- draw ---- */
const A0 = Math.PI * 0.75, SW = Math.PI * 1.5;
const inset = (B, p) => ({ x: B.x + p, y: B.y + p, w: B.w - p * 2, h: B.h - p * 2 });
function slotPic(g, B, id, sl, hue, pi, si) {
  const Dw = DR(); if (!sl || !Dw) return;
  if (id === 'osc') Dw.wave(g, B, WAVES[sl.wav | 0], sl.amt, hue, 2);
  else if (id === 'flt' && sl.typ) Dw.curve(g, B, Dw.response(FTW(sl), sl.frq || 1000, sl.q ?? 1, sl.gn || 0, Math.round(sl.pol || 0) === 1), hue, true);
  else if (id === 'mod' && sl.src === 1) Dw.env(g, B, (sl.a ?? 0.01) * tm(sl), (sl.d ?? 0.2) * tm(sl), sl.s ?? 0.6, (sl.r ?? 0.3) * tm(sl), sl.crv, hue, true);
  else if (id === 'mod' && sl.src === 2) Dw.lfo(g, B, LFOW[sl.wav | 0], sl.skw, sl.ph, hue);
  else if (id === 'fx' && fxKind(XTYPES[sl.typ]) === 'dly') Dw.echo(g, B, 0.02 + (sl.p1 ?? 0.3) * 1.3, sl.p2 ?? 0.4, false, sl.mix ?? 0.5, 0, hue);
  else if (id === 'fx' && XTYPES[sl.typ] === 'verb') Dw.tail(g, B, Math.round(sl.rv || 0) === 0 ? vrbSec(sl.p1 ?? 0.5) : 0.2 + (sl.p1 ?? 0.5) * 4.3, sl.p2 ?? 0.5, 0, hue);
  else if (id === 'fx' && fxKind(XTYPES[sl.typ]) === 'sat') Dw.shaper(g, B, safe(() => distCurve(XTYPES[sl.typ] === 'sat' ? Math.round(sl.p3 || 0) + 1 : 1, sl.p1 ?? 0.3), null), hue);
  else if (id === 'ply' && PLYK.has(PTYPES[sl.typ])) Dw.play(g, B, PTYPES[sl.typ], sl, hue, plyX());
  else if (id === 'fx' || id === 'ply') {           // an amount: how much of it is in the sound
    const m = Math.max(0, Math.min(1, sl.mix ?? 1));
    g.fillStyle = '#1A1E27'; g.fillRect(B.x, B.y + B.h / 2 - 1.5, B.w, 3);
    g.fillStyle = hue; g.fillRect(B.x, B.y + B.h / 2 - 1.5, B.w * m, 3);
  }
}
function drawEditor(g, B, v) {
  const Dw = DR(), sl = v.slot, hue = v.hue, an = bus(v.pi);
  HANDLES = [];
  const H = (id, x, y, x_, y_, xpx, ypx, w_) => HANDLES.push({ id, x, y, x_, y_, xpx, ypx, w_ });
  const dot = (h) => { const on = (grab && grab.h.id === h.id) || hoverH === h.id; g.fillStyle = on ? '#FFFFFF' : '#0A0D11'; g.strokeStyle = on ? '#FFFFFF' : hue; g.lineWidth = 2; g.beginPath(); g.arc(h.x, h.y, on ? 7 : 5.5, 0, 6.2832); g.fill(); g.stroke(); };
  g.save(); g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip();
  if (EK === 'flt') {
    Dw.grid(g, B);
    Dw.spectrum(g, B, an, '#8A90A0', 0.35);        // what the channel sounds like now, behind the shape
    const two = Math.round(sl.pol || 0) === 1;
    Dw.curve(g, B, Dw.response(FTW(sl), sl.frq || 1000, sl.q ?? 1, sl.gn || 0, two), hue, true);
    const x = Dw.freqX(B, sl.frq || 1000), shelf = /peaking|shelf/.test(FTW(sl));
    const y = shelf ? Dw.dbY(B, sl.gn || 0) : Dw.dbY(B, Math.min(24, 20 * Math.log10(Math.max(1, sl.q || 1))));
    H('f', x, y, 'freq', shelf ? 'gain' : 'reso', 3, shelf ? 6 : 5);
    /* the cutoff follows the pointer: step (the engine's own step) until the
       curve's corner sits under it, so the handle never runs ahead of you */
    HANDLES[0].follow = e => {
      const tgt = Dw.xFreq(B, e.clientX);
      for (let n = 0; n < 48; n++) {
        const f0 = V.slot.frq || 1000, up = f0 < tgt;
        turn('freq', up ? 1 : -1, e);
        const f1 = V.slot.frq || 1000;
        if (f1 === f0 || (up ? f1 >= tgt : f1 <= tgt)) { if (Math.abs(Math.log(f1 / tgt)) > Math.abs(Math.log(f0 / tgt))) turn('freq', up ? -1 : 1, e); break; }
      }
      const py = grab.ay; grab.ay = 0;
      const px = 5; let acc = py; while (Math.abs(acc) >= px) { const d = acc > 0 ? 1 : -1; acc -= d * px; turn(shelf ? 'gain' : 'reso', d, e); }
      grab.ay = acc;
    };
  } else if (EK === 'env') {
    const P = Dw.env(g, B, (sl.a ?? 0.01) * tm(sl), (sl.d ?? 0.2) * tm(sl), sl.s ?? 0.6, (sl.r ?? 0.3) * tm(sl), sl.crv, hue, true);
    H('a', P.A.x, P.A.y, 'atk', null, 4); H('d', P.D.x, P.D.y, 'dec', 'sus', 4, 3); H('r', P.R.x, P.R.y - 4, 'rel', null, 4);
  } else if (EK === 'lfo') {
    const free = !sl.syn, t = free ? AC.currentTime * (sl.rate || 1) : null;
    Dw.lfo(g, B, LFOW[sl.wav | 0], sl.skw, sl.ph, hue, t);
    H('l', B.x + B.w * 0.5, B.y + B.h * 0.5, free ? 'rate' : 'div', 'skew', 6, 4);
  } else if (EK === 'comp') {
    const L = live(v.pi, v.si), cp = L && L.cp;
    const lim = XTYPES[sl.typ] === 'limit';
    const thr = cp ? cp.threshold.value : lim ? -30 + (sl.p1 ?? 0.5) * 30 : -60 + (sl.p1 ?? 0.5) * 60, ratio = cp ? cp.ratio.value : lim ? 20 : 1 + (sl.p2 ?? 0.3) * 19, knee = cp ? cp.knee.value : lim ? 0 : 6;
    const pk = an ? peakDb(an) : null;
    const p = Dw.comp(g, inset(B, 4), thr, ratio, knee, hue, pk, cp ? cp.reduction : 0);
    const lb = XTYPES[sl.typ] === 'comp';
    H('c', p.x, p.y, lb ? 'thresh' : 'ceil', lb ? 'ratio' : null, 4, 5);
    if (cp) {                                       // gain reduction, live, down from the top
      const gr = Math.min(24, -cp.reduction), bx = B.x + B.w - 10;
      g.fillStyle = '#1A1E27'; g.fillRect(bx, B.y + 4, 5, B.h - 8);
      g.fillStyle = '#FFB547'; g.fillRect(bx, B.y + 4, 5, (B.h - 8) * gr / 24);
      g.fillStyle = '#FFB547'; g.font = '500 10px ui-monospace,monospace'; g.textAlign = 'right';
      g.fillText('GR ' + gr.toFixed(1), bx - 4, B.y + 14); g.textAlign = 'left';
    }
  } else if (EK === 'dly') {
    const sec = 0.02 + (sl.p1 ?? 0.3) * 1.3, pong = Math.round(sl.p3 || 0) >= 2;
    const p = Dw.echo(g, B, sec, sl.p2 ?? 0.4, pong, sl.mix ?? 0.5, sl.p5 || 0, hue);
    H('t', p.x, p.y, 'time', 'fdbk', 4, 6);
  } else if (EK === 'verb') {
    const sec = Math.round(sl.rv || 0) === 0 ? vrbSec(sl.p1 ?? 0.5) : 0.2 + (sl.p1 ?? 0.5) * 4.3;
    const p = Dw.tail(g, B, sec, sl.p2 ?? 0.5, (sl.p5 || 0) * 0.2, hue);
    H('p', p.pre.x, p.pre.y, 'pre', null, 4); H('e', p.end.x, p.end.y, 'size', 'damp', 4, 3); HANDLES[1].yinv = true;
  } else if (EK === 'sat') {
    const isSat = XTYPES[sl.typ] === 'sat', curve = safe(() => distCurve(isSat ? Math.round(sl.p3 || 0) + 1 : 1, sl.p1 ?? 0.3), null);
    const p = Dw.shaper(g, B, curve, hue, an ? peakAmp(an) : null);
    H('s', p.x, p.y, null, 'drive', 0, 3);
  } else if (EK === 'swp') {
    const t = XTYPES[sl.typ], hz = dialNum('rate', 1), dep = t === 'fla' ? (sl.p2 ?? 0.5) : (sl.p2 ?? 0.5);
    const p = Dw.sweep(g, B, hz, dep, hue, AC.currentTime, t === 'trm');
    H('w', p.x, p.y, 'rate', t === 'fla' ? 'fdbk' : 'depth', 5, 3);
  } else if (EK === 'gate') {
    const h = ring(an ? peakAmp(an) / 0.5 : 0);
    const p = Dw.history(g, B, h.buf, h.at, hue, (sl.p1 ?? 0.3) * 0.25 / 0.5, '#2A2F3A');
    if (p) H('g', p.x, p.y, null, 'thresh', 0, 3);
  } else if (EK === 'duck') {
    const fch = Math.round(dialNum('follow', 1)), fan = bus(fch), amt = sl.p2 ?? 0.5;
    const lv = fan ? Math.min(1, peakAmp(fan) * 2) : 0, h = ring(lv);
    Dw.history(g, B, h.buf, h.at, '#3A404D');
    /* the gain this channel is given: one minus the follower times the amount */
    g.strokeStyle = hue; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < h.buf.length; i++) { const v = h.buf[(h.at + i) % h.buf.length], gn = 1 - amt * v, x = B.x + i / (h.buf.length - 1) * B.w, y = B.y + 4 + (1 - gn) * (B.h - 8); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    g.fillStyle = '#8A90A0'; g.font = '500 10px ui-monospace,monospace'; g.fillText('follows ch ' + fch, B.x + 8, B.y + 14);
    H('k', B.x + B.w - 14, B.y + 4 + amt * (B.h - 8), 'rel', 'amt', 5, 3); HANDLES[0].yinv = true;
  } else if (EK === 'uni') {
    const p = Dw.unison(g, B, sl.uni, sl.sprd || 0, sl.wide ?? 0.5, hue);
    H('u', p.x, p.y, 'wide', 'sprd', 4, 4, 'uni');
  } else if (EK === 'ply') {
    const pt = PTYPES[sl.typ], p = Dw.play(g, B, pt, sl, hue, plyX()), hd = PLYH[pt];
    if (p && hd) { H('y', p.x, p.y, hd[0], hd[1], hd[2], hd[3], hd[4]); HANDLES[0].xinv = !!hd[5]; HANDLES[0].yinv = !!hd[6]; }
  } else if (EK === 'osc') {
    Dw.trace(g, B, an, '#8A90A066', 3);             // the channel, live, behind its op
    Dw.wave(g, B, WAVES[sl.wav | 0], sl.amt, hue, 2);
    H('o', B.x + B.w * 0.25, B.y + B.h / 2 - B.h / 2 * 0.9 * Math.max(0.06, Math.min(1, sl.amt)), null, 'level', 0, 3);
  }
  for (const h of HANDLES) dot(h);
  g.restore();
}
const ampBuf = new WeakMap();
function peakAmp(an) {
  let t = ampBuf.get(an); if (!t) { t = new Float32Array(an.fftSize); ampBuf.set(an, t); }
  an.getFloatTimeDomainData(t); let p = 0; for (let i = 0; i < t.length; i++) p = Math.max(p, Math.abs(t[i]));
  return p;
}
/* a rolling level history for the gate and the ducker, one sample a frame */
const RING = { buf: new Float32Array(120), at: 0 };
function ring(v) { RING.buf[RING.at] = Math.min(1, v); RING.at = (RING.at + 1) % RING.buf.length; return RING; }
const pkBuf = new WeakMap();
function peakDb(an) {
  let t = pkBuf.get(an); if (!t) { t = new Float32Array(an.fftSize); pkBuf.set(an, t); }
  an.getFloatTimeDomainData(t); let p = 0; for (let i = 0; i < t.length; i++) p = Math.max(p, Math.abs(t[i]));
  return p > 0 ? 20 * Math.log10(p) : null;
}
let pkHold = 0;
ST.draws.push(g => {
  if (!V) return;
  const hue = V.hue;
  /* the open rack's dials */
  V.dials.forEach((d, i) => {
    const B = R[i], c = cells[i]; if (!B || !c || !c.el.isConnected || d.n == null || B.w < 8) return;
    c.cur += (d.n - c.cur) * 0.35;
    if (Math.abs(d.n - c.cur) < 0.001) c.cur = d.n;
    const foc = i === V.foc, lv = foc && V.live;
    const cx = B.x + B.w / 2, cy = B.y + B.h / 2 + 2, rad = Math.min(B.w, B.h) / 2 - 4;
    g.lineCap = 'round';
    g.lineWidth = lv ? 5 : 4;
    g.strokeStyle = '#1A1E27';
    g.beginPath(); g.arc(cx, cy, rad, A0, A0 + SW); g.stroke();
    const from = d.bi ? A0 + SW / 2 : A0, to = A0 + SW * c.cur;
    g.strokeStyle = lv ? hue : foc ? hue + 'CC' : hue + '88';
    if (lv) { g.shadowColor = hue; g.shadowBlur = 14; }
    g.beginPath(); g.arc(cx, cy, rad, Math.min(from, to), Math.max(from, to) + 0.0001); g.stroke();
    g.shadowBlur = 0;
    g.fillStyle = lv ? '#FFFFFF' : '#C3C8D4';
    g.beginPath(); g.arc(cx + Math.cos(to) * rad, cy + Math.sin(to) * rad, lv ? 3.5 : 2.5, 0, 6.2832); g.fill();
  });
  g.lineCap = 'butt';
  /* every other rack's slots, drawn small */
  for (const P of PICS) if (P.B.w > 8) slotPic(g, P.B, P.rk.id, P.sl, hue + 'CC', V.pi, P.si);
  /* the editor */
  if (ED && EK && V.slot && ED.w > 20) drawEditor(g, ED, V);
  /* the channel, live: its trace over its spectrum */
  if (SC && SC.w > 20 && typeof engine !== 'undefined') {
    const an = bus(V.pi ?? S.curPreset);
    const Dw = DR(); if (!Dw || !an) return;
    Dw.spectrum(g, SC, an, hue, 0.55);
    const pk = Dw.trace(g, SC, an, '#E8EAF0', 1.5);
    pkHold = Math.max(pk, pkHold * 0.96);
    const db = pkHold > 0.0005 ? 20 * Math.log10(pkHold) : -Infinity;
    put($('ss-pk'), isFinite(db) ? db.toFixed(1) + ' dB' : '—');
  }
});
})();
