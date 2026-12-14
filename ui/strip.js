"use strict";
/* =====================================================================
   TEN · Studio — the channel strip, as CARDS (Gad, 2026-12-14: "i dont like
   that things collapse and expand, and move so much … ideally you would see
   everything that is active open and touchable, and if there are more stuff
   can do side scrolling").

     every rack     a GROUP: its name down the side, a card per active slot,
                    and a + at the end that opens a new one (addSlotHere)
     every card     the slot's picture (an editor you drag, where it has one)
                    and ALL its controls, always — a × takes it out
                    (removeSlotHere). Nothing widens, nothing folds: a card's
                    size is a function of its params, never of the cursor.
     the cursor     only LIGHTS a card; when the keyboard walks off-screen
                    the strip slides the card into view
     PRST           is not in the strip: it is the top of the left panel,
                    built here (same controls) into #sp-prst

   The rule is unchanged: the mouse never writes engine state. A control
   first moves the engine's cursor to its card (mouseFocus mod/sl/msl), then
   focuses its param and turns it through the arrow (mouseBump) — the key's
   own path, step and undo. Lists come from the engine's own tables, so the
   strip cannot disagree with what the arrows walk.
   ===================================================================== */
(function(){
const ST = window.STUDIO, put = ST.put, HUE = ST.HUE;
const host = document.getElementById('st-strip');
host.className = ''; host.textContent = '';
host.innerHTML = `<div class="ss-top"><span class="ss-key" id="ss-key"></span><b id="ss-title"></b><span class="ss-sub" id="ss-sub"></span>
  <span class="ss-racks" id="ss-racks"></span><span class="ss-hand"><span id="ss-hl"></span><b id="ss-hv"></b></span></div>
  <div class="ss-cells" id="ss-cells"></div>`;
const cellsEl = document.getElementById('ss-cells');
const $ = id => document.getElementById(id);

/* ---- reading the engine ---- */
const safe = (f, d) => { try { return f(); } catch (_) { return d; } };
const RACKS = () => MODULES.map((M, mi) => ({ M, mi })).filter(x => x.M.id);
const PRSI = () => MODULES.findIndex(M => M.prs);
/* the cloud's defaults for a key a take was saved without — the old face's GDEF2 */
const GDEF = { pos: 0, spray: 0.05, size: 0.12, dens: 20, semis: 0, jit: 0, shape: 0.5, rev: 0.1, width: 0.5, scan: 1, gain: 0.8, fade: 0.06, flow: 0.5, dif: 0, live: 0, frz: 0, fb: 0, pmode: 0 };
const INFO = new Set(['ainfo', 'kinfo', 'ginfo']);

function norm(spec, v) {
  if (!spec || typeof v !== 'number' || !isFinite(v)) return null;
  if (spec.type === 'enum') { const n = (spec.opts || []).length; return n > 1 ? Math.max(0, Math.min(1, Math.round(v) / (n - 1))) : null; }
  const lo = spec.min, hi = spec.max;
  if (typeof lo !== 'number' || typeof hi !== 'number' || hi <= lo) return Math.max(0, Math.min(1, v));
  let t = (v - lo) / (hi - lo);
  if ((spec.type === 'freq' || spec.type === 'time') && lo > 0) t = Math.log(v / lo) / Math.log(hi / lo);
  else if (spec.type === 'time') t = Math.sqrt(Math.max(0, t));
  return Math.max(0, Math.min(1, t));
}
const dOf = (sp, v, extra) => Object.assign({ sp, raw: v, lbl: sp.lbl, txt: safe(() => fmtVal(sp, v), '—'), n: norm(sp, v), bi: sp.min < 0 }, extra || {});

/* ---- what a slot IS, for its picture ---- */
const PLYK = new Set(['chord', 'arp', 'grv', 'euc', 'chc', 'vel', 'rndp', 'hmnz', 'flam', 'rtc', 'len', 'cyc', 'spry']);
const fxKind = t => ({ comp: 'comp', limit: 'comp', dly: 'dly', verb: 'verb', sat: 'sat', drv: 'sat', phase: 'swp', fla: 'swp', pha: 'swp', trm: 'swp', gate: 'gate', duck: 'duck' })[t] || null;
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
/* each play type's handle: x / y params, px per step, what the wheel turns, x/y inverted */
const PLYH = { chord: ['inv', 'sprd', 18, 18, 'chord'], arp: ['div', 'oct', 14, 14, 'mode'], grv: [null, 'amt', 0, 3, 'src'],
  euc: ['hits', null, 10, 0, 'hits'], chc: [null, 'chance', 0, 3], vel: [null, 'amt', 0, 3], rndp: [null, 'amt', 0, 3], hmnz: [null, 'range', 0, 2],
  flam: ['gap', 'level', 3, 3, 'hits', true], rtc: ['divs', 'fade', 12, 4, 'bnce', false, true], len: ['length', null, 4, 0, 'add'], cyc: ['gate', null, 4, 0],
  spry: ['dens', 'sprd', 4, 5, 'chaos'] };
const plyX = () => ({ chordShape, GROOVES, ARPDIVB, grvTyp: S.grv ? S.grv.typ : 0, t: T.playing ? ((posNow() % 4) + 4) % 4 / 4 : null });
const FTW = sl => (typeof FTYPE_W !== 'undefined' && FTYPE_W[sl.typ]) || 'bandpass';
const tm = sl => (sl.tmul ?? 100) / 100;
const bus = pi => pi === 0 ? engine.mAn : engine.buses[pi] && engine.buses[pi].an;
const live = (pi, si) => { const b = pi ? engine.buses[pi] : null; return b && b.fxLive && b.fxLive[si]; };

/* ---- THE MODEL: every group and card, from the engine, every text tick ---- */
function model() {
  const out = { title: '', sub: '', hue: '#8CF0D2', groups: [], prst: null, live: S.layer >= 2, pi: 0, editing: false };
  if (S.mSel) {
    out.title = 'Master'; out.sub = 'the whole mix'; out.hue = HUE[0]; out.editing = true; out.master = true;
    const ms = S.master || [], cur = S.mSlot | 0;
    const g = { key: 'M', name: 'MASTER FX', mi: -1, cards: [], add: true };
    ms.forEach((sl, si) => {
      if (!(sl && sl.typ) && si !== cur) return;
      const specs = safe(() => FX_P(sl).concat([SP('route', 'rt', 'enum', { opts: ['mstr', 'send'] })]), []);
      g.cards.push({ key: 'm' + si, master: true, mi: -1, si, rid: 'fx', slot: sl, kind: 'mpr', pi: 0,
        title: sl && sl.typ ? XTYPES[sl.typ] : 'empty', rm: !!(sl && sl.typ),
        on: S.layer >= 2 && si === cur, foc: S.mParam | 0,
        dials: specs.map(sp => dOf(sp, (sp.get ? sp.get(sl) : sl[sp.key]) ?? 0)) });
    });
    out.groups.push(g);
    return out;
  }
  const pi = S.layer >= 2 ? S.editSnd : S.curPreset, pre = S.presets[pi];
  out.pi = pi; out.editing = pi === S.editSnd;
  if (!pre) return out;
  out.title = pre.name || 'Ch ' + pi; out.hue = HUE[pi] || out.hue;
  out.sub = 'ch ' + pi + ' · ' + safe(() => engineName(pre), '');
  const ed = out.editing, kit = safe(() => isKit(pre), false), noPad = kit && S.prepFocus == null;
  const onRack = mi => ed && S.layer >= 2 && S.curMod === mi;
  /* PRST, for the left panel: the engine's own instFields, which read the
     edited channel — so only while this IS the edited channel */
  const pm = PRSI();
  if (pm >= 0) {
    out.prst = { key: 'p', mi: pm, si: -1, rid: 'prs', kind: 'cp', pi, prst: true, on: onRack(pm), foc: S.curParam | 0, dials: [] };
    if (ed) out.prst.dials = (safe(() => instFields(), []) || []).map(fd => {
      if (fd.spec) { const v = safe(() => fd.spec.get ? fd.spec.get(pre.vox) : pre.vox[fd.spec.key], 0); return dOf(fd.spec, v, { lbl: fd.k }); }
      return { lbl: fd.k, txt: String(safe(() => fd.v(), '')), n: null, info: INFO.has(fd.k) };
    });
  }
  for (const { M, mi } of RACKS()) {
    if (M.prs) continue;
    const g = { key: M.id, name: M.name, k: M.k, mi, cards: [], add: !!M.slot, on: onRack(mi) };
    out.groups.push(g);
    const base = { mi, rid: M.id, pi };
    /* a procedural channel's OSC is its model's eight code params, an audio
       channel's is the audio page — the arrows there go to codeAction /
       audAction by curParam, and the operators are not played at all */
    if (M.id === 'osc' && safe(() => isCodeCh(pi), false)) {
      g.add = false;
      const cp = pre.cp || [1, 1, 1, 0.5, 0, 0, 0.5, 0.3];
      g.cards.push(Object.assign({ key: 'code', si: -1, kind: 'cp', title: pre.pmodel || 'model', on: onRack(mi), foc: S.curParam | 0,
        dials: ed ? (safe(() => CODEF(), []) || []).map((sp, i) => dOf(sp, cp[i] ?? 0, { bi: false })) : [], closed: !ed }, base));
      continue;
    }
    if (M.id === 'osc' && safe(() => isAudioCh(pi) || isGranCh(pi), false)) {
      g.add = false;
      const gr = pre.gr || {}, au = pre.au || {};
      g.cards.push(Object.assign({ key: 'aud', si: -1, kind: 'cp', title: 'take', on: onRack(mi), foc: S.curParam | 0, wide: true,
        dials: ed ? (safe(() => AUDPAGE(), []) || []).map(sp => { const st = sp.st === 'gr' ? gr : au;
          return dOf(sp, safe(() => sp.get ? sp.get(st) : st[sp.key] ?? (sp.st === 'gr' ? GDEF[sp.key] : AUDDEF[sp.key] ?? 0), 0)); }) : [], closed: !ed }, base));
      continue;
    }
    /* a KIT edits one pad at a time: until one is picked, its racks have
       nothing to edit — the pads stand in for OSC, the rest wait */
    if (noPad && M.id !== 'fx') {
      g.add = false;
      if (M.id === 'osc') g.cards.push(Object.assign({ key: 'pads', si: -1, kind: 'cp', title: 'pick a pad', pads: Array.from({ length: 12 }, (_, i) => ({ i, nn: NN[i], name: safe(() => (pre.kit && pre.kit[i] && pre.kit[i].name) || '', '') })), dials: [] }, base));
      else g.wait = true;
      continue;
    }
    const fv = safe(() => flatView(mi), !!M.flat);
    if (M.flat) {
      const sl = pre[M.id] || null;
      const specs = safe(() => paramsFor(mi, null), []) || [];
      g.cards.push(Object.assign({ key: M.id, si: -1, slot: sl, kind: fv ? 'cp' : 'slot', title: M.name.toLowerCase(), on: onRack(mi),
        foc: fv ? (S.curParam | 0) : (S.slotParam | 0),
        dials: specs.map(sp => { const pd = safe(() => prepDisp(pre, mi, -1, sp), { v: 0, dot: false }); return dOf(sp, pd.v, { dot: pd.dot, txt: (pd.dot ? '• ' : '') + safe(() => fmtVal(sp, pd.v), '—') }); }) }, base));
      continue;
    }
    if (!M.slot) continue;
    const rk = safe(() => modHolder(pre, M.id)[M.id], []) || [];
    rk.forEach((sl, si) => {
      const t = safe(() => M.abbr(sl), '?'), here = onRack(mi) && si === S.curSlot;
      if (t === '···' && !here) return;
      const specs = safe(() => paramsFor(mi, sl), []) || [];
      g.cards.push(Object.assign({ key: M.id + si, si, slot: sl, kind: fv ? 'cp' : 'slot', title: t === '···' ? 'new' : t, rm: t !== '···', off: !!(sl && sl.off),
        on: here, foc: fv ? (S.curParam | 0) : (S.slotParam | 0),
        dials: specs.map(sp => { const pd = safe(() => prepDisp(pre, mi, si, sp), { v: 0, dot: false }); return dOf(sp, pd.v, { dot: pd.dot, txt: (pd.dot ? '• ' : '') + safe(() => fmtVal(sp, pd.v), '—') }); }) }, base));
    });
  }
  return out;
}
const allCards = v => (v.prst ? [v.prst] : []).concat(...v.groups.map(g => g.cards));

/* ---- WHAT EACH PARAM GETS. A dial for an amount you sweep; two choices a
   toggle, a few a row of buttons, a long list a menu, a count a stepper. ---- */
const optsOf = sp => (sp.opts || []).map((o, k) => ({ o: String(o), k })).filter(x => !(sp.skip && sp.skip.has && sp.skip.has(x.k)));
function ctlKind(d) {
  const sp = d.sp;
  if (d.info) return 'info';
  if (!sp) return 'step';
  if (sp.type === 'enum') {
    const os = optsOf(sp);
    if (os.length <= 2) return 'tog';
    if (os.length <= 4 && os.every(x => x.o.length <= 7)) return 'seg';
    return 'menu';
  }
  if (sp.type === 'lin' && (sp.step || 0) >= 1 && isFinite(sp.min) && isFinite(sp.max) && (sp.max - sp.min) / sp.step <= 32) return 'step';
  return 'dial';
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ID = (c, s) => 'ss-' + c.key + '-' + s;
function ctlHtml(c, d, k) {
  const K = d.kind, id = s => ID(c, s + k);
  const lab = `<span class="ss-l" id="${id('l')}"></span>`;
  if (K === 'dial') return `<div class="ss-d" id="${id('d')}"><div class="ss-arc"></div><span class="ss-v" id="${id('v')}"></span>${lab}</div>`;
  if (K === 'info') return `<div class="ss-c info" id="${id('d')}"><span class="ss-v" id="${id('v')}"></span></div>`;
  if (K === 'seg') return `<div class="ss-c seg" id="${id('d')}">${lab}<div class="ss-segs">${optsOf(d.sp).map(x => `<button data-o="${x.k}" id="${id('o')}_${x.k}">${esc(x.o)}</button>`).join('')}</div></div>`;
  if (K === 'step') return `<div class="ss-c step" id="${id('d')}">${lab}<div class="ss-stp"><button data-b="-1">−</button><span class="ss-v" id="${id('v')}"></span><button data-b="1">+</button></div></div>`;
  return `<div class="ss-c ${K}" id="${id('d')}">${lab}<button class="ss-pill"><span class="ss-v" id="${id('v')}"></span>${K === 'menu' ? '<i>▾</i>' : ''}</button></div>`;
}

/* ---- moving the engine's cursor to a card: the click's first job ---- */
function goCard(c) {
  ST.enter();
  if (c.master) { if (!S.mSel) return; if ((S.mSlot | 0) !== c.si) mouseFocus('msl', c.si); return; }
  if (S.curMod !== c.mi) mouseFocus('mod', c.mi);
  if (c.si >= 0 && S.curSlot !== c.si) mouseFocus('sl', c.si);
}
const focusP = (c, i) => { goCard(c); mouseFocus(c.kind, i); };
/* the card's dials as the engine has them NOW (after a step), by key */
const fresh = c => allCards(model()).find(x => x.key === c.key) || c;
/* walk an enum to an option through the arrow, one step at a time, so
   skipped options, wraps and the undo point are the engine's own */
function seek(c, i, target) {
  focusP(c, i);
  const lim = (((c.dials[i] || {}).sp || {}).opts || []).length + 8;
  for (let n = 0; n < lim; n++) {
    const d = fresh(c).dials[i]; if (!d) return;
    const cur = Math.round(d.raw); if (cur === target) break;
    mouseBump(target > cur ? 1 : -1, false, false);
    const d2 = fresh(c).dials[i]; if (!d2 || Math.round(d2.raw) === cur) break;   // the end of the list
  }
}
let menuEl = null;
function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
function openMenu(c, i, anchor) {
  closeMenu();
  const d = c.dials[i], b = anchor.getBoundingClientRect(), cur = Math.round(d.raw);
  menuEl = document.createElement('div'); menuEl.className = 'ss-menu'; menuEl.id = 'ss-menu'; menuEl.style.setProperty('--hue', V.hue);
  menuEl.innerHTML = optsOf(d.sp).map(x => `<button data-o="${x.k}"${x.k === cur ? ' class="on"' : ''}>${esc(x.o)}</button>`).join('');
  document.body.appendChild(menuEl);
  const h = menuEl.offsetHeight, up = b.top - h - 6 > 0;
  menuEl.style.left = Math.min(innerWidth - menuEl.offsetWidth - 8, b.left) + 'px';
  menuEl.style.top = (up ? b.top - h - 6 : b.bottom + 6) + 'px';
  menuEl.addEventListener('pointerdown', e => e.stopPropagation());
  menuEl.addEventListener('click', e => { const o = e.target.closest('[data-o]'); if (!o) return; seek(c, i, +o.dataset.o); closeMenu(); });
  menuEl._k = c.key + i;
}
addEventListener('pointerdown', e => { if (menuEl && !e.target.closest('.ss-c.menu')) closeMenu(); });
addEventListener('keydown', e => { if (menuEl && e.code === 'Escape') closeMenu(); }, true);

/* PICK A KIT PAD. The keyboard picks one by playing it, so the first pick
   plays a note — any note key: which pad a key lands on depends on the
   octave and the scale, and working that out here would be a second copy of
   the keyboard. Then PRST's own `pad` field steps to the pad you clicked. */
function pickPad(pc) {
  ST.enter();
  const cm = S.curMod, si = S.curSlot;
  if (S.prepFocus == null) {
    const full = safe(() => kbFull(), false), c = (full ? KBSEQ : Object.keys(NOTEKEYS_PIANO))[0];
    if (c) ST.tap(c);
    if (S.prepFocus == null) { flash('play a pad on the keyboard to pick it'); return; }
  }
  const pm = PRSI();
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
/* + and ×: the keys' own functions, from the card's own place */
function addTo(g) {
  ST.enter();
  if (g.mi < 0) { if (S.mSel) addSlotHere(); return; }
  if (S.curMod !== g.mi) mouseFocus('mod', g.mi);
  const last = g.cards.length ? g.cards[g.cards.length - 1].si : -1;
  if (last >= 0) mouseFocus('sl', last);        // the new one goes after the last, not after the first
  addSlotHere();
}
function removeCard(c) { goCard(c); removeSlotHere(); }

/* ---- DOM, rebuilt only when the SHAPE changes: which cards, their params,
   their picture. Values are written on change; the arcs and pictures are
   on the canvas, eased toward the value every frame ---- */
let sig = '', V = null, CARDS = [], lastOn = '';
/* picOnly: VOICE beside PRST in the Sound panel — PRST already carries the
   voice fields, so there it is the unison picture alone */
/* ---- ONE PARAM AT A TIME (Gad, 2026-12-14: "make the visual bigger and
   put only one param at a time with LR nav between the params … type dest
   and route might be better to be on top of the slot card"). A rack card is:
     its HEAD    every choice (type, wave, dest, src, mode…) and the route,
                 as small pills on top — they say what the slot IS
     its PICTURE big; a card with none draws the shown param as a big dial
     its PARAM   one amount, ‹ › walking the rest, dots for where you are.
   The lit card shows the param the engine's cursor is on; every other card
   keeps the one it last showed. ---- */
const HEADLBL = new Set(['route', 'dest', 'src', 'type']);
const isHead = d => d.kind === 'tog' || d.kind === 'seg' || d.kind === 'menu' || d.kind === 'info' || HEADLBL.has(d.lbl);
const coreOf = c => c.dials.map((d, i) => isHead(d) ? -1 : i).filter(i => i >= 0);
const SHOW = new Map();                  // card key → the param it shows
const oneOf = c => !c.prst && !c.pads && !c.closed;
function cardHtml(c, picOnly) {
  c.dials.forEach(d => { d.kind = ctlKind(d); });
  c.ek = c.slot ? edKind(c.rid, c.slot) : null;
  const hd = `<div class="sc-h"><span class="sc-t" id="${ID(c, 't')}"></span>${c.rm ? `<button class="sc-x" title="remove this slot (undo brings it back)">×</button>` : ''}</div>`;
  if (picOnly && c.ek) return `<div class="sc pic-only" id="${ID(c, 'c')}">${hd}<i class="sc-pic" id="${ID(c, 'p')}"></i></div>`;
  if (oneOf(c) && c.dials.length) {
    const core = coreOf(c), head = c.dials.map((d, k) => isHead(d) ? ctlHtml(c, d, k) : '').join('');
    return `<div class="sc one${c.ek ? '' : ' nopic'}${c.wide ? ' wide' : ''}" id="${ID(c, 'c')}">${hd}`
      + (head ? `<div class="sc-hd">${head}</div>` : '')
      + (c.ek ? `<i class="sc-pic" id="${ID(c, 'p')}"></i>` : '')
      + (core.length ? `<div class="sc-q"><button class="sc-nav" data-n="-1" title="previous param">‹</button><div class="sc-qb" id="${ID(c, 'q')}"></div><button class="sc-nav" data-n="1" title="next param">›</button></div>`
        + `<div class="sc-dots" id="${ID(c, 'dots')}">${core.map(k => `<i data-k="${k}"></i>`).join('')}</div>` : '')
      + `</div>`;
  }
  const ctl = c.dials.map((d, k) => d.kind === 'dial' ? '' : ctlHtml(c, d, k)).join('') + c.dials.map((d, k) => d.kind === 'dial' ? ctlHtml(c, d, k) : '').join('');
  const body = c.pads ? `<div class="ss-pads">${c.pads.map(x => `<button data-pad="${x.i}"><b>${x.nn}</b>${x.name && x.name.toUpperCase() !== x.nn.toUpperCase() ? `<span>${esc(x.name)}</span>` : ''}</button>`).join('')}</div>`
    : c.closed ? '<div class="ss-none">↵ return opens it</div>'
    : c.dials.length ? `<div class="sc-ctl" style="--r:${c.ek ? 2 : 3}">${ctl}</div>` : '<div class="ss-none">nothing to set</div>';
  return `<div class="sc${c.wide ? ' wide' : ''}" id="${ID(c, 'c')}">${hd}`
    + (c.ek ? `<i class="sc-pic" id="${ID(c, 'p')}"></i>` : '') + body + `</div>`;
}
/* one control's gestures — the same for a pill on top, the shown param, or
   a control in a full card */
function wireCell(c, i, cel) {
  const d = c.dials[i];
  const cell = { el: cel, arc: null, cur: d.n ?? 0, kind: d.kind };
  const turnIt = { down: () => focusP(c, i), step: (dd, e) => mouseBump(dd, e.shiftKey, e.altKey) };
  if (d.kind === 'dial') { cell.arc = cel.firstChild; ST.dial(cel, turnIt); }
  else if (d.kind === 'step') {
    ST.dial(cel.querySelector('.ss-v'), { ...turnIt, px: 14 });
    cel.querySelectorAll('[data-b]').forEach(b => {
      b.addEventListener('pointerdown', e => e.stopPropagation());
      b.addEventListener('click', e => { e.stopPropagation(); focusP(c, i); mouseBump(+b.dataset.b, e.shiftKey, e.altKey); });
    });
  } else if (d.kind === 'seg') {
    cel.addEventListener('click', e => { const o = e.target.closest('[data-o]'); if (o) { e.stopPropagation(); seek(c, i, +o.dataset.o); } });
  } else if (d.kind === 'tog') {
    cel.addEventListener('click', e => { e.stopPropagation(); const dd = c.dials[i], os = optsOf(dd.sp), cur = Math.round(dd.raw); const nx = os.find(q => q.k !== cur); if (nx) seek(c, i, nx.k); });
  } else if (d.kind === 'menu') {
    const pill = cel.querySelector('.ss-pill');
    pill.addEventListener('click', e => { e.stopPropagation(); if (menuEl && menuEl._k === c.key + i) { closeMenu(); return; } focusP(c, i); openMenu(c, i, pill); });
    /* the wheel walks a menu one option a notch, without opening it */
    cel.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); cell._wh = (cell._wh || 0) + e.deltaY; if (Math.abs(cell._wh) >= 40) { const dd = cell._wh < 0 ? 1 : -1; cell._wh = 0; focusP(c, i); mouseBump(dd, false, false); } }, { passive: false });
  }
  return cell;
}
/* put param k in the card's one slot (rebuilds only that box) */
function showParam(c, k) {
  const box = $(ID(c, 'q')); if (!box) return;
  if (c.shown === k && box.firstChild) return;
  c.shown = k; SHOW.set(c.key, k);
  const d = c.dials[k]; if (!d) { box.innerHTML = ''; return; }
  d.kind = ctlKind(d);
  box.innerHTML = ctlHtml(c, d, k);
  c.cells = c.cells || [];
  c.cells.forEach((x, j) => { if (x && coreOf(c).includes(j)) c.cells[j] = null; });
  const cel = $(ID(c, 'd' + k)); if (cel) c.cells[k] = wireCell(c, k, cel);
  ST.moved();
}
function wireCard(c) {
  const el = $(ID(c, 'c')); if (!el) return;
  c.el = el; c.base = el.className;
  const x = el.querySelector('.sc-x');
  if (x) x.addEventListener('click', e => { e.stopPropagation(); removeCard(c); });
  /* a click on the card's own face (not a control) goes there */
  el.addEventListener('click', e => { if (e.target.closest('.ss-c,.ss-d,.sc-x,.sc-pic,[data-pad],.sc-nav,.sc-dots')) return; goCard(c); });
  const pp = el.querySelector('.ss-pads');
  if (pp) pp.addEventListener('click', e => { const b = e.target.closest('[data-pad]'); if (!b) return; e.stopPropagation(); pickPad(+b.dataset.pad); });
  c.cells = c.dials.map((d, i) => { const cel = $(ID(c, 'd' + i)); return cel ? wireCell(c, i, cel) : null; });
  if (el.classList.contains('one')) {
    const core = coreOf(c);
    /* ‹ › walk the amounts, and move the ENGINE's cursor there too, so the
       arrows and the mouse are always on the same param */
    el.querySelectorAll('.sc-nav').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const cur = core.indexOf(c.shown), nx = core[(Math.max(0, cur) + +b.dataset.n + core.length) % core.length];
      SHOW.set(c.key, nx); focusP(c, nx); showParam(c, nx);
    }));
    const dots = $(ID(c, 'dots'));
    if (dots) dots.addEventListener('click', e => { const t = e.target.closest('[data-k]'); if (!t) return; e.stopPropagation(); const k = +t.dataset.k; SHOW.set(c.key, k); focusP(c, k); showParam(c, k); });
    c.shown = -1;
    const k0 = SHOW.has(c.key) && core.includes(SHOW.get(c.key)) ? SHOW.get(c.key) : core[0];
    if (k0 != null) showParam(c, k0);
  }
  const pic = $(ID(c, 'p')); if (pic) editor(pic, c);
}
function build(v) {
  closeMenu();
  const sl = cellsEl.scrollLeft;
  /* PRST and VOICE live in the left column's Sound panel; the side columns
     are hidden on a narrow screen, and then both ride in the strip, so
     neither is ever out of reach */
  const ph = $('sp-prst-b'), side = !!(ph && ph.offsetParent);
  const vg = v.groups.find(g => g.key === 'vox');
  const shown = v.groups.map((g, gi) => ({ g, gi })).filter(x => !(side && x.g === vg));
  const pg = v.prst && !side ? `<div class="sg${v.prst.on ? ' on' : ''}" id="ss-gp">${v.editing ? cardHtml(v.prst) : '<div class="sc wait"><div class="ss-none">—</div></div>'}</div>` : '';
  cellsEl.innerHTML = pg + shown.map(({ g, gi }) => `<div class="sg${g.on ? ' on' : ''}" id="ss-g${gi}">`
    + g.cards.map(c => cardHtml(c)).join('')
    + (g.wait ? '<div class="sc wait"><div class="ss-none">pick a pad first</div></div>' : '')
    + (!g.cards.length && g.add ? `<button class="sc sg-add" data-g="${gi}">+ ${esc(g.name.toLowerCase())}</button>` : '')
    + (!g.cards.length && !g.add && !g.wait ? '<div class="sc wait"><div class="ss-none">—</div></div>' : '')
    + `</div>`).join('');
  /* the bar above: every rack by name, a click goes there, its + adds a slot */
  $('ss-racks').innerHTML = (pg ? `<span class="ss-rk" data-j="p" id="ss-rkp"><i>1</i>PRST</span>` : '')
    + shown.map(({ g, gi }) => `<span class="ss-rk" data-j="${gi}" id="ss-rk${gi}">${g.k ? '<i>' + g.k + '</i>' : ''}${esc(g.name)}${g.add ? `<button class="ss-rk-add" data-g="${gi}" title="add a ${esc(g.name.toLowerCase())} slot">+</button>` : ''}</span>`).join('');
  if (ph) ph.innerHTML = !side ? '' : v.prst ? (v.editing ? cardHtml(v.prst) + (vg && vg.cards[0] ? cardHtml(vg.cards[0], true) : '') : '<div class="ss-none">↵ return opens this channel</div>') : '';
  CARDS = allCards(v);
  CARDS.forEach(c => { c.side = side && (c.prst || c.rid === 'vox'); });
  CARDS.forEach(wireCard);
  document.querySelectorAll('.ss-rk-add,.sg-add').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); addTo(V.groups[+b.dataset.g]); }));
  $('ss-racks').querySelectorAll('.ss-rk').forEach(r => r.addEventListener('click', () => {
    const j = r.dataset.j, el = j === 'p' ? $('ss-gp') : $('ss-g' + j);
    if (el) cellsEl.scrollTo({ left: el.offsetLeft - 12, behavior: 'smooth' });
    const g = j === 'p' ? null : V.groups[+j], c = j === 'p' ? V.prst : g && g.cards[0];
    if (c && !c.pads) goCard(fresh(c)); else if (g && g.mi >= 0) { ST.enter(); mouseFocus('mod', g.mi); }
  }));
  cellsEl.scrollLeft = sl;
  lastOn = '';            // a rebuild may have moved the lit card: bring it back into view
  ST.moved();
}
/* the strip scrolls sideways: a trackpad swipe, ⇧wheel, or the plain wheel
   anywhere that is not a control (a dial's own wheel turns the dial — it
   claims the event first) */
