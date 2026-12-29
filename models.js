/* 3D extras: your own STEP / STL / OBJ models, spinning motors and fans, and glowing LEDs. */
(function () {
  const A = window.App, B = A.B, U = 2.54, TOP = 8.5, $ = s => document.querySelector(s);
  const models = {}; A._modelVer = 0;
  /* models stay in this browser (IndexedDB), one per kind of part */
  const db = () => new Promise((ok, no) => { const r = indexedDB.open('wireframe-models', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const store = async (mode, fn) => { const s = (await db()).transaction('m', mode).objectStore('m'); return new Promise((ok, no) => { const r = fn(s); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
  const changed = () => { A._modelVer++; A._3d && A._3d.dirty(); };
  (async () => { try { const keys = await store('readonly', s => s.getAllKeys()); for (const k of keys) models[k] = await store('readonly', s => s.get(k)); if (keys.length) changed(); } catch (e) { /* storage blocked: models last until the page closes */ } })();
  const save = async (def) => { changed(); try { await store('readwrite', s => models[def] ? s.put(models[def], def) : s.delete(def)); } catch (e) { A.toast('This browser would not keep the model; it will be gone after a reload', 3000); } };

  /* ---------- reading files: everything becomes { colour: [x,y,z, ...] } triangles in millimetres ---------- */
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('');
  let occt = null;
  async function readStep(buf, ext) {
    if (!occt) { await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/occt/occt-import-js.js'; s.onload = ok; s.onerror = () => no(new Error('The STEP reader could not load')); document.head.appendChild(s); }); occt = await window.occtimportjs({ locateFile: f => 'lib/occt/' + f }); }
    const data = new Uint8Array(buf), r = /ig/.test(ext) ? occt.ReadIgesFile(data, null) : occt.ReadStepFile(data, null); if (!r.success) throw new Error('That STEP file could not be read');
    const g = {}; r.meshes.forEach(m => { const col = m.color ? hex(m.color) : '#9aa0a8', out = g[col] || (g[col] = []), p = m.attributes.position.array; m.index.array.forEach(i => out.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2])); }); return g;
  }
  function readStl(buf) {
    const v = [], dv = new DataView(buf), n = buf.byteLength > 84 ? dv.getUint32(80, true) : 0;
    if (buf.byteLength === 84 + n * 50) for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) v.push(dv.getFloat32(96 + i * 50 + k * 4, true));
    else (new TextDecoder().decode(buf).match(/vertex\s+\S+\s+\S+\s+\S+/g) || []).forEach(l => v.push(...l.trim().split(/\s+/).slice(1).map(Number)));
    return { '#9aa0a8': v };
  }
  function readObj(buf) {
    const P = [], v = []; new TextDecoder().decode(buf).split('\n').forEach(l => { const t = l.trim().split(/\s+/); if (t[0] === 'v') P.push(t.slice(1, 4).map(Number)); else if (t[0] === 'f') { const f = t.slice(1).map(s => { const i = parseInt(s, 10); return P[i < 0 ? P.length + i : i - 1]; }); for (let i = 1; i + 1 < f.length; i++) v.push(...f[0], ...f[i], ...f[i + 1]); } }); return { '#9aa0a8': v };
  }
  A.loadModel = async (def, file) => {
    const ext = file.name.split('.').pop().toLowerCase(), buf = await file.arrayBuffer();
    const g = /^(stp|step|igs|iges)$/.test(ext) ? await readStep(buf, ext) : ext === 'stl' ? readStl(buf) : ext === 'obj' ? readObj(buf) : null;
    if (!g) throw new Error('Choose a .step, .stp, .iges, .stl or .obj file');
    const count = Object.values(g).reduce((s, a) => s + a.length / 9, 0); if (!count) throw new Error('No shapes found in that file'); if (count > 400000) throw new Error('That model is too detailed (' + Math.round(count / 1000) + 'k triangles). Try a simpler one.');
    models[def] = { g, rx: 1, ry: 0, scale: 1 }; await save(def);
  };
  /* ---------- KiCad's official 3D models (CC-BY-SA 4.0), downloaded one at a time when a part needs one ---------- */
  const KICAD = 'https://gitlab.com/api/v4/projects/kicad%2Flibraries%2Fkicad-packages3D/repository/files/';
  const pro = { on: true, asked: new Set() }; try { pro.on = localStorage.getItem('wf_promodels') !== '0'; } catch (e) { /* storage blocked */ }
  /* resistors and LEDs keep the built-in shapes so colour bands, LED colours and the glow still show */
  const footprintFor = inst => {
    const d = A.def(inst.def); if (!d || d.power || /^(R|LED)(_|$)/.test(d.id)) return '';
    const fp = inst.footprint || d.footprint || ''; if (fp.includes(':')) return fp;
    const n = d.pins.length, id = d.id;
    if (/^C_?(POL|ELEC)|^CP/.test(id)) return 'Capacitor_THT:CP_Radial_D5.0mm_P2.00mm';
    if (id === 'C') return 'Capacitor_THT:C_Disc_D5.0mm_W2.5mm_P5.00mm';
    if (/^D(_ZENER|_SCHOTTKY)?$/.test(id)) return 'Diode_THT:D_DO-35_SOD27_P7.62mm_Horizontal';
    if (/DARL|^REG|78\d\d|LM317/.test(id) && n === 3) return 'Package_TO_SOT_THT:TO-220-3_Vertical';
    if (/^(Q_|NPN|PNP|NMOS|PMOS)/.test(id) && n === 3) return 'Package_TO_SOT_THT:TO-92_Inline';
    if (d.ref === 'U' && n >= 6 && n % 2 === 0 && n <= 40) return 'Package_DIP:DIP-' + n + (n >= 32 ? '_W15.24mm' : '_W7.62mm');
    return '';
  };
  const official = inst => {
    if (!pro.on) return null; const fp = footprintFor(inst); if (!fp) return null; const key = 'k3d|' + fp; if (models[key]) return models[key];
    if (!pro.asked.has(key)) { pro.asked.add(key); const [lib, name] = fp.split(':');
      fetch(KICAD + encodeURIComponent(lib + '.3dshapes/' + name + '.step') + '/raw?ref=master').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(buf => readStep(buf, 'step')).then(g => { models[key] = { g, rx: 1, ry: 0, scale: 1, kicad: true }; return save(key); }).catch(e => console.warn('No KiCad model for ' + fp + ': ' + e.message)); }
    return null;
  };
  A._userModel = (m, inst) => {
    if (!inst.bb) return false; const md = models[inst.def] || official(inst); if (!md) return false; const L = B.legPos(inst); if (!L.length) return false;
    let ry = md.ry + (inst.bb.rot || 0);
    const turn = p => { let [x, y, z] = p; for (let i = 0; i < md.rx; i++) [y, z] = [z, -y]; for (let i = 0; i < ry % 4; i++) [x, z] = [-z, x]; return [x * md.scale, y * md.scale, z * md.scale]; };
    if (md.kicad) { /* KiCad models start at pin 1: turn until that corner is nearest to our first leg */
      const all = Object.values(md.g), mid = [0, 1, 2].map(k => { let a = 1e9, z = -1e9; all.forEach(v => { for (let i = k; i < v.length; i += 3) { if (v[i] < a) a = v[i]; if (v[i] > z) z = v[i]; } }); return (a + z) / 2; });
      const bb = B.bbox(inst), want = [L[0].x * U - (bb.x0 + bb.x1) / 2 * U, L[0].y * U - (bb.y0 + bb.y1) / 2 * U]; let best = null;
      for (let r = 0; r < 4; r++) { ry = r; const o = turn([0, 0, 0]), c = turn(mid), d = Math.hypot(o[0] - c[0] - want[0], o[2] - c[2] - want[1]); if (!best || d < best.d) best = { d, r }; }
      ry = best.r; }
    const tris = {}, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    Object.entries(md.g).forEach(([c, v]) => { const out = tris[c] = []; for (let i = 0; i < v.length; i += 3) { const p = turn([v[i], v[i + 1], v[i + 2]]); out.push(p); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } } });
    const b = B.bbox(inst), on = L.some(l => B.holeStrip(l.x, l.y)), y0 = on ? TOP + 2 : 0, cx = (b.x0 + b.x1) / 2 * U, cz = (b.y0 + b.y1) / 2 * U, move = p => [p[0] - (lo[0] + hi[0]) / 2 + cx, md.kicad ? p[1] + (on ? TOP : 3) : p[1] - lo[1] + y0, p[2] - (lo[2] + hi[2]) / 2 + cz];
    Object.entries(tris).forEach(([c, v]) => { for (let i = 0; i < v.length; i += 3) m.tri(c, move(v[i]), move(v[i + 1]), move(v[i + 2])); });
    if (!md.kicad) L.forEach(l => m.box('#c8c8c8', l.x * U - .3, y0 - 3, l.y * U - .3, l.x * U + .3, y0 + 1, l.y * U + .3));
    return true;
  };

  /* ---------- live parts ---------- */
  const ang = {}; let last = 0;
  A._3dLive = () => {
    const st = A.simState, running = st && st.active, now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; const m = A._Mesh(); let any = false;
    B.insts().forEach(i => {
      if (!i.bb) return; const el = running && A.Sim.els.find(e => e.inst.id === i.id);
      if (B.kind(A.def(i.def)) === 'motor') {
        const w = (el && el.w) || 0; if (st && st.play && Math.abs(w) > .5) ang[i.id] = (ang[i.id] || 0) + Math.sign(w) * Math.min(14, 2 + Math.abs(w) * .03) * dt;
        const a = ang[i.id] || 0, on = B.holeStrip(...B.xf(i, 0, 0)), y0 = on ? TOP : 0, rot = i.bb.rot || 0;
        m.T = p => { let x = p[0], z = p[2]; for (let k = 0; k < rot; k++) [x, z] = [-z, x]; return [i.bb.x * U + x, p[1], i.bb.y * U + z]; };
        const cx = U, cz = -3.1 * U, top = y0 + (models[i.def] ? 30 : 24); m.cyl('#d9dde3', cx, cz, 1, y0 + 17, top, 'y', 16);
        const blade = (th, r, wide, col, y, tilt) => { const c = Math.cos(th), s = Math.sin(th), P = (u, v, h) => [cx + c * u - s * v, y + h, cz + s * u + c * v]; const q = [P(1, -wide * .4, -tilt), P(r, -wide, -tilt), P(r, wide, tilt), P(1, wide * .4, tilt)]; m.quad(col, ...q); m.quad(col, q[3], q[2], q[1], q[0]); };
        if (i.fan) { m.cyl('#24272d', cx, cz, 2.2, top - 2, top + 1.5, 'y', 24); for (let k = 0; k < 4; k++) blade(a + k * Math.PI / 2, 14, 3.6, '#2f8cff', top, 1.4); }
        else blade(a, 6, 1.2, '#e0a030', top, 0);
        any = true; m.T = p => p;
      } else if (el && el.t === 'LED' && !el.dead && el.lum > .02) {
        const bx = A._3d.partBox(i), L = B.legPos(i), x = L.reduce((s, l) => s + l.x, 0) / L.length * U, z = L.reduce((s, l) => s + l.y, 0) / L.length * U; const c = el.color && el.color[0] === '#' ? el.color : '#ff3030';
        const k = .35 + .65 * Math.min(1, el.lum), lit = hex([1, 3, 5].map(o => Math.min(1, parseInt(c.substr(o, 2), 16) / 255 * k + .45 * k))); const y = bx.lo[1] + 9;
        for (let n = 0; n < 8; n++) { const t = n * Math.PI / 4; m.quad(lit, [x, y + 3.5, z], [x + Math.cos(t) * 3.6, y, z + Math.sin(t) * 3.6], [x, y - .5, z], [x + Math.cos(t + .78) * 3.6, y, z + Math.sin(t + .78) * 3.6]); } any = true;
      }
    });
    return any ? m.g : null;
  };
  setInterval(() => { if (A._3d && A._3d.isOn() && A.simState && A.simState.play) A._3d.dirty(); }, 33);

  /* ---------- buttons on the 3D toolbar ---------- */
  const tools = $('#b3dtools'), note = tools.querySelector('.note');
  const add = (id, text) => { const b = document.createElement('button'); b.className = 'small'; b.id = id; b.textContent = text; tools.insertBefore(b, note); return b; };
  add('m3fan', 'Fan on/off').onclick = () => { const motors = A.doc.parts.filter(p => p.bb && B.kind(A.def(p.def)) === 'motor'); if (!motors.length) return A.toast('Put a motor on the breadboard first'); const on = !motors[0].fan; motors.forEach(p => p.fan = on); A.commit(); changed(); };
  const pm = add('m3pro', ''), label = () => { pm.textContent = 'KiCad models: ' + (pro.on ? 'on' : 'off'); };
  pm.onclick = () => { pro.on = !pro.on; pro.asked.clear(); try { localStorage.setItem('wf_promodels', pro.on ? '1' : '0'); } catch (e) { /* storage blocked */ } label(); changed(); }; label();
  add('m3own', 'My 3D model…').onclick = () => {
    const p = A.doc.parts.find(q => A.BV.sel.has(q.id)); if (!p) return A.toast('Click a part first, then press this', 2500);
    const host = $('#modalHost'), md = models[p.def];
    host.innerHTML = `<div class="back"><div class="modal" style="width:min(440px,100%)"><header><b>3D model for ${p.ref}</b><button id="mmX" class="small">Close</button></header><div class="mb">
      <p class="note">Choose a .step, .stp, .iges, .stl or .obj file. It is used for every part of this kind and stays on this device. Check the model's licence before sharing anything made with it.</p>
      <input type="file" id="mmF" accept=".step,.stp,.iges,.igs,.stl,.obj"><div id="mmMsg" class="note"></div>
      ${md ? '<div class="row" style="gap:6px;flex-wrap:wrap"><button id="mmTip">Tip over</button><button id="mmTurn">Turn</button><button id="mmBig">Bigger</button><button id="mmSmall">Smaller</button><button id="mmDel" class="danger">Use the built-in model</button></div>' : ''}</div></div></div>`;
    const close = () => { host.innerHTML = ''; };
    $('#mmX').onclick = close;
    $('#mmF').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#mmMsg').textContent = 'Reading… STEP files can take a minute.'; try { await A.loadModel(p.def, f); close(); A.toast('Model added. Use this button again to turn or resize it.', 3000); } catch (err) { $('#mmMsg').textContent = err.message; } };
    if (!md) return;
    const edit = fn => () => { fn(); save(p.def); };
    $('#mmTip').onclick = edit(() => md.rx = (md.rx + 1) % 4); $('#mmTurn').onclick = edit(() => md.ry = (md.ry + 1) % 4); $('#mmBig').onclick = edit(() => md.scale *= 1.25); $('#mmSmall').onclick = edit(() => md.scale /= 1.25);
    $('#mmDel').onclick = () => { delete models[p.def]; save(p.def); close(); };
  };
})();
