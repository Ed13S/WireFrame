/* Guided coach: overlays arrows + rings on the real screen, one small step at a time, and moves on by itself when you do it. */
(() => {
  const A = window.App, S = A.S, $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NS = 'http://www.w3.org/2000/svg', svgEl = $('#svg');
  const SYM = { '+9V': 'V9', '+5V': 'V5', '+12V': 'V12', '+3V3': 'V33', '+3.3V': 'V33', 'VCC': 'VCC', 'GND': 'GND', 'VEE': 'VEE', '-12V': 'VNEG12' };
  const WHAT = {
    R: 'A resistor holds back the electric current, like a narrow part of a pipe. Without it most parts would get too much current and burn out.',
    LED: 'An LED is a tiny light. Current only flows one way through it: in at the flat-sided end marked A (anode), out at K (cathode).',
    SW: 'A switch opens and closes the circuit. Closed = current can flow. Open = it stops.',
    SW_PUSH: 'A push button only connects while you hold it down.',
    C: 'A capacitor stores a little electric charge, like a tiny rechargeable battery that fills and empties very fast.', CP: 'A capacitor stores electric charge. This type has a + and a − side, so it must go the right way round.',
    Q_NPN: 'A transistor is an electronic switch. A tiny current into the Base (B) lets a big current flow from Collector (C) to Emitter (E).',
    POT: 'A potentiometer is a knob-controlled resistor. The middle pin (wiper) gives you any voltage between the two ends.',
    LDR: 'An LDR is a light-sensitive resistor: bright light = low resistance, dark = high resistance.',
    NE555: 'The 555 is a timer chip. With a few resistors and a capacitor it makes a steady on-off pulse (a clock).',
    LM358: 'An op-amp compares or amplifies voltages. It has a + input, a − input and an output.',
    RELAY: 'A relay is a switch worked by an electromagnet, so a small circuit can switch a separate bigger one.',
    LAMP: 'A lamp lights up when current flows through it.', BUZZER: 'A buzzer makes a sound when current flows through it.', MOTOR: 'A motor spins when current flows through it.',
    D: 'A diode only lets current flow one way, from anode (A) to cathode (K, the end with the stripe).',
    BRIDGE: 'A bridge rectifier is four diodes in one package. It turns AC (back-and-forth) into DC (one direction). The two ~ pins take the AC in.',
    TRANSFORMER: 'A transformer changes AC voltage up or down using two coils of wire.', VAC: 'An AC source: the voltage swings positive and negative many times each second, like mains power.',
    SCOPE: 'An oscilloscope draws a graph of voltage against time, so you can see waves.', VM: 'A voltmeter shows the voltage across a part.', AM: 'An ammeter shows the current flowing through a wire.',
    SEG7: 'A 7-segment display is seven small LEDs shaped like an 8. Light the right ones to make a number.'
  };
  const clone = o => JSON.parse(JSON.stringify(o)), name = d => (A.def(d) || {}).name || d;
  let G = null, tick = null, ov = null, card = null;

  const toClient = (x, y) => { const r = svgEl.getBoundingClientRect(), v = S.view; return { x: r.left + v.tx + x * v.sc, y: r.top + v.ty + y * v.sc }; };
  const mapParts = lesson => { const cnt = {}, out = {}; lesson.spec.parts.forEach(sp => { const k = cnt[sp.part] = (cnt[sp.part] || 0); cnt[sp.part]++; const l = A.doc.parts.filter(p => p.def === sp.part); if (l[k]) out[sp.ref] = l[k]; }); return out; };
  const pinPos = (inst, n) => { for (const nt of A.nets()) for (const p of nt.pins.concat(nt.powerPins)) if (p.inst === inst && String(p.n) === String(n)) return { x: p.x, y: p.y }; return null; };
  const netOf = (inst, n) => { const L = A.nets(); for (let i = 0; i < L.length; i++) if (L[i].pins.concat(L[i].powerPins).some(p => p.inst === inst && String(p.n) === String(n))) return i; return -1; };
  const sp2 = k => { const i = k.lastIndexOf('.'); return [k.slice(0, i), k.slice(i + 1)]; };
  const pinLabel = (lesson, M, k) => { const [r, n] = sp2(k), inst = M[r], d = inst && A.def(inst.def), pn = d && (d.pins || []).find(p => String(p.n) === String(n)); return (inst ? inst.ref : r) + ' pin ' + n + (pn && pn.name && pn.name !== String(n) ? ' (' + pn.name + ')' : ''); };

  /* the finished circuit's layout, so we know where to point */
  async function layoutOf(lesson) { const n = lesson.spec.parts.length, mcu = lesson.spec.parts.some(p => A.isMCU && A.isMCU({ def: p.part })), cols = mcu ? Math.min(3, n) : Math.min(4, n), cw = mcu ? 46 : 32, rh = mcu ? 40 : 24, out = { c: {}, box: null }; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    lesson.spec.parts.forEach((p, i) => { const x = 50 + (i % cols) * cw, y = 40 + Math.floor(i / cols) * rh; out.c[p.ref] = { x, y }; x0 = Math.min(x0, x - 14); y0 = Math.min(y0, y - 14); x1 = Math.max(x1, x + 14); y1 = Math.max(y1, y + 14); });
    out.box = { x0, y0, x1, y1 }; return out; }

  function fitTo(box) { const r = svgEl.getBoundingClientRect(); if (!box || box.x1 < box.x0) return A.fit(); const resv = r.width > 900 ? 380 : 0, uw = r.width - resv, w = box.x1 - box.x0 + 16, h = box.y1 - box.y0 + 16, sc = Math.max(5, Math.min(14, Math.min(uw / w, (r.height - 170) / h))), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2; S.view = { sc, tx: uw / 2 - cx * sc, ty: (r.height - 170) / 2 - cy * sc }; A.applyView(); }

  const libTarget = def => { if (G.libFor !== def) { G.libFor = def; A.libOpen && A.libOpen(true); } const q = $('#q'); const want = name(def); if (q.value !== want && !$('.pi[data-id="' + def + '"]')) { q.value = want; q.dispatchEvent(new Event('input')); }
    if (!document.body.classList.contains('libopen')) return $('#bAdd');
    let el = $('.pi[data-id="' + def + '"]'); if (!el) { q.value = def; q.dispatchEvent(new Event('input')); el = $('.pi[data-id="' + def + '"]'); }
    if (el) { if (G.scrolled !== def) { G.scrolled = def; el.scrollIntoView({ block: 'center' }); } return el; } return q; };

  function buildSteps(lesson, lay) { const st = [], M = () => mapParts(lesson), seen = {};
    st.push({ title: lesson.title, text: () => `<b>Goal:</b> ${esc(lesson.goal)}<br>` + (lesson.physics ? `<div class="sci"><b>The science</b><br>${lesson.physics.map(esc).join('<br><br>')}</div>` : '') + `I will show you exactly where to click.<br><span class="lg b">Blue arrow</span> = where to look. <span class="lg gr">Green dashed arrow</span> = the two points to connect. I move on by myself when you finish each step.`, manual: 'Let\'s start', auto: false });
    lesson.spec.parts.forEach(sp => { const def = sp.part, idx = seen[def] = (seen[def] || 0) + 1;
      st.push({ title: 'Add a ' + name(def), place: def, sp,
        text: () => `${esc(WHAT[def] || (A.def(def) || {}).desc || '')}<br><br>` + (S.placing === def ? 'Now <b>click on the sheet</b> where the ring is to drop it there.' : `<b>1.</b> Click <b>${esc(name(def))}</b> in the parts list on the left.`),
        done: () => A.doc.parts.filter(p => p.def === def).length >= idx,
        targets: () => { if (S.placing === def) { const c = lay.c[sp.ref]; return c ? [{ pt: toClient(c.x, c.y), r: 34, label: 'click here' }] : []; } return [{ el: libTarget(def), label: name(def) }]; } });
      if (/^\d+(\.\d+)?[pnuµmkM]?$/.test(sp.value || '') || /^\d+:\d+$/.test(sp.value || '')) st.push({ title: 'Set the value of ' + sp.ref, sp, value: true,
        text: () => `This part needs the value <b>${esc(sp.value)}</b>.<br>Click the part on the sheet, then in the <b>Info</b> panel on the right type <b>${esc(sp.value)}</b> in the Value box and press Enter.`,
        done: () => { const i = M()[sp.ref]; return !!i && String(i.value).toLowerCase() === String(sp.value).toLowerCase(); },
        targets: () => { const i = M()[sp.ref]; if (!i) return []; const sel = S.sel.has && S.sel.has(i.id), v = $('#pVal'); if (sel && v) { A.propsOpen(true); if (G.valFocus !== sp.ref) { G.valFocus = sp.ref; setTimeout(() => { v.focus(); v.select(); }, 60); } return [{ el: v, label: 'type ' + sp.value }]; } const c = pinsCenter(i); return c ? [{ pt: toClient(c.x, c.y), r: 30, label: 'click this part' }] : []; } });
      if (sp.part === 'VAC' && /\d/.test(sp.value || '')) st.push({ title: 'Set the AC source', sp, manual: 'Done ✓', text: () => `Click the AC source, then in the <b>Info</b> panel set the voltage and frequency to <b>${esc(sp.value)}</b> (volts then hertz).`, targets: () => { const i = M()[sp.ref], c = i && pinsCenter(i); return c ? [{ pt: toClient(c.x, c.y), r: 30, label: 'AC source' }] : []; } }); });
    lesson.spec.nets.forEach(n => { const pins = n.pins.slice(), power = SYM[String(n.name).toUpperCase()] || SYM[n.name];
      for (let k = 0; k + 1 < pins.length; k++) { const a = pins[k], b = pins[k + 1];
        st.push({ title: 'Wire ' + pinLabel(lesson, M(), a).split(' (')[0] + ' to ' + pinLabel(lesson, M(), b).split(' (')[0], wire: [a, b],
          text: () => { const m = M(); return (S.tool === 'wire' ? '' : '<b>1.</b> Click the <b>Wire</b> tool at the top (or press W).<br>') + `<b>${S.tool === 'wire' ? '1' : '2'}.</b> Click <b>${esc(pinLabel(lesson, m, a))}</b> (first ring), then click <b>${esc(pinLabel(lesson, m, b))}</b> (second ring).<br><span class="lg gr">1 → 2</span> <span class="note">joins these two pins. Wires only connect at the little pin ends.</span>`; },
          done: () => { const m = M(), ia = m[sp2(a)[0]], ib = m[sp2(b)[0]]; if (!ia || !ib) return false; const x = netOf(ia, sp2(a)[1]); return x >= 0 && x === netOf(ib, sp2(b)[1]); },
          targets: () => { if (S.tool !== 'wire') return [{ el: $('[data-tool="wire"]'), label: 'Wire tool' }]; const m = M(), ia = m[sp2(a)[0]], ib = m[sp2(b)[0]]; if (!ia || !ib) return []; const pa = pinPos(ia, sp2(a)[1]), pb = pinPos(ib, sp2(b)[1]); return pa && pb ? [{ pt: toClient(pa.x, pa.y), r: 12, label: '1', kind: 'wire' }, { pt: toClient(pb.x, pb.y), r: 12, label: '2', kind: 'wire', from: toClient(pa.x, pa.y) }] : []; } }); }
      if (power && pins.length) { const anchor = pins[0], dyDir = /GND|VEE|-/i.test(n.name) ? 1 : -1, dn = (S._symCount = (S._symCount || {}), 0);
        const need = (G.symNeed[power] = (G.symNeed[power] || 0) + 1);
        st.push({ title: 'Add a ' + name(power) + ' symbol', place: power,
          text: () => (S.placing === power ? 'Now <b>click on the sheet</b> next to the ring.' : `Power symbols tell the circuit where ${esc(n.name)} comes from.<br><b>1.</b> Click <b>${esc(name(power))}</b> in the parts list.`),
          done: () => A.doc.parts.filter(p => p.def === power).length >= need,
          targets: () => { if (S.placing === power) { const i = M()[sp2(anchor)[0]], pp = i && pinPos(i, sp2(anchor)[1]); return pp ? [{ pt: toClient(pp.x, pp.y + dyDir * 7), r: 30, label: 'click here' }] : []; } return [{ el: libTarget(power), label: name(power) }]; } });
        st.push({ title: 'Connect ' + n.name, wire: [anchor, null],
          text: () => `<b>${S.tool === 'wire' ? '1' : '2'}.</b> ${S.tool === 'wire' ? '' : 'Click the <b>Wire</b> tool, then '}click the end of the <b>${esc(n.name)}</b> symbol, then click <b>${esc(pinLabel(lesson, M(), anchor))}</b>.`,
          done: () => { const i = M()[sp2(anchor)[0]]; if (!i) return false; const x = netOf(i, sp2(anchor)[1]), L = A.nets(); return x >= 0 && L[x].powerPins.some(p => p.inst.def === power); },
          targets: () => { if (S.tool !== 'wire') return [{ el: $('[data-tool="wire"]'), label: 'Wire tool' }]; const i = M()[sp2(anchor)[0]]; if (!i) return []; const pp = pinPos(i, sp2(anchor)[1]); const L = A.nets(); let sy = null; L.forEach(nt => { if (!nt.pins.length) nt.powerPins.forEach(p => { if (p.inst.def === power && nt.wires.length === 0) sy = p; }); }); return pp ? (sy ? [{ pt: toClient(sy.x, sy.y), r: 12, label: '1', kind: 'wire' }, { pt: toClient(pp.x, pp.y), r: 12, label: '2', kind: 'wire', from: toClient(sy.x, sy.y) }] : [{ pt: toClient(pp.x, pp.y), r: 14, label: 'connect here' }]) : []; } }); } });
    if (lesson.code) st.push({ title: 'Add the code', manual: 'Next', text: () => `The Arduino needs a program (a <b>sketch</b>). Press the button and I will put this code in for you, or copy it into the Serial Monitor panel yourself.<pre class="ccode">${esc(lesson.code)}</pre><button id="cPut" class="small">Put the code in for me</button>`,
      targets: () => [{ el: $('#bCode') || $('#bPlay'), label: 'Serial Monitor / code' }],
      after: () => { const b = $('#cPut'); if (b) b.onclick = () => { const m = A.doc.parts.find(p => A.isMCU && A.isMCU(p)); if (!m) { A.toast('Place the Arduino first', 2000); return; } A.doc.code = A.doc.code || {}; A.doc.code[m.id] = lesson.code; if (A.autosave) A.autosave(); const bc = $('#bCode'); if (bc && $('#codePanel') && $('#codePanel').hidden) bc.click(); A.mcu && A.mcu.fill && A.mcu.fill(); A.mcu && A.mcu.load && A.mcu.load(); A.toast('Code added', 1500); b.textContent = 'Code added ✓'; }; } });
    st.push({ title: 'Press Play', text: () => 'Your circuit is built! Press <b>Play</b> to switch it on and watch it work. You can click switches while it runs.' + (lesson.watch ? `<div class="sci"><b>Watch for:</b> ${esc(lesson.watch)}</div>` : ''), done: () => $('#simbar').classList.contains('on'), targets: () => [{ el: $('#bPlay'), label: 'Play' }] });
    st.push({ title: 'Well done!', text: () => { const m = A.lessonCheck(lesson); return (m.length ? '<b>Almost:</b> ' + esc(m[0]) + '<br><br>' : '✅ Your circuit matches the answer.<br><br>') + esc((lesson.spec.notes || '')) + (lesson.physics ? `<div class="sci"><b>Remember</b><br>${esc(lesson.physics[0])}</div>` : ''); }, manual: 'Finish', targets: () => [] });
    return st; }
  const pinsCenter = inst => { const a = []; A.nets().forEach(n => n.pins.forEach(p => { if (p.inst === inst) a.push(p); })); return a.length ? { x: a.reduce((s, p) => s + p.x, 0) / a.length, y: a.reduce((s, p) => s + p.y, 0) / a.length } : null; };

  /* overlay drawing */
  function ensureUI() { if (ov) return; ov = document.createElementNS(NS, 'svg'); ov.id = 'coachSvg'; ov.innerHTML = '<defs><marker id="cbh" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#2f8cff"/></marker><marker id="cgh" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7z" fill="#12b76a"/></marker></defs><g id="coachG"></g>'; document.body.appendChild(ov);
    card = document.createElement('div'); card.id = 'coachCard'; document.body.appendChild(card); }
  function stepNow() { return G.steps[G.i]; }
  function render() { if (!G) return; const s = stepNow(), g = $('#coachG'), pct = Math.round(100 * G.i / (G.steps.length - 1));
    let T = []; try { T = s.targets ? s.targets() : []; } catch (e) { }
    let h = '';
    T.forEach(t => { let r, cx, cy; const w = t.kind === 'wire';
      if (t.el) { const b = t.el.getBoundingClientRect(); if (!b.width) return; cx = b.left + b.width / 2; cy = b.top + b.height / 2; t.hw = b.width / 2 + 6; t.hh = b.height / 2 + 6; r = Math.min(b.width, b.height) / 2 + 6; h += `<rect x="${b.left - 6}" y="${b.top - 6}" width="${b.width + 12}" height="${b.height + 12}" rx="10" class="cring"/>`; }
      else { cx = t.pt.x; cy = t.pt.y; r = t.r; t.hw = t.hh = r; h += `<circle cx="${cx}" cy="${cy}" r="${r}" class="cring${w ? ' g' : ''}"/>`; if (w && t.label) h += `<circle cx="${cx + r * .75}" cy="${cy - r * .75}" r="10" class="cbadge"/><text x="${cx + r * .75}" y="${cy - r * .75}" text-anchor="middle" dominant-baseline="central" class="cbt">${esc(t.label)}</text>`; }
      if (t.from) { const dx = cx - t.from.x, dy = cy - t.from.y, L = Math.hypot(dx, dy) || 1; h += `<path d="M${t.from.x + dx / L * 14} ${t.from.y + dy / L * 14} L${cx - dx / L * 16} ${cy - dy / L * 16}" class="cwire" marker-end="url(#cgh)"/>`; }
      t.cx = cx; t.cy = cy; t.rr = r; });
    const first = T.find(t => t.cx !== undefined && !t.from) || T[0];
    if (first && first.cx !== undefined) { const cb = card.getBoundingClientRect(), sx = cb.left + cb.width / 2, sy = cb.top, dx = first.cx - sx, dy = first.cy - sy, L = Math.hypot(dx, dy); if (L > 60) { const bend = Math.min(90, L * .25) * (dx >= 0 ? -1 : 1), qx = (sx + first.cx) / 2 - dy / L * bend, qy = (sy + first.cy) / 2 + dx / L * bend, vx = first.cx - qx, vy = first.cy - qy, vl = Math.hypot(vx, vy) || 1, ux = vx / vl, uy = vy / vl, k = Math.min(first.hw / Math.max(Math.abs(ux), 1e-4), first.hh / Math.max(Math.abs(uy), 1e-4)) + 10, ex = first.cx - ux * k, ey = first.cy - uy * k; h += `<path d="M${sx} ${sy} Q${qx} ${qy} ${ex} ${ey}" class="cptr" marker-end="url(#cbh)"/>`; } }
    T.forEach(t => { if (t.label && t.kind !== 'wire' && t.cx !== undefined) h += `<text x="${t.cx}" y="${t.cy - (t.hh || t.rr) - 10}" text-anchor="middle" class="clabel">${esc(t.label)}</text>`; });
    g.innerHTML = h;
    const tx = typeof s.text === 'function' ? s.text() : s.text, key = G.i + '|' + tx;
    if (G.key !== key) { G.key = key; card.innerHTML = `<div class="ch"><span>Step ${G.i + 1} of ${G.steps.length}</span><button class="small" id="cX">Exit guide</button></div><div class="cbar"><i style="width:${pct}%"></i></div><b class="ct">${esc(s.title)}</b><div class="cb">${tx}</div><div class="cf">${s.manual ? `<button id="cNext" class="primary">${esc(s.manual)}</button>` : '<span class="note">Doing it for you? </span><button class="small" id="cShow">Show me this step</button>'}<button class="small" id="cSkip">Skip</button></div>`;
      $('#cX').onclick = stop; $('#cSkip').onclick = () => go(1); const n = $('#cNext'); if (n) n.onclick = () => { if (G.i === G.steps.length - 1) { stop(); A.toast('Lesson complete! 🎉', 2500); } else go(1); };
      const sh = $('#cShow'); if (sh) sh.onclick = () => showMe(s); } if (s.after) s.after(); }
  function go(d) { if (S.placing || S.tool === 'place') A.setTool('select'); G.i = Math.max(0, Math.min(G.steps.length - 1, G.i + d)); G.key = null; G.scrolled = null; G.libFor = null; const s = stepNow(); if (!s.value && A.propsOpen) A.propsOpen(false); if (s.place === undefined && S.placing) { /* keep tool */ } if (s.value) { const i = mapParts(G.lesson)[s.sp.ref]; if (i) { A.select([i.id]); A.propsOpen(true); } } render(); }
  function showMe(s) { /* do this one step for the student */
    const M = mapParts(G.lesson);
    if (s.place) { A.startPlacing(s.place).then(() => { const c = G.lay.c[s.sp ? s.sp.ref : ''] || { x: 40 + A.doc.parts.length * 6, y: 40 }; const p = toClient(c.x, c.y); const r = svgEl.getBoundingClientRect(); svgEl.dispatchEvent(new PointerEvent('pointermove', { clientX: p.x, clientY: p.y, bubbles: true })); svgEl.dispatchEvent(new PointerEvent('pointerdown', { clientX: p.x, clientY: p.y, bubbles: true, button: 0 })); svgEl.dispatchEvent(new PointerEvent('pointerup', { clientX: p.x, clientY: p.y, bubbles: true, button: 0 })); }); return; }
    if (s.value) { const i = M[s.sp.ref]; if (i) { i.value = s.sp.value; A.commit && A.commit(); A.render(); } return; }
    A.toast('Try this one yourself using the rings, or press Skip.', 2200); }
  async function start(lesson) { stop(); ensureUI(); const lay = await layoutOf(lesson); G = { lesson, lay, i: 0, symNeed: {}, key: null }; G.steps = buildSteps(lesson, lay); fitTo(lay.box); A.setMode && A.mode !== 'sch' && A.setMode('sch'); G.oldAuto = S.auto; S.auto = 'force'; document.body.classList.add('coaching'); ov.style.display = card.style.display = ''; setTimeout(() => G && G.i < 2 && fitTo(lay.box), 500); render();
    tick = setInterval(() => { if (!G) return; const s = stepNow(); if (s.done && !s.manual) { let d = false; try { d = s.done(); } catch (e) { } if (d) { go(1); return; } } render(); }, 160); }
  function stop() { if (tick) clearInterval(tick); tick = null; if (G && G.oldAuto !== 'force') S.auto = G.oldAuto; G = null; document.body.classList.remove('coaching'); if (ov) ov.style.display = 'none'; if (card) card.style.display = 'none'; }
  A.coachStart = start; A.coachStop = stop; A.coachActive = () => !!G;
})();
