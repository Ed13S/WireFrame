/* Touch / iPad support: two-finger pan + pinch zoom on both views, long-press = right-click, bigger tap targets (CSS). */
(() => {
  const A = window.App, S = A.S, svgs = ['#svg', '#bsvg'].map(q => document.querySelector(q)).filter(Boolean);
  const T = new Map(); let g = null, lp = null;
  const view = () => A.mode === 'build' ? A.BV.view : S.view, apply = () => A.mode === 'build' ? A.bapply && A.bapply() : A.applyView();
  const svgOf = e => svgs.find(s => s.contains(e.target));
  const dist = () => { const a = [...T.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1; }, mid = () => { const a = [...T.values()]; return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }; };
  /* tap or drag over a pin: show its name above the finger (there is no hover on touch) */
  let lastTouch = 0, hideT = null; const pt0 = A.pinTip;
  A.pinTip = (txt, x, y) => { if (Date.now() - lastTouch < 4000) { pt0(txt, x, y - 54); clearTimeout(hideT); if (txt) hideT = setTimeout(() => pt0(null, 0, 0), 2600); } else pt0(txt, x, y); };
  const probe = (sv, x, y) => { const r = sv.getBoundingClientRect(), v = view(), gx = (x - r.left - v.tx) / v.sc, gy = (y - r.top - v.ty) / v.sc, tol = Math.max(.7, 14 / v.sc); let hit = null, bd = 1e9;
    const nm = (inst, n) => { const d = A.def(inst.def) || {}, p = (d.pins || []).find(q => String(q.n) === String(n)) || {}; return (inst.ref || d.name || '') + ' pin ' + n + (p.name && p.name !== String(n) ? ' · ' + p.name : ''); };
    if (A.mode === 'build') A.B.insts().forEach(it => A.B.legPos(it).forEach(l => { const dd = Math.hypot(l.x - gx, l.y - gy); if (dd < tol && dd < bd) { bd = dd; hit = nm(it, l.pin); } }));
    else A.nets().forEach(n => n.pins.concat(n.powerPins).forEach(p => { const dd = Math.hypot(p.x - gx, p.y - gy); if (dd < tol && dd < bd) { bd = dd; hit = nm(p.inst, p.n); } }));
    A.pinTip(hit, x, y); };
  const clearLP = () => { if (lp) { clearTimeout(lp.t); lp = null; } };
  document.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || e._wf) return; const sv = svgOf(e); if (!sv) return;
    T.set(e.pointerId, { x: e.clientX, y: e.clientY, sv }); lastTouch = Date.now(); if (T.size === 1) probe(sv, e.clientX, e.clientY);
    if (T.size === 1) { clearLP(); lp = { id: e.pointerId, x: e.clientX, y: e.clientY, t: setTimeout(() => { if (!lp || T.size !== 1) return; const x = lp.x, y = lp.y; lp = null; const ev = new PointerEvent('pointerup', { pointerId: e.pointerId, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }); ev._wf = true; sv.dispatchEvent(ev); sv.dispatchEvent(new MouseEvent('contextmenu', { clientX: x, clientY: y, bubbles: true, cancelable: true, button: 2 })); }, 550) }; }
    if (T.size === 2) { clearLP(); const first = [...T.entries()][0]; const up = new PointerEvent('pointerup', { pointerId: first[0], pointerType: 'touch', clientX: first[1].x, clientY: first[1].y, bubbles: true }); up._wf = true; first[1].sv.dispatchEvent(up);
      const v = view(), m = mid(); g = { d0: dist(), m0: m, sc: v.sc, tx: v.tx, ty: v.ty }; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  document.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || e._wf || !T.has(e.pointerId)) return; const t = T.get(e.pointerId); t.x = e.clientX; t.y = e.clientY; lastTouch = Date.now();
    if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 9) clearLP();
    if (g && T.size >= 2) { e.stopImmediatePropagation(); const v = view(), r = t.sv.getBoundingClientRect(), m = mid(), k = Math.max(.2, Math.min(8, dist() / g.d0)), lim = A.mode === 'build' ? [4, 80] : [1.2, 40], ns = Math.max(lim[0], Math.min(lim[1], g.sc * k)), kk = ns / g.sc;
      const mx0 = g.m0.x - r.left, my0 = g.m0.y - r.top; v.sc = ns; v.tx = (m.x - r.left) - (mx0 - g.tx) * kk; v.ty = (m.y - r.top) - (my0 - g.ty) * kk; apply(); } }, true);
  const end = e => { if (e.pointerType !== 'touch' || e._wf) return; const had = g; T.delete(e.pointerId); clearLP(); if (had) { e.stopImmediatePropagation(); if (T.size < 2) g = null; if (!T.size) g = null; } };
  document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => { if (svgOf(e)) e.preventDefault(); }, true);
})();