cellsEl.addEventListener('wheel', e => {
  if (e.defaultPrevented) return;
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (!d) return;
  e.preventDefault(); cellsEl.scrollLeft += d;
}, { passive: false });
cellsEl.addEventListener('scroll', () => ST.moved(), { passive: true });

/* ---- the editor's hands: drag a handle and it turns the params it is
   tied to, each through the same arrow the dial uses ---- */
let grab = null, hoverH = null;
const turn = (c, lbl, d, e) => {
  const i = c.dials.findIndex(x => x.lbl === lbl); if (i < 0 || !d) return;
  focusP(c, i); mouseBump(d, e.shiftKey, e.altKey);
};
const nearest = (c, e) => { let best = null, bd = 1e9; for (const h of (c.H || [])) { const dd = Math.hypot(h.x - e.clientX, h.y - e.clientY); if (dd < bd) { bd = dd; best = h; } } return best; };
function editor(el, c) {
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    goCard(c);
    const best = nearest(c, e); if (!best) return;
    grab = { c, h: best, x: e.clientX, y: e.clientY, ax: 0, ay: 0 };
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
  });
  el.addEventListener('pointermove', e => {
    if (!grab) { const b = nearest(c, e); hoverH = b && c.key + b.id; return; }
    const h = grab.h;
    grab.ax += e.clientX - grab.x; grab.ay += grab.y - e.clientY; grab.x = e.clientX; grab.y = e.clientY;
    if (h.follow) h.follow(e);
    else if (h.x_) { const px = h.xpx || 4; while (Math.abs(grab.ax) >= px) { const d = grab.ax > 0 ? 1 : -1; grab.ax -= d * px; turn(c, h.x_, h.xinv ? -d : d, e); } }
    if (h.y_) { const px = h.ypx || 4; while (Math.abs(grab.ay) >= px) { const d = grab.ay > 0 ? 1 : -1; grab.ay -= d * px; turn(c, h.y_, h.yinv ? -d : d, e); } }
  });
  const end = e => { if (!grab) return; grab = null; try { el.releasePointerCapture(e.pointerId); } catch (_) {} };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('pointerleave', () => { if (!grab) hoverH = null; });
  el.addEventListener('wheel', e => {
    e.preventDefault();
    const best = nearest(c, e); if (!best) return;
    el._wh = (el._wh || 0) + e.deltaY;
    while (Math.abs(el._wh) >= 30) { const d = el._wh < 0 ? 1 : -1; el._wh += d * 30; turn(c, best.w_ || best.y_ || best.x_, d, e); }
  }, { passive: false });
}

