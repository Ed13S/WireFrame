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
  /* which real part plays each lesson part: sticky, so deleting one R does not turn R2 into R1 */
  const mapParts = lesson => { const out = {}, used = new Set(), ids = G && G.lesson === lesson ? (G.ids = G.ids || {}) : {};
    lesson.spec.parts.forEach(sp => { const i = ids[sp.ref] && A.doc.parts.find(p => p.id === ids[sp.ref] && p.def === sp.part); if (i) { out[sp.ref] = i; used.add(i.id); } });
    lesson.spec.parts.forEach(sp => { if (out[sp.ref]) return; const i = A.doc.parts.find(p => p.def === sp.part && !used.has(p.id)); if (i) { out[sp.ref] = i; used.add(i.id); ids[sp.ref] = i.id; } });
    return out; };
  /* ---- polarity and rotation ---- */
  const POLAR = /^(LED|D|D_ZENER|D_SCHOTTKY|PHOTODIODE|CP|VDC|BAT|Q_\w+)$/;
  const rotOk = (sp, inst) => { const want = (sp.rot || 0) % 4, got = ((inst.rot || 0) + (inst.mir && POLAR.test(sp.part) ? 2 : 0)) % 4; return POLAR.test(sp.part) ? got === want : got % 2 === want % 2; };
  const endName = p => ({ A: 'A (anode, +)', K: 'K (cathode, stripe)', '+': '+', '-': '−' })[p.name] || p.name || ('pin ' + p.n);
  const orient = sp => { const d = A.def(sp.part); if (!d || !d.pins.length) return ''; const p = d.pins[0], [x, y] = A.xf({ x: 0, y: 0, rot: sp.rot || 0 }, p.x, p.y), dir = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'top' : 'bottom');
    return POLAR.test(sp.part) && d.pins.length === 2 ? `the <b>${esc(endName(p))}</b> end is at the <b>${dir}</b>` : (sp.rot || 0) % 2 ? 'it stands <b>upright</b>' : 'it lies <b>flat</b>'; };
  const LEGS = { LED: 'This LED only works one way round: A (anode) is the left leg, K (cathode) the right leg.', D: 'Diodes are one-way: A is the left leg, K (the stripe) the right leg.', D_ZENER: 'A zener is used backwards: its stripe (K, right leg) goes to the + side.', D_SCHOTTKY: 'A is the left leg, K (the stripe) the right leg.', CP: 'This capacitor has a + leg (left) and a − leg (right).' };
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
        done: () => !!M()[sp.ref],
        targets: () => { if (S.placing === def) { const c = lay.c[sp.ref]; return c ? [{ pt: toClient(c.x, c.y), r: 34, label: 'click here' }] : []; } return [{ el: libTarget(def), label: name(def) }]; } });
      if (!rotOk(sp, { rot: 0 })) st.push({ title: 'Turn ' + sp.ref, sp, rot: true,
        text: () => `Click ${esc(sp.ref)} on the sheet, then press <b>R</b> (or the <b>Rotate</b> button) until ${orient(sp)}.${POLAR.test(sp.part) ? '<br><span class="note">This part only works one way round.</span>' : ''}`,
        done: () => { const i = M()[sp.ref]; return !!i && rotOk(sp, i); },
        targets: () => { const i = M()[sp.ref], c = i && pinsCenter(i); if (!c) return []; return S.sel.has(i.id) ? [{ el: $('#bRot'), label: 'Rotate' }] : [{ pt: toClient(c.x, c.y), r: 30, label: 'click this part' }]; } });
      if (/^\d+(\.\d+)?[pnuµmkM]?$/.test(sp.value || '') || /^\d+:\d+$/.test(sp.value || '')) st.push({ title: 'Set the value of ' + sp.ref, sp, value: true,
        text: () => `This part needs the value <b>${esc(sp.value)}</b>.<br>Click the part on the sheet, then in the <b>Info</b> panel on the right type <b>${esc(sp.value)}</b> in the Value box and press Enter.`,
        done: () => { const i = M()[sp.ref]; return !!i && String(i.value).toLowerCase() === String(sp.value).toLowerCase(); },
        targets: () => { const i = M()[sp.ref]; if (!i) return []; const sel = S.sel.has && S.sel.has(i.id), v = $('#pVal'); if (sel && v) { A.propsOpen(true); if (G.valFocus !== sp.ref) { G.valFocus = sp.ref; setTimeout(() => { v.focus(); v.select(); }, 60); } return [{ el: v, label: 'type ' + sp.value }]; } const c = pinsCenter(i); return c ? [{ pt: toClient(c.x, c.y), r: 30, label: 'click this part' }] : []; } });
      if (sp.part === 'VAC' && /\d/.test(sp.value || '')) st.push({ title: 'Set the AC source', sp, ac: true, manual: 'Done ✓', text: () => `Click the AC source, then in the <b>Info</b> panel set the voltage and frequency to <b>${esc(sp.value)}</b> (volts then hertz).`, targets: () => { const i = M()[sp.ref], c = i && pinsCenter(i); return c ? [{ pt: toClient(c.x, c.y), r: 30, label: 'AC source' }] : []; } }); });
    lesson.spec.nets.forEach(n => { const pins = n.pins.slice(), power = SYM[String(n.name).toUpperCase()] || SYM[n.name];
      for (let k = 0; k + 1 < pins.length; k++) { const a = pins[k], b = pins[k + 1];
        st.push({ title: 'Wire ' + pinLabel(lesson, M(), a).split(' (')[0] + ' to ' + pinLabel(lesson, M(), b).split(' (')[0], wire: [a, b],
          text: () => { const m = M(); return (S.tool === 'wire' ? '' : '<b>1.</b> Click the <b>Wire</b> tool at the top (or press W).<br>') + `<b>${S.tool === 'wire' ? '1' : '2'}.</b> Click <b>${esc(pinLabel(lesson, m, a))}</b> (first ring), then click <b>${esc(pinLabel(lesson, m, b))}</b> (second ring).<br><span class="lg gr">1 → 2</span> <span class="note">joins these two pins. Wires only connect at the little pin ends.</span>`; },
          done: () => { const m = M(), ia = m[sp2(a)[0]], ib = m[sp2(b)[0]]; if (!ia || !ib) return false; const x = netOf(ia, sp2(a)[1]); return x >= 0 && x === netOf(ib, sp2(b)[1]); },
          targets: () => { if (S.tool !== 'wire') return [{ el: $('[data-tool="wire"]'), label: 'Wire tool' }]; const m = M(), ia = m[sp2(a)[0]], ib = m[sp2(b)[0]]; if (!ia || !ib) return []; const pa = pinPos(ia, sp2(a)[1]), pb = pinPos(ib, sp2(b)[1]); return pa && pb ? [{ pt: toClient(pa.x, pa.y), r: 12, label: '1', kind: 'wire' }, { pt: toClient(pb.x, pb.y), r: 12, label: '2', kind: 'wire', from: toClient(pa.x, pa.y) }] : []; } }); }
      if (power && pins.length) { const anchor = pins[0], dyDir = /GND|VEE|-/i.test(n.name) ? 1 : -1, dn = (S._symCount = (S._symCount || {}), 0);
        const need = (G.symNeed[power] = (G.symNeed[power] || 0) + 1);
        st.push({ title: 'Add a ' + name(power) + ' symbol', place: power, anchor, netName: n.name,
          text: () => (S.placing === power ? 'Now <b>click on the sheet</b> next to the ring.' : `Power symbols tell the circuit where ${esc(n.name)} comes from.<br><b>1.</b> Click <b>${esc(name(power))}</b> in the parts list.`),
          done: () => A.doc.parts.filter(p => p.def === power).length >= need,
          targets: () => { if (S.placing === power) { const i = M()[sp2(anchor)[0]], pp = i && pinPos(i, sp2(anchor)[1]); return pp ? [{ pt: toClient(pp.x, pp.y + dyDir * 7), r: 30, label: 'click here' }] : []; } return [{ el: libTarget(power), label: name(power) }]; } });
        st.push({ title: 'Connect ' + n.name, wire: [anchor, null], power, netName: n.name,
          text: () => `<b>${S.tool === 'wire' ? '1' : '2'}.</b> ${S.tool === 'wire' ? '' : 'Click the <b>Wire</b> tool, then '}click the end of the <b>${esc(n.name)}</b> symbol, then click <b>${esc(pinLabel(lesson, M(), anchor))}</b>.`,
          done: () => { const i = M()[sp2(anchor)[0]]; if (!i) return false; const x = netOf(i, sp2(anchor)[1]), L = A.nets(); return x >= 0 && L[x].powerPins.some(p => p.inst.def === power); },
          targets: () => { if (S.tool !== 'wire') return [{ el: $('[data-tool="wire"]'), label: 'Wire tool' }]; const i = M()[sp2(anchor)[0]]; if (!i) return []; const pp = pinPos(i, sp2(anchor)[1]); const L = A.nets(); let sy = null; L.forEach(nt => { if (!nt.pins.length) nt.powerPins.forEach(p => { if (p.inst.def === power && nt.wires.length === 0) sy = p; }); }); return pp ? (sy ? [{ pt: toClient(sy.x, sy.y), r: 12, label: '1', kind: 'wire' }, { pt: toClient(pp.x, pp.y), r: 12, label: '2', kind: 'wire', from: toClient(sy.x, sy.y) }] : [{ pt: toClient(pp.x, pp.y), r: 14, label: 'connect here' }]) : []; } }); } });
    if (lesson.code) st.push({ title: 'Add the code', manual: 'Next', text: () => `The Arduino needs a program (a <b>sketch</b>). Press the button and I will put this code in for you, or copy it into the Serial Monitor panel yourself.<pre class="ccode">${esc(lesson.code)}</pre><button id="cPut" class="small">Put the code in for me</button>`,
      targets: () => [{ el: $('#bCode') || $('#bPlay'), label: 'Serial Monitor / code' }],
      after: () => { const b = $('#cPut'); if (b) b.onclick = () => { const m = A.doc.parts.find(p => A.isMCU && A.isMCU(p)); if (!m) { A.toast('Place the Arduino first', 2000); return; } A.doc.code = A.doc.code || {}; A.doc.code[m.id] = lesson.code; if (A.autosave) A.autosave(); const bc = $('#bCode'); if (bc && $('#codePanel') && $('#codePanel').hidden) bc.click(); A.mcu && A.mcu.fill && A.mcu.fill(); A.mcu && A.mcu.load && A.mcu.load(); A.toast('Code added', 1500); b.textContent = 'Code added ✓'; }; } });
    st.push({ title: 'Press Play', text: () => 'Your circuit is built! Press <b>Play</b> to switch it on and watch it work. You can click switches while it runs.' + (lesson.watch ? `<div class="sci"><b>Watch for:</b> ${esc(lesson.watch)}</div>` : ''), done: () => $('#simbar').classList.contains('on'), targets: () => [{ el: $('#bPlay'), label: 'Play' }] });
    st.push({ title: 'Well done!', final: true, ok: '✅ Your circuit matches the answer.', manual: 'Finish' });
    return st; }
  const pinsCenter = inst => { const a = []; A.nets().forEach(n => n.pins.forEach(p => { if (p.inst === inst) a.push(p); })); return a.length ? { x: a.reduce((s, p) => s + p.x, 0) / a.length, y: a.reduce((s, p) => s + p.y, 0) / a.length } : null; };


  /* ===== Build view (breadboard) guide: same coach, but arrows and checks work on breadboard holes ===== */
  const B = A.B, V = A.BV, GNDRE = /^(GND|AGND|DGND|PGND|VSS|0V?)$/i, JCOL = ['#2f6fdd', '#f2c200', '#2fa84f', '#ff8a1f', '#9b4fd0', '#19b5c9'], RAILN = ['the top red (+) rail', 'the top blue (−) rail', 'the bottom blue (−) rail', 'the bottom red (+) rail'];
  const bEl = () => document.getElementById('bsvg');
  const toClientB = (x, y) => { const r = bEl().getBoundingClientRect(), v = V.view; return { x: r.left + v.tx + x * v.sc, y: r.top + v.ty + y * v.sc }; };
  const lessonSupplies = lesson => { const out = []; lesson.spec.nets.forEach(n => { const v = n.name && !GNDRE.test(n.name) ? A.railVolts(n.name) : null; if (v > 0 && out.length < 2) out.push({ net: n.name, volts: v }); }); return out; };
  const ensureSup = lesson => { const d = A.doc; d.bsup = d.bsup || []; const want = lessonSupplies(lesson); want.forEach((w, i) => { if (!d.bsup[i]) d.bsup.push({ id: 'u' + (d.seq++), x: -7, y: 5 + i * 6, volts: w.volts, net: w.net, rail: i === 0 ? 0 : 3 }); else { d.bsup[i].volts = w.volts; d.bsup[i].net = w.net; if (d.bsup[i].rail == null) d.bsup[i].rail = i === 0 ? 0 : 3; } }); return want.length; };
  /* where each part should go: left to right along the board, boards and free parts below it */
  const planBuild = async lesson => { await Promise.all(lesson.spec.parts.map(p => A.ensureDef ? A.ensureDef(p.part) : null)); const sug = {}, fr = { x: 1, y: 21, rowH: 0 }; let cx = 3;
    lesson.spec.parts.forEach(sp => { const d0 = A.def(sp.part); if (!d0) return; const k = B.kind(d0), L = B.legsOf(d0), w = Math.max(...L.map(l => l.x)) + 1, sz = B.sizeOf(d0);
      if (k === 'board' || k === 'free' || k === 'battery' || k === 'motor') { const ww = sz.x1 - sz.x0 + 1, hh = sz.y1 - sz.y0 + 1; if (fr.x + ww > 40) { fr.x = 1; fr.y += fr.rowH + 3; fr.rowH = 0; } sug[sp.ref] = { x: fr.x - sz.x0, y: fr.y - sz.y0, rot: 0 }; fr.x += ww + 1; fr.rowH = Math.max(fr.rowH, hh); return; }
      let y, adv; if (k === 'dip' || k === 'seg') { y = 7; adv = w + 1; } else if (k === 'push') { y = 7; adv = 4; } else if (k === 'res' || k === 'diode' || k === 'axial') { y = 4; adv = 6; } else if (k === 'led' || k === 'elec') { y = 6; adv = 3; } else if (k === 'ceramic' || k === 'buzzer') { y = 6; adv = 4; } else { y = 5; adv = w + 2; }
      sug[sp.ref] = { x: cx, y, rot: 0 }; cx += adv; });
    return { sug, N: Math.max(30, Math.min(63, Math.ceil(cx) + 1)) }; };
  const sugBox = ref => { const sp = G.lesson.spec.parts.find(q => q.ref === ref), bb = G.plan.sug[ref]; return sp && bb && A.def(sp.part) ? B.bbox({ def: sp.part, bb }) : null; };
  function fitPlan() { const r = bEl().getBoundingClientRect(); if (!r.width) return; let x0 = -2, y0 = -2, x1 = B.N + 3, y1 = 19; Object.keys(G.plan.sug).forEach(ref => { const b = sugBox(ref); if (b) { x0 = Math.min(x0, b.x0 - 1); y0 = Math.min(y0, b.y0 - 1); x1 = Math.max(x1, b.x1 + 1); y1 = Math.max(y1, b.y1 + 1); } });
    (A.doc.bsup || []).forEach(s => { x0 = Math.min(x0, s.x - 2); y0 = Math.min(y0, s.y - 5); x1 = Math.max(x1, s.x + 5); y1 = Math.max(y1, s.y + 2); });
    const wide = r.width > 900, resv = wide ? 380 : 0, lres = wide ? 310 : 0, uw = r.width - resv - lres, w = x1 - x0, h = y1 - y0, sc = Math.max(4, Math.min(40, Math.min((uw - 20) / w, (r.height - 190) / h))); V.view = { sc, tx: lres + (uw - w * sc) / 2 - x0 * sc, ty: (r.height - 170 - h * sc) / 2 - y0 * sc }; A.bapply(); }
  const seated = inst => { const k = B.kind(A.def(inst.def)); return ['board', 'free', 'battery', 'motor'].includes(k) || B.legPos(inst).every(l => B.holeStrip(l.x, l.y)); };
  const occ = () => { const o = new Set(); B.insts().forEach(i => i.bb && B.legPos(i).forEach(l => o.add(l.x + ',' + l.y))); (A.doc.bw || []).forEach(j => { o.add(j.a.join(',')); o.add(j.b.join(',')); }); return o; };
  /* the places a wire for one pin / rail / supply terminal may end, and which group of joined holes it is in now */
  const pinEnd = (inst, pin, c, o) => { const holes = []; B.legPos(inst).filter(l => String(l.pin) === String(pin)).forEach(l => { const st = B.holeStrip(l.x, l.y); if (!st) { holes.push([l.x, l.y]); return; } const rows = st[0] === 'T' ? B.rows.top : B.rows.bot, fr = rows.filter(y => !o.has(l.x + ',' + y)); (fr.length ? fr : rows).forEach(y => holes.push([l.x, y])); }); return { holes, root: c.find('P:' + inst.id + ':' + pin), name: inst.ref + ' pin ' + pin }; };
  const railEnd = (ri, c, o) => { const holes = []; for (let x = 1; x <= B.N; x++) if (x % 6 !== 0 && !o.has(x + ',' + B.railY[ri])) holes.push([x, B.railY[ri]]); return { holes, root: c.find('S:R' + ri), name: RAILN[ri], rail: true }; };
  const supEnd = (s, pin, c) => ({ holes: [[pin === '+' ? s.x : s.x + 2, s.y]], root: c.find('U:' + s.id + ':' + pin), name: pin === '+' ? 'the red + terminal of the power supply' : 'the black − terminal of the power supply' });
  const railOf = (sups, i) => sups[i].rail == null ? (i === 0 ? 0 : 3) : sups[i].rail;
  const requirements = () => { const lesson = G.lesson, M = mapParts(lesson), c = B.connectivity(), o = occ(), sups = (A.doc.bsup || []).slice(0, lessonSupplies(lesson).length), out = [];
    sups.forEach((s, i) => { out.push({ kind: 'sup-', ends: [supEnd(s, '-', c), railEnd(i === 0 ? 1 : 2, c, o)] }); out.push({ kind: 'sup+', ends: [supEnd(s, '+', c), railEnd(railOf(sups, i), c, o)] }); });
    if (sups.length > 1) out.push({ kind: 'gnd', ends: [railEnd(1, c, o), railEnd(2, c, o)] });
    lesson.spec.nets.forEach(n => { const ends = []; n.pins.forEach(k => { const [r, p] = sp2(k), inst = M[r]; if (inst && inst.bb) ends.push(pinEnd(inst, p, c, o)); });
      const isG = !!(n.name && GNDRE.test(n.name)), pi = n.name ? sups.findIndex(s => s.net === n.name) : -1;
      if (sups.length && isG) ends.push(railEnd(1, c, o)); else if (pi >= 0) ends.push(railEnd(railOf(sups, pi), c, o));
      out.push({ kind: isG ? 'gnd' : pi >= 0 ? 'pos' : 'sig', net: n, ends }); });
    return out; };
  /* how many wires are still missing, and the next one to draw (shortest first) */
  const nextWire = () => { let rem = 0, first = null; requirements().forEach(r => { const ends = r.ends.filter(e => e.holes.length), roots = new Set(ends.map(e => e.root)); if (roots.size < 2) return; rem += roots.size - 1; if (first) return; let best = null;
      ends.forEach((ea, i) => ends.forEach((eb, j) => { if (j <= i || ea.root === eb.root) return; if (r.kind !== 'sig' && r.ends.some(e => e.rail) && !ea.rail && !eb.rail) return; ea.holes.forEach(ha => eb.holes.forEach(hb => { const d = Math.hypot(ha[0] - hb[0], ha[1] - hb[1]); if (!best || d < best.d) best = { d, a: ha, b: hb, ea, eb }; })); }));
      if (best) first = { req: r, a: best.a, b: best.b, ea: best.ea, eb: best.eb }; }); return { rem, first }; };
  const addJumper = f => { const d = A.doc, k = f.req.kind; d.bw = d.bw || []; const j = { id: 'j' + (d.seq++), a: f.a.slice(), b: f.b.slice(), color: k === 'gnd' || k === 'sup-' ? '#222' : k === 'pos' || k === 'sup+' ? '#d33' : JCOL[d.bw.length % JCOL.length] }; d.bw.push(j); B.autoRoute && B.autoRoute(j); d.master = 'build'; A.commit(); };
  const placeAt = sp => { const bb = G.plan.sug[sp.ref]; if (!bb) return null; const inst = A.placePart(sp.part, 10 + A.doc.parts.length, 10, 0, 0); inst.bb = { x: bb.x, y: bb.y, rot: 0 }; if (sp.value) inst.value = sp.value; A.doc.master = 'build'; return inst; };
  /* anything on the breadboard that joins what should stay apart */
  const shortsNow = () => { const lesson = G.lesson, M = mapParts(lesson), idx = {}, out = []; lesson.spec.nets.forEach((n, ni) => n.pins.forEach(k => { const [r, p] = sp2(k), inst = M[r]; if (inst) idx[inst.ref + '.' + p] = ni; }));
    B.nets().forEach(g => { const ns = new Set(); g.pins.forEach(p => { const v = idx[p.ref + '.' + p.pin]; if (v !== undefined) ns.add(v); }); const nm = i => lesson.spec.nets[i].name || '', pn = g.pins.filter(p => idx[p.ref + '.' + p.pin] !== undefined).slice(0, 3).map(p => p.ref + ' pin ' + p.pin).join(', ');
      if (g.plus.length && g.minus.length) out.push('the + and − of the power supply are joined, which is a short circuit'); else if (ns.size > 1) out.push('these are joined by mistake: ' + pn);
      else if (g.minus.length && [...ns].some(i => !GNDRE.test(nm(i)))) out.push(pn + ' must not be on the − (ground) rail'); else if (g.plus.length && [...ns].some(i => nm(i) !== g.plus[0].net)) out.push(pn + ' must not be on the + rail'); }); return [...new Set(out)]; };
  const buildCheck = lesson => { const M = mapParts(lesson), miss = [], bn = B.nets(), where = new Map(); bn.forEach((g, gi) => g.pins.forEach(p => where.set(p.ref + '.' + p.pin, gi)));
    lesson.spec.parts.forEach(sp => { const i = M[sp.ref]; if (!i || !i.bb) miss.push('Place ' + name(sp.part) + ' on the breadboard'); else if (!seated(i)) miss.push(i.ref + ' is not pushed fully into the board'); });
    lesson.spec.nets.forEach(n => { const gs = new Set(); n.pins.forEach(k => { const [r, p] = sp2(k), inst = M[r]; if (!inst) return; const w = inst.ref + '.' + p; gs.add(where.has(w) ? where.get(w) : 'x' + k); }); const isG = !!(n.name && GNDRE.test(n.name)), pw = n.name && A.railVolts(n.name) > 0;
      if (gs.size > 1) miss.push((n.name ? n.name + ': ' : 'A connection: ') + 'not all the pins are joined yet');
      else if (gs.size === 1 && (isG || pw) && (A.doc.bsup || []).length) { const g = bn[[...gs][0]]; if (g && isG && !g.minus.length) miss.push(n.name + ' is not wired to the power supply'); if (g && pw && !isG && !g.plus.length) miss.push(n.name + ' is not wired to the power supply'); } });
    return miss.concat(shortsNow()); };
  function buildStepsB(lesson) { const st = [], M = () => mapParts(lesson), seen = {}, nSup = lessonSupplies(lesson).length;
    st.push({ title: lesson.title + ' (breadboard)', manual: 'Let\'s start', text: () => `<b>Goal:</b> ${esc(lesson.goal)}<br>` + (lesson.physics ? `<div class="sci"><b>The science</b><br>${lesson.physics.map(esc).join('<br><br>')}</div>` : '') + `I will show you exactly where each part and wire goes on the breadboard.<br><span class="lg b">Blue ring</span> = where to look. <span class="lg gr">Green arrow</span> = the two holes to join with a wire. I move on by myself when you finish each step.` });
    st.push({ title: 'How a breadboard works', manual: 'Got it', text: () => 'Underneath, the holes are joined in short lines. The five holes in one <b>column</b> (a to e) are joined together, and so are the five holes below the middle gap (f to j). The gap keeps the two halves apart, which is why chips sit across it.<br><br>The long rows along the edges are <b>rails</b>. Every hole on a rail is joined: red for +, blue for −.<br><br>Two things in the same column are connected. Two things in different columns are not, until you add a wire.', targets: () => { const p = toClientB(3, 5), q = toClientB(3, 12); return [{ pt: { x: p.x, y: p.y }, r: Math.max(24, V.view.sc * 2.8), label: 'joined' }, { pt: { x: q.x, y: q.y }, r: Math.max(24, V.view.sc * 2.8) }]; } });
    if (nSup) st.push({ title: 'Your power supply', manual: 'Next', text: () => { const s = (A.doc.bsup || [])[0]; return `On the left is a <b>${s ? s.volts : ''} V power supply</b> (it stands in for a battery). Its red <b>+</b> and black <b>−</b> terminals will be wired to the red and blue rails, so the whole board has power.`; }, targets: () => (A.doc.bsup || []).slice(0, nSup).map(s => { const p = toClientB(s.x + 1, s.y); return { pt: p, r: Math.max(30, V.view.sc * 2.2), label: s.volts + ' V supply' }; }) });
    lesson.spec.parts.forEach(sp => { const def = sp.part, idx = seen[def] = (seen[def] || 0) + 1;
      st.push({ title: 'Place a ' + name(def), place: def, sp, build: true,
        text: () => { const i = M()[sp.ref], bad = i && i.bb && !seated(i); return `${esc(WHAT[def] || (A.def(def) || {}).desc || '')}<br><br>` + (LEGS[def] ? `<b>${LEGS[def]}</b><br><br>` : '') + (bad ? '<b>⚠ Move it so every leg sits in a hole</b> (drag it onto the board).' : S.placing === def ? 'Now <b>click the ring on the breadboard</b> to drop it there. Press <b>R</b> to turn it.' : `<b>1.</b> Click <b>${esc(name(def))}</b> in the parts list on the left.<br><b>2.</b> Click the ring on the breadboard.`); },
        done: () => { const i = M()[sp.ref]; return !!i && !!i.bb && seated(i); },
        targets: () => { const i = M()[sp.ref]; if (i && i.bb) { const b = B.bbox(i), p = toClientB((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2); return [{ pt: p, r: Math.max(26, V.view.sc * Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2 + 10), label: 'move onto the board' }]; }
          if (S.placing === def) { const b = sugBox(sp.ref); if (!b) return []; const p = toClientB((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2); return [{ pt: p, r: Math.max(26, V.view.sc * Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2 + 10), label: 'click here' }]; } return [{ el: libTarget(def), label: name(def) }]; } });
      if (/^\d+(\.\d+)?[pnuµmkM]?$/.test(sp.value || '') || /^\d+:\d+$/.test(sp.value || '')) st.push({ title: 'Set the value of ' + sp.ref, sp, value: true,
        text: () => `This part needs the value <b>${esc(sp.value)}</b>.<br>Click the part, then in the <b>Info</b> panel on the right type <b>${esc(sp.value)}</b> in the Value box and press Enter.`,
        done: () => { const i = M()[sp.ref]; return !!i && String(i.value).toLowerCase() === String(sp.value).toLowerCase(); },
        targets: () => { const i = M()[sp.ref]; if (!i || !i.bb) return []; const sel = S.sel.has && S.sel.has(i.id), v = $('#pVal'); if (sel && v) { A.propsOpen(true); if (G.valFocus !== sp.ref) { G.valFocus = sp.ref; setTimeout(() => { v.focus(); v.select(); }, 60); } return [{ el: v, label: 'type ' + sp.value }]; } const b = B.bbox(i), p = toClientB((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2); return [{ pt: p, r: Math.max(26, V.view.sc * 2), label: 'click this part' }]; } }); });
    st.push({ title: 'Add the wires', wire: true, build: true,
      enter: () => { G.wTot = Math.max(1, nextWire().rem); },
      text: () => { const n = nextWire(), f = n.first, sh = shortsNow(), warn = sh.length ? `<div class="sci"><b>⚠ Check:</b> ${esc(sh[0])}. Click the wire and press Delete to remove it.</div>` : ''; if (!f) return (n.rem ? 'Some wires are still missing but I cannot find a free hole. Remove a wire and try again.' : 'Every wire is in. ✅') + warn;
        const k = f.req.kind; return `<b>Wire ${Math.min(G.wTot, Math.max(0, G.wTot - n.rem) + 1)} of ${G.wTot}</b><br>Join <b>${esc(f.ea.name)}</b> to <b>${esc(f.eb.name)}</b>.<br><b>1.</b> Press on the ring marked <b>1</b> and drag to the ring marked <b>2</b>, then let go.<br><span class="note">${k === 'sup-' || k === 'gnd' ? 'This is a ground (−) wire, so black is the usual colour.' : k === 'sup+' || k === 'pos' ? 'This carries + power, so red is the usual colour.' : 'Any hole in the same column or rail does the same job.'}</span>` + warn; },
      done: () => nextWire().rem === 0,
      targets: () => { const f = nextWire().first; if (!f) return []; const a = toClientB(f.a[0], f.a[1]), b = toClientB(f.b[0], f.b[1]), r = Math.max(12, V.view.sc * .75); return [{ pt: a, r, label: '1', kind: 'wire' }, { pt: b, r, label: '2', kind: 'wire', from: a }]; } });
    const tail = buildSteps(lesson, { c: {}, box: null }).filter(s => ['Add the code', 'Press Play', 'Well done!'].includes(s.title));
    tail.forEach(s => { if (s.final) s.ok = '✅ Your breadboard matches the lesson circuit.'; st.push(s); });
    return st; }
  function showMeB(s) { const M = mapParts(G.lesson);
    if (s.place) { if (S.placing || S.tool === 'place') A.setTool('select'); const i = M[s.sp.ref], bb = G.plan.sug[s.sp.ref]; if (!i) { const n = placeAt(s.sp); if (n) { A.commit(); A.bselect([n.id]); } } else if (bb) { i.bb = { x: bb.x, y: bb.y, rot: 0 }; A.doc.master = 'build'; A.commit(); } return; }
    if (s.value) { const i = M[s.sp.ref]; if (i) { i.value = s.sp.value; A.commit(); } return; }
    if (s.wire) { const f = nextWire().first; if (f) addJumper(f); return; }
    A.toast('Press the button on the card to carry on.', 2200); }
  /* headless run of the whole plan (used by the tests): returns what is still wrong */
  A.coachBuildAuto = async lesson => { const saved = G; try { G = { lesson, view: 'build', plan: await planBuild(lesson), symNeed: {} }; ensureSup(lesson); B.N = A.doc.bn = Math.max(B.N || 30, G.plan.N); lesson.spec.parts.forEach(sp => { if (!mapParts(lesson)[sp.ref]) placeAt(sp); }); A.commit();
      for (let g = 0; g < 300; g++) { const f = nextWire().first; if (!f) break; addJumper(f); } return buildCheck(lesson); } finally { G = saved; } };

  /* ---- guidance when something is wrong ---- */
  const isStep = s => s.place || s.value || s.wire || s.rot;
  const isDone = s => { try { return s.done(); } catch (e) { return false; } };
  const lessonIndex = () => { const M = mapParts(G.lesson), idx = {}; G.lesson.spec.nets.forEach((n, ni) => n.pins.forEach(k => { const [r, p] = sp2(k); if (M[r]) idx[M[r].id + ':' + p] = ni; })); return idx; };
  /* how many things are joined that the lesson keeps apart */
  const badJoins = () => { const idx = lessonIndex(); let n = 0;
    if (G.view === 'build') { B.nets().forEach(g => { const s = new Set(g.pins.map(p => idx[p.inst.id + ':' + p.pin]).filter(v => v !== undefined)); n += Math.max(0, s.size - 1) + (g.plus.length && g.minus.length ? 5 : 0); }); return n + shortsNow().length; }
    A.nets().forEach(g => { const s = new Set(g.pins.map(p => idx[p.inst.id + ':' + p.n]).filter(v => v !== undefined)); n += Math.max(0, s.size - 1) + Math.max(0, new Set(g.powerPins.map(p => p.inst.value || p.name)).size - 1) * 5; }); return n; };
  const badWire = () => { const now = badJoins(); if (!now) return null; const key = G.view === 'build' ? 'bw' : 'wires', list = A.doc[key] || [];
    let best = null, score = now; for (let k = 0; k < list.length; k++) { A.doc[key] = list.filter((_, j) => j !== k); const v = badJoins(); if (v < score) { score = v; best = list[k]; } } A.doc[key] = list; return { wire: best }; };
  const fix = () => { const last = G.steps.length - 1;
    const bw = badWire();
    if (bw && bw.wire) { const w = bw.wire, pt = G.view === 'build' ? toClientB((w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2) : toClient((w.p[0] + w.p[2]) / 2, (w.p[1] + w.p[3]) / 2);
      return { html: '<b>A wire joins two things that should stay apart.</b><br><b>1.</b> Click the <b>Select</b> tool.<br><b>2.</b> Click the wire in the red ring.<br><b>3.</b> Press <b>Delete</b>.', targets: [{ pt, r: 18, label: 'delete this wire' }] }; }
    for (let i = 0; i < last; i++) { const s = G.steps[i]; if (isStep(s) && !isDone(s)) return { html: `<b>Fix step ${i + 1}: ${esc(s.title)}</b><br>${s.text()}`, targets: s.targets(), step: s }; }
    const m = G.view === 'build' ? buildCheck(G.lesson) : A.lessonCheck(G.lesson);
    if (bw) return { html: `<b>${esc(m[0] || 'Two parts are touching that should not be.')}</b><br>Drag the parts apart, or press <b>Undo</b>.`, targets: [] };
    return m.length ? { html: `<b>Almost:</b> ${esc(m[0])}<br>Check that connection against the lesson steps (press <b>‹ Back</b>).`, targets: [] } : null; };

  /* overlay drawing */
  function ensureUI() { if (ov) return; ov = document.createElementNS(NS, 'svg'); ov.id = 'coachSvg'; ov.innerHTML = '<defs><marker id="cbh" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#2f8cff"/></marker><marker id="cgh" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7z" fill="#12b76a"/></marker></defs><g id="coachG"></g>'; document.body.appendChild(ov);
    card = document.createElement('div'); card.id = 'coachCard'; document.body.appendChild(card); }
  function stepNow() { return G.steps[G.i]; }
  function render() { if (!G) return; const s = stepNow(), g = $('#coachG'), pct = Math.round(100 * G.i / (G.steps.length - 1));
    let T = [], fx = null; try { if (s.final) { fx = fix(); T = fx ? fx.targets : []; G.fix = fx; } else T = s.targets ? s.targets() : []; } catch (e) { console.error(e); }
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
    const tx = s.final ? (fx ? fx.html : esc(s.ok) + '<br><br>' + esc(G.lesson.spec.notes || '') + (G.lesson.physics ? `<div class="sci"><b>Remember</b><br>${esc(G.lesson.physics[0])}</div>` : '')) : (G.broke === G.i ? '<div class="sci"><b>⚠ Something you built was removed or changed.</b> Let\'s put it back.</div>' : '') + (typeof s.text === 'function' ? s.text() : s.text), title = s.final && fx ? 'Let\'s fix it' : s.title, key = G.i + '|' + tx + '|' + (G.hold === G.i);
    if (G.key !== key) { G.key = key; card.innerHTML = `<div class="ch"><span>Step ${G.i + 1} of ${G.steps.length}</span><button class="small" id="cX">Exit guide</button></div><div class="cbar"><i style="width:${pct}%"></i></div><b class="ct">${esc(title)}</b><div class="cb">${tx}</div><div class="cf">${s.manual ? `<button id="cNext" class="primary">${esc(s.manual)}</button>` : ''}${(fx && fx.step) || (!s.manual && !s.final) || s.ac ? '<button class="small" id="cShow">Show me this step</button>' : ''}${G.i > 0 ? '<button class="small" id="cBack">‹ Back</button>' : ''}<button class="small" id="cSkip">${G.hold === G.i ? 'Next ›' : 'Skip'}</button></div>`;
      $('#cX').onclick = stop; $('#cSkip').onclick = () => go(1); const bk = $('#cBack'); if (bk) bk.onclick = () => { G.hold = G.i - 1; go(-1); }; const n = $('#cNext'); if (n) n.onclick = () => { if (G.i === G.steps.length - 1) { stop(); A.toast('Lesson complete! 🎉', 2500); } else go(1); };
      const sh = $('#cShow'); if (sh) sh.onclick = () => showMe(s.final ? G.fix.step : s); } if (s.after) s.after(); }
  function go(d) { if (S.placing || S.tool === 'place') A.setTool('select'); G.i = Math.max(0, Math.min(G.steps.length - 1, G.i + d)); G.key = null; G.scrolled = null; G.libFor = null; const s = stepNow(); if (!s.value && A.propsOpen) A.propsOpen(false); if (s.place === undefined && S.placing) { /* keep tool */ } if (s.value) { const i = mapParts(G.lesson)[s.sp.ref]; if (i) { (G.view === 'build' ? A.bselect : A.select)([i.id]); A.propsOpen(true); } } if (s.enter) s.enter(); if (G.view === 'build' && !s.place && A.libOpen) A.libOpen(false); render(); }
  function showMe(s) { /* do this one step for the student */
    if (G.view === 'build') return showMeB(s);
    const M = mapParts(G.lesson);
    if (s.place) { if (S.placing || S.tool === 'place') A.setTool('select'); A.ensureDef(s.place).then(() => { let c = s.sp && G.lay.c[s.sp.ref];
        if (!c) { const i = M[sp2(s.anchor)[0]], pp = i && pinPos(i, sp2(s.anchor)[1]); c = pp ? { x: pp.x, y: pp.y + (/GND|VEE/.test(s.place) ? 3 : -3) } : { x: 40, y: 40 }; }
        const q = A.placePart(s.place, c.x, c.y, 0, 0); if (!s.sp) q.value = s.netName; else { G.ids[s.sp.ref] = q.id; } A.commit(); A.render(); }); return; }
    if (s.value || s.ac) { const i = M[s.sp.ref]; if (i) { i.value = s.sp.value; if (s.ac) delete i.src; A.commit && A.commit(); A.render(); } return; }
    if (s.rot) { const i = M[s.sp.ref]; if (i) { i.rot = s.sp.rot || 0; i.mir = 0; A.commit(); A.render(); } return; }
    if (s.wire) { const [a, b2] = s.wire, end = k => { const i = M[sp2(k)[0]]; return i && pinPos(i, sp2(k)[1]); }, pa = end(a); let pb = b2 && end(b2);
      if (!b2) { const L = A.nets(), free = L.find(n => !n.pins.length && !n.wires.length && n.powerPins.some(p => p.inst.def === s.power)); if (free) pb = free.powerPins[0]; else if (pa) { const q = A.placePart(s.power, pa.x, pa.y + (/GND|VEE/.test(s.power) ? 3 : -3), 0, 0); q.value = s.netName; pb = A.pinsOf(q)[0]; } }
      if (pa && pb) drawWire(pa, pb); return; }
    A.toast('Try this one yourself using the rings, or press Skip.', 2200); }
  /* wire two pins for the student, keeping only a route that joins nothing extra */
  const drawWire = (a, b) => { const before = A.doc.wires, bad = badJoins(); const L = [[[a.x, a.y], [b.x, a.y], [b.x, b.y]], [[a.x, a.y], [a.x, b.y], [b.x, b.y]]]; const r = A.routeOrtho(a.x, a.y, b.x, b.y); if (r) L.unshift(r);
    for (let d = 2; d <= 30; d += 2) [a.y - d, b.y + d].forEach(y => L.push([[a.x, a.y], [a.x, y], [b.x, y], [b.x, b.y]])); for (let d = 2; d <= 30; d += 2) [a.x - d, b.x + d].forEach(x => L.push([[a.x, a.y], [x, a.y], [x, b.y], [b.x, b.y]]));
    for (const pts of L) { const add = []; for (let i = 0; i + 1 < pts.length; i++) if (pts[i][0] !== pts[i + 1][0] || pts[i][1] !== pts[i + 1][1]) add.push({ id: A.id('w'), p: [pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]] }); A.doc.wires = before.concat(add); if (badJoins() <= bad) { A.commit(); A.render(); return true; } }
    A.doc.wires = before; A.toast('No clear route. Move the parts apart, then try again.', 2500); return false; };
  async function start(lesson, opts) { stop(); ensureUI(); const view = opts && opts.view === 'build' ? 'build' : 'sch'; if (A.set3D && A._3d && A._3d.isOn()) A.set3D(false);
    if (view === 'build') { if (A.mode !== 'build') await A.setMode('build'); } else if (A.mode !== 'sch') await A.setMode('sch');
    document.body.classList.add('coaching'); ov.style.display = card.style.display = '';
    if (view === 'build') { const plan = await planBuild(lesson); G = { lesson, lay: null, plan, view, i: 0, symNeed: {}, key: null }; ensureSup(lesson); B.N = A.doc.bn = Math.max(B.N || 30, plan.N); G.steps = buildStepsB(lesson); B.render(); fitPlan(); setTimeout(() => G && G.i < 3 && fitPlan(), 500); }
    else { const lay = await layoutOf(lesson); G = { lesson, lay, view, i: 0, symNeed: {}, key: null }; G.steps = buildSteps(lesson, lay); fitTo(lay.box); G.oldAuto = S.auto; S.auto = 'force'; setTimeout(() => G && G.i < 2 && fitTo(lay.box), 500); }
    G.was = new Set(); render();
    tick = setInterval(() => { if (!G) return; const want = A.mode === 'build' ? 'build' : 'sch'; if (G.view !== want) { const l = G.lesson; start(l, { view: want }); return; } const s = stepNow();
      /* go back if something finished earlier has been deleted or broken (not while dragging) */
      if (!G.down) { let back = -1; for (let i = 0; i < G.steps.length; i++) { const t = G.steps[i]; if (!isStep(t)) continue; const ok = isDone(t); if (ok) G.was.add(i); else if (i < G.i && G.was.has(i) && G.hold == null && !s.final && (back < 0 || (t.place && !G.steps[back].place))) back = i; }
        if (back >= 0) { G.broke = back; go(back - G.i); return; } if (G.broke === G.i && s.done && isDone(s)) G.broke = null; }
      if (s.done && !s.manual) { let d = false; try { d = s.done(); } catch (e) { } if (d) { if (G.hold === G.i) { render(); return; } go(1); return; } else if (G.hold === G.i) G.hold = null; } render(); }, 160); }
  addEventListener('pointerdown', () => { if (G) G.down = true; }, true); ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { if (G) G.down = false; }, true));
  function stop() { if (tick) clearInterval(tick); tick = null; if (G && G.oldAuto !== 'force') S.auto = G.oldAuto; G = null; document.body.classList.remove('coaching'); if (ov) ov.style.display = 'none'; if (card) card.style.display = 'none'; }
  /* admin tools: do or skip steps */
  A.coachDo = () => { if (!G) return false; const s = stepNow(); if (s.final) { const f = G.fix || fix(); if (!f) return false; showMe(f.step); } else showMe(s); G.key = null; return true; };
  A.coachSkip = d => { if (G) { G.hold = d < 0 ? G.i - 1 : null; go(d); } };
  A.coachInfo = () => G && { i: G.i, n: G.steps.length, final: !!stepNow().final, view: G.view, lesson: G.lesson };
  A.coachStart = start; A.coachStop = stop; A.coachActive = () => !!G;
})();
