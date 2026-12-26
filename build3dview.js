/* WireFrame: rotatable 3D breadboard view (plain WebGL, no libraries, works offline).
   Draws the same model that "Export 3D model" saves, so what you see is what you export.
   Orbit: drag.  Pan: right-drag, Shift-drag or two fingers.  Zoom: scroll or pinch.
   Wires: drag from one hole to another (or click one, then the other).  Tilt the board to reach holes beside tall parts. */
(function () {
  const A = window.App, B = A.B, V = A.BV, S = A.S, U = 2.54, TOP = 8.5, stage = document.getElementById('stage');
  const cv = document.createElement('canvas'), ov = document.createElement('canvas'), tools = document.createElement('div');
  cv.id = 'b3d'; ov.id = 'b3dov'; tools.id = 'b3dtools'; stage.appendChild(cv); stage.appendChild(ov); stage.appendChild(tools);
  tools.innerHTML = '<button class="small" data-v="angle">Angled</button><button class="small" data-v="top">Top</button><button class="small" data-v="front">Front</button><button class="small" data-v="back">Back</button><span class="note">Drag = turn · right-drag = move · scroll = zoom · drag hole to hole = wire</span>';
  const o2 = ov.getContext('2d'); let gl = null, prog = null, vbo = null, count = 0, on = false, key = '', dirtyF = false, W = 1, H = 1, dpr = 1, bounds = null;
  const cam = { yaw: 0, pit: .95, dist: 300, t: [40, 0, 20], fov: 40 * Math.PI / 180 };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const basis = () => { const cp = Math.cos(cam.pit), eye = [cam.t[0] + cam.dist * cp * Math.sin(cam.yaw), cam.t[1] + cam.dist * Math.sin(cam.pit), cam.t[2] + cam.dist * cp * Math.cos(cam.yaw)], f = nrm(sub(cam.t, eye)), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f); return { eye, f, r, u }; };
  const th = () => Math.tan(cam.fov / 2);
  const project = (p, b) => { b = b || basis(); const d = sub(p, b.eye), z = dot(d, b.f); if (z < 2) return null; return { x: (dot(d, b.r) / (z * th() * (W / H)) * .5 + .5) * W, y: (.5 - dot(d, b.u) / (z * th()) * .5) * H, z }; };
  const rayAt = (px, py) => { const b = basis(), nx = px / W * 2 - 1, ny = 1 - py / H * 2, a = th(), d = nrm([0, 1, 2].map(i => b.f[i] + b.r[i] * nx * a * (W / H) + b.u[i] * ny * a)); return { o: b.eye, d }; };
  const planeHit = (ray, y) => { if (Math.abs(ray.d[1]) < 1e-6) return null; const t = (y - ray.o[1]) / ray.d[1]; return t > 0 ? { t, x: ray.o[0] + ray.d[0] * t, z: ray.o[2] + ray.d[2] * t } : null; };
  const boxHit = (ray, lo, hi) => { let t0 = 0, t1 = 1e9; for (let i = 0; i < 3; i++) { if (Math.abs(ray.d[i]) < 1e-9) { if (ray.o[i] < lo[i] || ray.o[i] > hi[i]) return null; continue; } let a = (lo[i] - ray.o[i]) / ray.d[i], c = (hi[i] - ray.o[i]) / ray.d[i]; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return null; } return t0; };
  /* ---------- the model ---------- */
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; };
  const meshKey = () => { const d = A.doc; if (A._3dSrc === 'pcb') return JSON.stringify(['pcb', d.pcb, d.parts.map(p => [p.id, p.def, p.value])]); return JSON.stringify([B.N, d.parts.map(p => [p.id, p.def, p.bb, p.value, p.sim && p.sim.on, p.sim && p.sim.pos]), A._modelVer, d.bw, d.bsup]); };
  /* triangle soup -> interleaved pos/normal/colour, with smoothed normals across gentle angles (round wires, flat boxes stay crisp) */
  function pack(g, bnd) { const tris = []; Object.keys(g).forEach(c => { const col = hex(c), v = g[c].v; for (let i = 0; i + 2 < v.length; i += 3) { const a = v[i], b = v[i + 1], d = v[i + 2], n = cross(sub(b, a), sub(d, a)); tris.push({ p: [a, b, d], n, c: col }); } });
    const q = p => Math.round(p[0] * 20) + ',' + Math.round(p[1] * 20) + ',' + Math.round(p[2] * 20), map = new Map(); tris.forEach(t => t.p.forEach(p => { const k = q(p); (map.get(k) || map.set(k, []).get(k)).push(t); }));
    const arr = [], CS = .78; tris.forEach(t => { const fn = nrm(t.n); for (const p of t.p) { let sx = 0, sy = 0, sz = 0; for (const o of map.get(q(p))) { const on = nrm(o.n); if (dot(on, fn) > CS) { sx += o.n[0]; sy += o.n[1]; sz += o.n[2]; } } const n = nrm([sx, sy, sz]); arr.push(p[0], p[1], p[2], n[0], n[1], n[2], t.c[0], t.c[1], t.c[2]); if (bnd) { bnd.x0 = Math.min(bnd.x0, p[0]); bnd.y0 = Math.min(bnd.y0, p[1]); bnd.z0 = Math.min(bnd.z0, p[2]); bnd.x1 = Math.max(bnd.x1, p[0]); bnd.y1 = Math.max(bnd.y1, p[1]); bnd.z1 = Math.max(bnd.z1, p[2]); } } }); return arr; }
  function rebuild() { const k = meshKey(); if (k === key && count) return false; key = k; const g = A._3dSrc === 'pcb' && A.buildPCB3D ? A.buildPCB3D() : A.build3D(), bd = { x0: 1e9, y0: 1e9, z0: 1e9, x1: -1e9, y1: -1e9, z1: -1e9 }, arr = pack(g, bd), { x0, y0, z0, x1, y1, z1 } = bd;
    bounds = { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 };
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW); count = arr.length / 9; return true; }
  function initGL() { if (gl) return true; gl = cv.getContext('webgl', { antialias: true, alpha: false }) || cv.getContext('experimental-webgl'); if (!gl) { A.toast('3D view needs WebGL, which this browser has turned off'); return false; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 m;varying vec3 vn;varying vec3 vc;varying vec3 vp;void main(){vn=n;vc=c;vp=p;gl_Position=m*vec4(p,1.);}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 vn;varying vec3 vc;varying vec3 vp;uniform vec3 eye;uniform float al;void main(){vec3 n=normalize(vn);if(dot(n,eye-vp)<0.)n=-n;vec3 L=normalize(vec3(-.45,1.,.6));float d=max(dot(n,L),0.);float s=max(dot(n,normalize(vec3(.5,.3,-.8))),0.);gl_FragColor=vec4(mix(vc,vec3(.25,.6,1.),al*.0+(al<1.?.35:0.))*(.34+.2*(.5+.5*n.y)+.6*d+.12*s),al);}'));
    gl.linkProgram(prog); gl.useProgram(prog); vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); [['p', 0], ['n', 3], ['c', 6]].forEach(([nm, o]) => { const l = gl.getAttribLocation(prog, nm); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, o * 4); }); gl.enable(gl.DEPTH_TEST); return true; }
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  /* translucent copy of the part being placed, following the cursor */
  let gvbo = null, gkey = '', gcount = 0;
  function drawGhost() { if (!(S.placing && S.tool === 'place' && hov && hov.g && hov.k !== 'part') || !A.def(S.placing)) return; const k = S.placing + '|' + V.rot + '|' + hov.g.join(',');
    if (k !== gkey) { gkey = k; try { const g = A._partMesh({ id: 'ghost', def: S.placing, ref: 'U?', value: (A.def(S.placing).value || ''), bb: { x: hov.g[0], y: hov.g[1], rot: V.rot } }); gvbo = gvbo || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gvbo); const arr = pack(g); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW); gcount = arr.length / 9; } catch (e) { gcount = 0; } }
    if (!gcount) return; gl.bindBuffer(gl.ARRAY_BUFFER, gvbo); [['p', 0], ['n', 3], ['c', 6]].forEach(([nm, o]) => { const l = gl.getAttribLocation(prog, nm); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, o * 4); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(gl.getUniformLocation(prog, 'al'), .62); gl.drawArrays(gl.TRIANGLES, 0, gcount); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo); [['p', 0], ['n', 3], ['c', 6]].forEach(([nm, o]) => { const l = gl.getAttribLocation(prog, nm); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, o * 4); }); }
  function draw() { dirtyF = false; if (!on || !gl) return; rebuild(); const b = basis(), near = Math.max(2, cam.dist * .03), far = cam.dist * 8 + 3000, f = 1 / th(), asp = W / H;
    const P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    const Vm = new Float32Array([b.r[0], b.u[0], -b.f[0], 0, b.r[1], b.u[1], -b.f[1], 0, b.r[2], b.u[2], -b.f[2], 0, -dot(b.r, b.eye), -dot(b.u, b.eye), dot(b.f, b.eye), 1]);
    const bg = getComputedStyle(stage).backgroundColor.match(/[\d.]+/g) || [230, 232, 235]; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(bg[0] / 255, bg[1] / 255, bg[2] / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'm'), false, mul(P, Vm)); gl.uniform3fv(gl.getUniformLocation(prog, 'eye'), b.eye); gl.uniform1f(gl.getUniformLocation(prog, 'al'), 1); gl.drawArrays(gl.TRIANGLES, 0, count); drawLive(); drawGhost(); drawOver(b); }
  /* moving things (motor shafts, fans, lit LEDs) are a small second mesh, redrawn each frame */
  let lvbo = null;
  function drawLive() { if (A._3dSrc === 'pcb' || !A._3dLive) return; const g = A._3dLive(); if (!g) return; const arr = pack(g); if (!arr.length) return; lvbo = lvbo || gl.createBuffer(); const bind = buf => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); [['p', 0], ['n', 3], ['c', 6]].forEach(([nm, o]) => gl.vertexAttribPointer(gl.getAttribLocation(prog, nm), 3, gl.FLOAT, false, 36, o * 4)); };
    bind(lvbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, arr.length / 9); bind(vbo); }
  const dirty = () => { if (on && !dirtyF) { dirtyF = true; requestAnimationFrame(draw); } };
  function resize() { const r = stage.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = Math.max(1, r.width); H = Math.max(1, r.height); [cv, ov].forEach(c => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }); dirty(); }
  new ResizeObserver(() => { if (on) resize(); }).observe(stage);
  /* ---------- helpers for picking ---------- */
  const heightOf = g => A._endY ? A._endY(g) : TOP, P3 = g => [g[0] * U, heightOf(g), g[1] * U];
  const freeTerms = () => { const out = []; B.insts().forEach(i => { if (!i.bb) return; B.legPos(i).forEach(l => { if (!B.holeStrip(l.x, l.y)) out.push([l.x, l.y]); }); }); (A.doc.bsup || []).forEach(s => B.supLegs(s).forEach(l => out.push([l.x, l.y]))); return out; };
  const partBox = i => { const b = B.bbox(i), k = B.kind(A.def(i.def)), on = B.legPos(i).some(l => B.holeStrip(l.x, l.y)), y0 = on ? TOP : 0; return { lo: [b.x0 * U, y0, b.y0 * U], hi: [b.x1 * U, y0 + (k === 'board' ? 14 : k === 'battery' || k === 'motor' ? 22 : 20), b.y1 * U] }; };
  const supBox = s => ({ lo: [(s.x - .6) * U, 0, (s.y - 4.3) * U], hi: [(s.x + 3) * U, 22, (s.y - .5) * U] });
  const wirePts = j => { const a = j.a, b = j.b, ya = heightOf(a), yb = heightOf(b), pts = j.via ? B.jPts(j) : [a, b], L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = L[L.length - 1] || 1, out = [];
    if (j.via) pts.forEach((p, i) => { const t = L[i] / T; out.push([p[0] * U, ya + (yb - ya) * t + 3 * Math.pow(Math.sin(Math.PI * t), .35) + 1.2, p[1] * U]); }); else { const h = Math.min(10, 2.5 + T * U * .1); for (let k = 0; k <= 20; k++) { const t = k / 20; out.push([(a[0] + (b[0] - a[0]) * t) * U, ya + (yb - ya) * t + h * Math.pow(Math.sin(Math.PI * t), .7) + 1.2, (a[1] + (b[1] - a[1]) * t) * U]); } } return [[a[0] * U, ya + 3.6, a[1] * U]].concat(out, [[b[0] * U, yb + 3.6, b[1] * U]]); };
  /* what is under the pointer: {k:'hole',g:[x,y]} | {k:'part',id} | {k:'wire',id} | null */
  function pick(px, py, wantPart) { const ray = rayAt(px, py), b = basis(); let best = null;
    freeTerms().forEach(g => { const q = project(P3(g), b); if (q) { const d = Math.hypot(q.x - px, q.y - py); if (d < 10 && (!best || d < best.d)) best = { d, g }; } }); if (best) return { k: 'hole', g: best.g };
    const ph = planeHit(ray, TOP); let tPlane = ph ? ph.t : 1e9, partT = 1e9, partId = null;
    B.insts().forEach(i => { if (!i.bb) return; const bx = partBox(i), t = boxHit(ray, bx.lo, bx.hi); if (t !== null && t < partT) { partT = t; partId = i.id; } }); (A.doc.bsup || []).forEach(s => { const bx = supBox(s), t = boxHit(ray, bx.lo, bx.hi); if (t !== null && t < partT) { partT = t; partId = 's:' + s.id; } });
    let wireId = null, wd = 9; (A.doc.bw || []).forEach(j => { const P = wirePts(j).map(p => project(p, b)); for (let i = 0; i + 1 < P.length; i++) { if (!P[i] || !P[i + 1]) continue; const ax = P[i].x, ay = P[i].y, dx = P[i + 1].x - ax, dy = P[i + 1].y - ay, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)), d = Math.hypot(ax + dx * t - px, ay + dy * t - py); if (d < wd) { wd = d; wireId = 'j:' + j.id; } } });
    if (wireId && !(partId && partT < tPlane - 1)) return { k: 'wire', id: wireId };
    if (ph) { const gx = ph.x / U, gy = ph.z / U, rx = Math.round(gx), ry = Math.round(gy); if (partId && partT < tPlane - 1) return wantPart === false ? null : { k: 'part', id: partId, plane: ph }; if (Math.hypot(gx - rx, gy - ry) < .48 && A._onHole([rx, ry])) return { k: 'hole', g: [rx, ry] }; return { k: 'plane', g: [rx, ry], plane: ph }; }
    return partId ? { k: 'part', id: partId } : null; }
  /* ---------- overlay ---------- */
  /* ---------- view cube ---------- */
  const CUBE = { cx: 0, cy: 0, s: 30 }, FACES = [['Top', [0, 1, 0], [0, 1.5]], ['Front', [0, 0, 1], [0, .22]], ['Back', [0, 0, -1], [Math.PI, .22]], ['Right', [1, 0, 0], [Math.PI / 2, .22]], ['Left', [-1, 0, 0], [-Math.PI / 2, .22]], ['Bottom', [0, -1, 0], [0, -1.5]]];
  function cubeFaces(b) { CUBE.cx = W - 64; CUBE.cy = 150; const s = CUBE.s; return FACES.map(([nm, n, v]) => { const ax = n[0] ? 0 : n[1] ? 1 : 2, a1 = (ax + 1) % 3, a2 = (ax + 2) % 3, pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const p = [0, 0, 0]; p[ax] = n[ax]; p[a1] = i; p[a2] = j; return [CUBE.cx + dot(p, b.r) * s, CUBE.cy - dot(p, b.u) * s]; }); return { nm, v, pts, vis: dot(n, b.f) < -.001, dep: dot(n, b.f) }; }).filter(f => f.vis); }
  const inPoly = (p, pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > p[1]) !== (pts[j][1] > p[1]) && p[0] < (pts[j][0] - pts[i][0]) * (p[1] - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0]) c = !c; return c; };
  let cubeHot = '';
  function drawCube(b) { const fs = cubeFaces(b); o2.save(); fs.sort((p, q) => q.dep - p.dep).forEach(f => { o2.beginPath(); f.pts.forEach((p, i) => i ? o2.lineTo(p[0], p[1]) : o2.moveTo(p[0], p[1])); o2.closePath(); o2.fillStyle = f.nm === cubeHot ? '#2f8cff' : 'rgba(225,230,238,.92)'; o2.fill(); o2.strokeStyle = '#6b7380'; o2.lineWidth = 1; o2.stroke(); const cx = f.pts.reduce((a, p) => a + p[0], 0) / 4, cy = f.pts.reduce((a, p) => a + p[1], 0) / 4; o2.fillStyle = f.nm === cubeHot ? '#fff' : '#2b3038'; o2.font = '600 10px system-ui,sans-serif'; o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.fillText(f.nm, cx, cy); }); o2.restore(); }
  const cubeAt = (px, py) => { if (Math.hypot(px - (W - 64), py - 150) > CUBE.s * 1.9) return null; const f = cubeFaces(basis()).sort((p, q) => p.dep - q.dep).find(f => inPoly([px, py], f.pts)); return f ? f.nm : 'in'; };
  function drawOver(b) { b = b || basis(); o2.setTransform(dpr, 0, 0, dpr, 0, 0); o2.clearRect(0, 0, W, H); o2.lineCap = 'round'; o2.lineJoin = 'round';
    const line = (pts, col, w, dash) => { o2.beginPath(); let st = false; pts.forEach(p => { const q = project(p, b); if (!q) { st = false; return; } st ? o2.lineTo(q.x, q.y) : o2.moveTo(q.x, q.y); st = true; }); o2.strokeStyle = col; o2.lineWidth = w; o2.setLineDash(dash || []); o2.stroke(); o2.setLineDash([]); };
    const ring = (p, r, col) => { const q = project(p, b); if (!q) return; o2.beginPath(); o2.arc(q.x, q.y, r, 0, 7); o2.strokeStyle = col; o2.lineWidth = 2.5; o2.stroke(); };
    const boxLines = (bx, col) => { const [l, h] = [bx.lo, bx.hi], c = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i & 1 ? h[0] : l[0], i & 2 ? h[1] : l[1], i & 4 ? h[2] : l[2]]); [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => line([c[i], c[j]], col, 2, [5, 4])); };
    V.sel.forEach(id => { if (id.startsWith('j:')) { const j = (A.doc.bw || []).find(x => 'j:' + x.id === id); if (j) line(wirePts(j), '#d8731a', 5); } else if (id.startsWith('s:')) { const s = (A.doc.bsup || []).find(x => 's:' + x.id === id); if (s) boxLines(supBox(s), '#d8731a'); } else { const i = A.doc.parts.find(x => x.id === id); if (i && i.bb) boxLines(partBox(i), '#d8731a'); } });
    drawCube(b);
    const dr = V.draft; if (dr && dr.d3) { const a = P3(dr.a), end = hov && hov.k === 'hole' ? P3(hov.g) : hov && hov.plane ? [hov.plane.x, TOP + 3, hov.plane.z] : a; line([a, [a[0], a[1] + 4, a[2]], [(a[0] + end[0]) / 2, Math.max(a[1], end[1]) + 9, (a[2] + end[2]) / 2], [end[0], end[1] + 4, end[2]], end], '#d8731a', 4, [8, 5]); ring(a, 9, '#d8731a'); }
    if (hov && hov.k === 'hole') ring(P3(hov.g), 8, '#d8731a'); }
  /* ---------- camera moves ---------- */
  function fitCam(keepAngle) { if (!bounds) { rebuild(); } if (!bounds) return; const asp = W / H, hf = 2 * Math.atan(th() * Math.min(1, asp)); cam.t = bounds.c.slice(); cam.dist = Math.max(120, bounds.r / Math.sin(hf / 2) * .82); if (!keepAngle) { cam.yaw = 0; cam.pit = .95; } dirty(); }
  const VIEWS = { angle: [0, .95], top: [0, 1.5], front: [0, .22], back: [Math.PI, .6] };
  tools.onclick = e => { const v = e.target.dataset && e.target.dataset.v; if (!v) return; [cam.yaw, cam.pit] = VIEWS[v]; fitCam(true); };
  /* ---------- pointer ---------- */
  let hov = null, drag = null; const ptrs = new Map(), pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const legTip = (px, py) => { const b = basis(); let best = null; B.insts().forEach(i => { if (!i.bb) return; B.legPos(i).forEach(l => { const q = project(P3([l.x, l.y]), b); if (!q) return; const d = Math.hypot(q.x - px, q.y - py); if (d < 12 && (!best || d < best.d)) { const df = A.def(i.def) || {}, p = (df.pins || []).find(z => String(z.n) === String(l.pin)) || {}; best = { d, t: (i.ref || df.name || '') + ' pin ' + l.pin + (p.name && p.name !== String(l.pin) ? ' · ' + p.name : '') }; } }); }); return best && best.t; };
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) {}; cv.focus && cv.focus({ preventScroll: true }); const [px, py] = pos(e); ptrs.set(e.pointerId, { x: px, y: py }); { const c = cubeAt(px, py); if (c && e.button === 0) { drag = { t: 'cube', nm: c, x: px, y: py, moved: false }; return; } }
    if (ptrs.size === 2) { const [p, q] = [...ptrs.values()]; drag = { t: 'pinch', d: Math.hypot(p.x - q.x, p.y - q.y), dist: cam.dist, mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2 }; V.draft && (V.draft = null); return; }
    if (e.button === 1 || e.button === 2 || e.shiftKey || S.space) { drag = { t: 'pan', x: px, y: py }; return; } if (e.button !== 0) return;
    if (A._3dSrc === 'pcb') { drag = { t: 'orbit', x: px, y: py, moved: false }; return; }
    /* while the simulation runs, a click works the switch or button under the pointer */
    if (A.simState && A.simState.active) { const ray = rayAt(px, py); let t0 = 1e9, id = null; B.insts().forEach(i => { if (!i.bb) return; const bx = partBox(i), t = boxHit(ray, bx.lo, bx.hi); if (t !== null && t < t0) { t0 = t; id = i.id; } });
      if (id && A.simPointer(id, 'down')) { A.bselect([id]); drag = { t: 'sim' }; dirty(); return; } }
    const hit = pick(px, py); hov = hit;
    if (S.tool === 'place' && S.placing) { if (hit && hit.g && hit.k !== 'part') { A.placePart(S.placing, 10 + A.doc.parts.length, 10, 0, 0); const inst = A.doc.parts[A.doc.parts.length - 1]; inst.bb = { x: hit.g[0], y: hit.g[1], rot: V.rot }; A.doc.master = 'build'; A.commit(); A.bselect([inst.id]); } else drag = { t: 'orbit', x: px, y: py, moved: false }; return; }
    if (V.draft && V.draft.d3) { if (hit && hit.k === 'hole') { A._finishJumper(hit.g); V.draft = null; } else { V.draft = null; } dirty(); return; }
    if (hit && hit.k === 'hole') { V.draft = { a: hit.g, via: [], d3: true, drag: false, x0: e.clientX, y0: e.clientY }; drag = { t: 'wire', x: px, y: py, moved: false }; dirty(); return; }
    if (hit && (hit.k === 'part' || hit.k === 'wire')) { const id = hit.id; if (e.shiftKey) { V.sel.has(id) ? V.sel.delete(id) : V.sel.add(id); A.bselect([...V.sel]); } else if (!V.sel.has(id)) A.bselect([id]);
      if (hit.k === 'part') drag = { t: 'move', ph: hit.plane || planeHit(rayAt(px, py), TOP), orig: null, moved: false }; return; }
    drag = { t: 'orbit', x: px, y: py, moved: false }; });
  cv.addEventListener('pointermove', e => { const [px, py] = pos(e), pr = ptrs.get(e.pointerId); if (pr) { pr.x = px; pr.y = py; }
    if (drag && drag.t === 'pinch' && ptrs.size >= 2) { const [p, q] = [...ptrs.values()], d = Math.hypot(p.x - q.x, p.y - q.y), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, b = basis(), s = cam.dist * th() * 2 / H; cam.dist = Math.max(60, Math.min(3000, drag.dist * drag.d / Math.max(10, d))); for (let i = 0; i < 3; i++) cam.t[i] += -b.r[i] * (mx - drag.mx) * s + b.u[i] * (my - drag.my) * s; drag.mx = mx; drag.my = my; dirty(); return; }
    if (drag && drag.t === 'cube') { const dx = px - drag.x, dy = py - drag.y; if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; if (drag.moved) { cam.yaw -= dx * .01; cam.pit = Math.max(-1.52, Math.min(1.52, cam.pit + dy * .01)); drag.x = px; drag.y = py; dirty(); } return; }
    { const c = cubeAt(px, py), n = c && c !== 'in' ? c : ''; if (n !== cubeHot) { cubeHot = n; dirty(); } }
    if (drag && drag.t === 'orbit') { const dx = px - drag.x, dy = py - drag.y; if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true; cam.yaw -= dx * .008; cam.pit = Math.max(-1.52, Math.min(1.52, cam.pit + dy * .008)); drag.x = px; drag.y = py; dirty(); return; }
    if (drag && drag.t === 'pan') { const b = basis(), s = cam.dist * th() * 2 / H, dx = px - drag.x, dy = py - drag.y; for (let i = 0; i < 3; i++) cam.t[i] += -b.r[i] * dx * s + b.u[i] * dy * s; drag.x = px; drag.y = py; dirty(); return; }
    if (drag && drag.t === 'move' && drag.ph) { const h = planeHit(rayAt(px, py), TOP); if (!h) return; const dx = Math.round((h.x - drag.ph.x) / U), dy = Math.round((h.z - drag.ph.z) / U); if (!drag.orig) { if (!dx && !dy) return; drag.orig = []; V.sel.forEach(k => { const p = A.doc.parts.find(x => x.id === k); if (p && p.bb) drag.orig.push([p.bb, p.bb.x, p.bb.y]); const s = (A.doc.bsup || []).find(x => 's:' + x.id === k); if (s) drag.orig.push([s, s.x, s.y]); }); } drag.moved = true; drag.orig.forEach(([o, x, y]) => { o.x = x + dx; o.y = y + dy; }); dirty(); return; }
    if (drag && drag.t === 'wire') { drag.moved = Math.hypot(px - drag.x, py - drag.y) > 6 || drag.moved; }
    hov = pick(px, py); const tip = legTip(px, py); A.pinTip && A.pinTip(tip, e.clientX, e.clientY); if (hov && hov.g) { const st = document.getElementById('stPos'); if (st) st.textContent = hov.g.join(', '); } dirty(); });
  cv.addEventListener('pointerup', e => { const [px, py] = pos(e); ptrs.delete(e.pointerId); const d = drag; if (ptrs.size < 2 && d && d.t === 'pinch') { drag = null; return; } if (!d) return; drag = null;
    if (d.t === 'sim') { A.simPointer(null, 'up'); dirty(); return; }
    if (d.t === 'cube') { if (!d.moved) { const f = FACES.find(x => x[0] === d.nm); if (f && f[2]) { [cam.yaw, cam.pit] = f[2]; if (d.nm === 'Top') cam.yaw = Math.round(cam.yaw / (Math.PI / 2)) * (Math.PI / 2); fitCam(true); } } return; }
    if (d.t === 'orbit' && !d.moved && !(S.tool === 'place' && S.placing)) { A.bselect([]); }
    if (d.t === 'move' && d.moved) { A.doc.master = 'build'; A.commit(); }
    if (d.t === 'wire') { const dr = V.draft; if (dr && d.moved) { const hit = pick(px, py); if (hit && hit.k === 'hole') { A._finishJumper(hit.g); V.draft = null; } else V.draft = null; } /* else: a plain click, so wait for the second hole */ dirty(); } });
  cv.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); drag = null; });
  cv.addEventListener('wheel', e => { e.preventDefault(); cam.dist = Math.max(60, Math.min(3000, cam.dist * Math.exp(e.deltaY * (e.ctrlKey ? .01 : .0015)))); dirty(); }, { passive: false });
  cv.setAttribute('tabindex', '0'); cv.addEventListener('keydown', e => { if (e.key.toLowerCase() === 'escape' && V.draft) { V.draft = null; dirty(); } }); /* every other key reaches the window handler once */
  /* ---------- on / off ---------- */
  const syncTabs = () => document.querySelectorAll('button[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === (on ? '3d' : A.mode)));
  function setOn(v) { if (!v && !on) return; if (v && !A.admin && A.coachActive && A.coachActive()) { A.toast('Exit the guide to use the 3D view', 2200); return; } v = v && (A.mode === 'build' || A._3dSrc === 'pcb'); if (v && !initGL()) { syncTabs(); return; } on = v; document.body.classList.toggle('is3d', on); V.draft = null; key = ''; count = 0; if (on) { resize(); rebuild(); fitCam(); document.getElementById('hint').textContent = 'Drag to turn the board. Drag from one hole to another to add a wire. Right-drag moves, scroll zooms.'; } else if (A.mode === 'build') { document.getElementById('hint').textContent = 'Drag from any hole to run a jumper wire. Pick a part on the left to place it. Click a part to move it. R rotates.'; if (A.bapply) A.bapply(); B.render(); } }
  document.getElementById('bFit').addEventListener('click', () => { if (on) fitCam(); });
  const r0 = B.render; B.render = function () { r0.apply(this, arguments); if (on) dirty(); };
  /* 3D is its own view next to Schematic and Build: Build stays flat 2D, 3D shows the same circuit */
  const sm = A.setMode; A.setMode = async function (m) {
    if (m === '3d') { A._3dSrc = A._3dNext || 'build'; A._3dNext = null; if (A._3dSrc !== 'pcb' && A.mode !== 'build') await sm.call(this, 'build'); setOn(true); syncTabs(); return; }
    setOn(false); const r = await sm.apply(this, arguments); syncTabs(); return r; };
  A.on(w => { if (on && (w === 'load' || w === 'change')) { key = ''; dirty(); } });
  A.set3D = v => { setOn(v); syncTabs(); }; A._3d = { cam, pick, project, partBox, dirty, isOn: () => on };
})();