/* ---- text, ≤30 Hz ---- */
ST.texts.push(() => {
  const v = model(); V = v;
  const cs = allCards(v);
  cs.forEach(c => { c.dials.forEach(d => { d.kind = ctlKind(d); }); c.ek = c.slot ? edKind(c.rid, c.slot) : null; });
  const s = (v.master ? 'M' : v.pi + ':' + v.editing) + '|' + v.groups.map(g => g.key + (g.add ? '+' : '') + (g.wait ? 'w' : '') + ':' + g.cards.map(c => c.key + '/' + c.ek + '/' + (c.pads ? 'P' : '') + (c.closed ? 'C' : '') + (c.rm ? 'x' : '') + c.dials.map(d => d.lbl + d.kind).join(',')).join(';')).join('|')
    + '|' + (v.prst ? v.prst.dials.map(d => d.lbl + d.kind).join(',') + v.editing : '') + '|' + (() => { const e = $('sp-prst-b'); return !!(e && e.offsetParent); })();
  if (s !== sig) { sig = s; ST.forget('ss-'); build(v); }
  else {
    /* same shape: carry the fresh values into the wired cards */
    CARDS.forEach((c, i) => { const n = cs[i]; if (!n) return; c.dials = n.dials; c.slot = n.slot; c.on = n.on; c.foc = n.foc; c.title = n.title; c.off = n.off; });
  }
  {
    for (const c of CARDS) if (c.el && c.el.classList.contains('one') && c.on && coreOf(c).includes(c.foc) && c.foc !== c.shown) showParam(c, c.foc);
  }
  put($('ss-key'), v.master ? '0' : String(v.pi));
  host.style.setProperty('--hue', v.hue);
  const ph = $('sp-prst-b'); if (ph) ph.style.setProperty('--hue', v.hue);
  put($('ss-title'), v.title);
  put($('ss-sub'), v.sub);
  const onC = CARDS.find(c => c.on);
  const fd = onC && onC.dials[onC.foc];
  put($('ss-hl'), !v.editing ? 'not open' : fd ? (v.live ? 'in your hands · ' : 'next · ') + fd.lbl : '');
  put($('ss-hv'), !v.editing ? '↵ return' : fd ? fd.txt : '');
  put(host, (v.live ? 'live' : '') + (v.editing ? '' : ' closed'), 'class');
  if (v.prst) put($('ss-rkp'), 'ss-rk' + (v.prst.on ? ' on' : ''), 'class');
  v.groups.forEach((g, gi) => { put($('ss-g' + gi), 'sg' + (g.on ? ' on' : ''), 'class'); put($('ss-rk' + gi), 'ss-rk' + (g.on ? ' on' : ''), 'class'); });
  for (const c of CARDS) {
    put($(ID(c, 'c')), (c.base || 'sc') + (c.on ? ' on' : '') + (c.off ? ' off' : '') + (c.prst ? ' prst' : ''), 'class');
    const dots = c.el && c.el.classList.contains('one') && $(ID(c, 'dots'));
    if (dots) for (const t of dots.children) put(t, +t.dataset.k === c.shown ? (c.on && c.foc === c.shown && v.live ? 'on live' : 'on') : '', 'class');
    put($(ID(c, 't')), c.title || '');
    c.dials.forEach((d, i) => {
      const vEl = $(ID(c, 'v' + i)); if (vEl) put(vEl, d.txt);
      put($(ID(c, 'l' + i)), d.lbl);
      const cell = c.cells && c.cells[i]; if (!cell) return;
      const st = (c.on && i === c.foc ? (v.live ? ' foc live' : ' foc') : '') + (d.dot ? ' prep' : '');
      if (cell.kind === 'dial') put(cell.el, 'ss-d' + st + (d.n == null ? ' word' : ''), 'class');
      else {
        put(cell.el, 'ss-c ' + cell.kind + st + (cell.kind === 'tog' && Math.round(d.raw) > 0 ? ' yes' : ''), 'class');
        if (cell.kind === 'seg') { const cur = Math.round(d.raw); optsOf(d.sp).forEach(x => put($(ID(c, 'o' + i) + '_' + x.k), x.k === cur ? 'on' : '', 'class')); }
      }
    });
  }
  /* the keyboard walked somewhere off-screen: slide the card into view —
   only when the lit card CHANGES, so a scroll you made is left alone */
  const onKey = onC ? onC.key : '';
  if (onKey !== lastOn) { lastOn = onKey; if (onC && onC.el && cellsEl.contains(onC.el)) { const a = onC.el.offsetLeft, b = a + onC.el.offsetWidth, L = cellsEl.scrollLeft, W = cellsEl.clientWidth;
    if (a < L) cellsEl.scrollTo({ left: a - 24, behavior: 'smooth' }); else if (b > L + W) cellsEl.scrollTo({ left: b - W + 24, behavior: 'smooth' }); } }
});
/* for tools/probe.js `strip`: what the strip believes, read the way it draws */
ST.stripView = () => model();
ST.stripCards = () => CARDS;

/* ---- measure: arcs and pictures, and the box each is clipped to ---- */
let CLIP = null, PCLIP = null, SC = null, pkHold = 0;
ST.measures.push(r => {
  const sc = $('sp-chs-b'); SC = sc ? r(sc) : null;
  CLIP = r(cellsEl);
  const ph = $('sp-prst-b'); PCLIP = ph ? r(ph) : null;
  for (const c of CARDS) {
    c.R = (c.cells || []).map(cell => cell && cell.arc ? r(cell.arc) : null);
    const p = $(ID(c, 'p')); c.PB = p ? r(p) : null;
  }
});

/* ---- draw ---- */
const A0 = Math.PI * 0.75, SW = Math.PI * 1.5;
const inset = (B, p) => ({ x: B.x + p, y: B.y + p, w: B.w - p * 2, h: B.h - p * 2 });
const dialNum = (c, lbl, d) => { const x = c.dials.find(q => q.lbl === lbl); const n = x && parseFloat(String(x.txt).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : d; };
function drawEditor(g, B, c) {
  const Dw = ST.draw, sl = c.slot, hue = V.hue, an = bus(c.pi), EK = c.ek;
  if (!Dw || !sl) return;
  const H0 = []; c.H = H0;
  const H = (id, x, y, x_, y_, xpx, ypx, w_) => { const h = { id, x, y, x_, y_, xpx, ypx, w_ }; H0.push(h); return h; };
  const dot = h => { const on = (grab && grab.c === c && grab.h.id === h.id) || hoverH === c.key + h.id; g.fillStyle = on ? '#FFFFFF' : '#0A0D11'; g.strokeStyle = on ? '#FFFFFF' : hue; g.lineWidth = 2; g.beginPath(); g.arc(h.x, h.y, on ? 6 : 4.5, 0, 6.2832); g.fill(); g.stroke(); };
  g.save(); g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip();
  if (EK === 'flt') {
    Dw.grid(g, B);
    if (c.on) Dw.spectrum(g, B, an, '#8A90A0', 0.35);
    const two = Math.round(sl.pol || 0) === 1;
    Dw.curve(g, B, Dw.response(FTW(sl), sl.frq || 1000, sl.q ?? 1, sl.gn || 0, two), hue, true);
    const x = Dw.freqX(B, sl.frq || 1000), shelf = /peaking|shelf/.test(FTW(sl));
    const y = shelf ? Dw.dbY(B, sl.gn || 0) : Dw.dbY(B, Math.min(24, 20 * Math.log10(Math.max(1, sl.q || 1))));
    const h = H('f', x, y, 'freq', shelf ? 'gain' : 'reso', 3, shelf ? 6 : 5);
    /* the cutoff follows the pointer: step until the corner sits under it */
    h.follow = e => {
      const tgt = Dw.xFreq(B, e.clientX);
      for (let n = 0; n < 48; n++) {
        const f0 = c.slot.frq || 1000, up = f0 < tgt;
        turn(c, 'freq', up ? 1 : -1, e);
        const f1 = c.slot.frq || 1000;
        if (f1 === f0 || (up ? f1 >= tgt : f1 <= tgt)) { if (Math.abs(Math.log(f1 / tgt)) > Math.abs(Math.log(f0 / tgt))) turn(c, 'freq', up ? -1 : 1, e); break; }
      }
      let acc = grab.ay; grab.ay = 0;
      while (Math.abs(acc) >= 5) { const d = acc > 0 ? 1 : -1; acc -= d * 5; turn(c, shelf ? 'gain' : 'reso', d, e); }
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
    const L = live(c.pi, c.si), cp = L && L.cp, lim = XTYPES[sl.typ] === 'limit';
    const thr = cp ? cp.threshold.value : lim ? -30 + (sl.p1 ?? 0.5) * 30 : -60 + (sl.p1 ?? 0.5) * 60, ratio = cp ? cp.ratio.value : lim ? 20 : 1 + (sl.p2 ?? 0.3) * 19, knee = cp ? cp.knee.value : lim ? 0 : 6;
    const pk = an ? peakDb(an) : null;
    const p = Dw.comp(g, inset(B, 3), thr, ratio, knee, hue, pk, cp ? cp.reduction : 0);
    const lb = XTYPES[sl.typ] === 'comp';
    H('c', p.x, p.y, lb ? 'thresh' : 'ceil', lb ? 'ratio' : null, 4, 5);
    if (cp) { const gr = Math.min(24, -cp.reduction), bx = B.x + B.w - 7; g.fillStyle = '#1A1E27'; g.fillRect(bx, B.y + 3, 4, B.h - 6); g.fillStyle = '#FFB547'; g.fillRect(bx, B.y + 3, 4, (B.h - 6) * gr / 24); }
  } else if (EK === 'dly') {
    const sec = 0.02 + (sl.p1 ?? 0.3) * 1.3, pong = Math.round(sl.p3 || 0) >= 2;
    const p = Dw.echo(g, B, sec, sl.p2 ?? 0.4, pong, sl.mix ?? 0.5, sl.p5 || 0, hue);
    H('t', p.x, p.y, 'time', 'fdbk', 4, 6);
  } else if (EK === 'verb') {
    const sec = Math.round(sl.rv || 0) === 0 ? vrbSec(sl.p1 ?? 0.5) : 0.2 + (sl.p1 ?? 0.5) * 4.3;
    const p = Dw.tail(g, B, sec, sl.p2 ?? 0.5, (sl.p5 || 0) * 0.2, hue);
    H('p', p.pre.x, p.pre.y, 'pre', null, 4); const e2 = H('e', p.end.x, p.end.y, 'size', 'damp', 4, 3); e2.yinv = true;
  } else if (EK === 'sat') {
    const isSat = XTYPES[sl.typ] === 'sat', curve = safe(() => distCurve(isSat ? Math.round(sl.p3 || 0) + 1 : 1, sl.p1 ?? 0.3), null);
    const p = Dw.shaper(g, B, curve, hue, an && c.on ? peakAmp(an) : null);
    H('s', p.x, p.y, null, 'drive', 0, 3);
  } else if (EK === 'swp') {
    const t = XTYPES[sl.typ], hz = dialNum(c, 'rate', 1), dep = sl.p2 ?? 0.5;
    const p = Dw.sweep(g, B, hz, dep, hue, AC.currentTime, t === 'trm');
    H('w', p.x, p.y, 'rate', t === 'fla' ? 'fdbk' : 'depth', 5, 3);
  } else if (EK === 'gate') {
    const h = ring(c, an ? peakAmp(an) / 0.5 : 0);
    const p = Dw.history(g, B, h.buf, h.at, hue, (sl.p1 ?? 0.3) * 0.25 / 0.5, '#2A2F3A');
    if (p) H('g', p.x, p.y, null, 'thresh', 0, 3);
  } else if (EK === 'duck') {
    const fch = Math.round(dialNum(c, 'follow', 1)), fan = bus(fch), amt = sl.p2 ?? 0.5;
    const lv = fan ? Math.min(1, peakAmp(fan) * 2) : 0, h = ring(c, lv);
    Dw.history(g, B, h.buf, h.at, '#3A404D');
    g.strokeStyle = hue; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < h.buf.length; i++) { const v = h.buf[(h.at + i) % h.buf.length], gn = 1 - amt * v, x = B.x + i / (h.buf.length - 1) * B.w, y = B.y + 3 + (1 - gn) * (B.h - 6); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    const k = H('k', B.x + B.w - 10, B.y + 3 + amt * (B.h - 6), 'rel', 'amt', 5, 3); k.yinv = true;
  } else if (EK === 'uni') {
    const p = Dw.unison(g, B, sl.uni, sl.sprd || 0, sl.wide ?? 0.5, hue);
    H('u', p.x, p.y, 'wide', 'sprd', 4, 4, 'uni');
  } else if (EK === 'ply') {
    const pt = PTYPES[sl.typ], p = Dw.play(g, B, pt, sl, hue, plyX()), hd = PLYH[pt];
    if (p && hd) { const h = H('y', p.x, p.y, hd[0], hd[1], hd[2], hd[3], hd[4]); h.xinv = !!hd[5]; h.yinv = !!hd[6]; }
  } else if (EK === 'osc') {
    if (c.on) Dw.trace(g, B, an, '#8A90A066', 3);
    Dw.wave(g, B, WAVES[sl.wav | 0], sl.amt, hue, 2);
    H('o', B.x + B.w * 0.25, B.y + B.h / 2 - B.h / 2 * 0.9 * Math.max(0.06, Math.min(1, sl.amt)), null, 'level', 0, 3);
  }
  for (const h of H0) dot(h);
  g.restore();
}
const ampBuf = new WeakMap();
function peakAmp(an) {
  let t = ampBuf.get(an); if (!t) { t = new Float32Array(an.fftSize); ampBuf.set(an, t); }
  an.getFloatTimeDomainData(t); let p = 0; for (let i = 0; i < t.length; i++) p = Math.max(p, Math.abs(t[i]));
  return p;
}
/* a rolling level history for the gate and the ducker, one sample a frame, per card */
function ring(c, v) { const R = c.ring || (c.ring = { buf: new Float32Array(120), at: 0 }); R.buf[R.at] = Math.min(1, v); R.at = (R.at + 1) % R.buf.length; return R; }
function peakDb(an) { const p = peakAmp(an); return p > 0 ? 20 * Math.log10(p) : null; }
const clipTo = (g, B) => { g.save(); g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip(); };
ST.draws.push(g => {
  if (!V) return;
  const hue = V.hue;
  for (const c of CARDS) {
    const box = c.side ? PCLIP : CLIP; if (!box) continue;
    clipTo(g, box);
    (c.cells || []).forEach((cell, i) => {
      const B = c.R && c.R[i], d = c.dials[i];
      if (!B || !cell || !d || d.n == null || B.w < 8) return;
      if (B.x + B.w < box.x || B.x > box.x + box.w) return;
      cell.cur += (d.n - cell.cur) * 0.35;
      if (Math.abs(d.n - cell.cur) < 0.001) cell.cur = d.n;
      const foc = c.on && i === c.foc, lv = foc && V.live;
      const cx = B.x + B.w / 2, cy = B.y + B.h / 2, rad = Math.min(B.w, B.h) / 2 - 3;
      if (rad < 3) return;
      g.lineCap = 'round'; g.lineWidth = lv ? 4 : 3;
      g.strokeStyle = '#1A1E27';
      g.beginPath(); g.arc(cx, cy, rad, A0, A0 + SW); g.stroke();
      const from = d.bi ? A0 + SW / 2 : A0, to = A0 + SW * cell.cur;
      g.strokeStyle = lv ? hue : foc ? hue + 'CC' : hue + '88';
      if (lv) { g.shadowColor = hue; g.shadowBlur = 12; }
      g.beginPath(); g.arc(cx, cy, rad, Math.min(from, to), Math.max(from, to) + 0.0001); g.stroke();
      g.shadowBlur = 0;
      g.fillStyle = lv ? '#FFFFFF' : '#C3C8D4';
      g.beginPath(); g.arc(cx + Math.cos(to) * rad, cy + Math.sin(to) * rad, lv ? 3 : 2, 0, 6.2832); g.fill();
    });
    g.lineCap = 'butt';
    if (c.PB && c.ek && c.PB.w > 20 && c.PB.x + c.PB.w > box.x && c.PB.x < box.x + box.w) drawEditor(g, c.PB, c);
    g.restore();
  }
  /* the channel, live, at the top of the right column: its trace over its
     spectrum, after its FX — the master's when the master is open */
  const Dw = ST.draw;
  if (SC && SC.w > 20 && SC.h > 20 && Dw && typeof engine !== 'undefined') {
    const an = bus(V.master ? 0 : V.pi), B = inset(SC, 6);
    if (an) {
      Dw.spectrum(g, B, an, hue, 0.55);
      const pk = Dw.trace(g, B, an, '#E8EAF0', 1.5);
      pkHold = Math.max(pk || 0, pkHold * 0.96);
    }
  }
});
ST.texts.push(() => {
  if (!V) return;
  const db = pkHold > 0.0005 ? 20 * Math.log10(pkHold) : -Infinity;
  put($('sp-chs-sub'), (V.master ? 'master' : 'ch ' + V.pi) + ' · ' + (isFinite(db) ? db.toFixed(1) + ' dB' : '—'));
  const p = $('sp-chs'); if (p) p.style.setProperty('--hue', V.hue);
  const q = $('sp-prst'); if (q) q.style.setProperty('--hue', V.hue);
  put($('sp-prst-sub'), V.master ? '' : V.title);
});
})();
