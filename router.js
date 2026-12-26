/* Clean up: replace net labels with real right-angle wires (A* on the grid). */
(function () {
  const A = window.App;
  A.wireUp = () => {
    const d = A.doc, nets = A.nets().filter(n => n.labels.length);
    if (!nets.length) return true;
    const dead = new Set(), names = new Set(); nets.forEach(n => { n.wires.forEach(w => dead.add(w)); n.labels.forEach(t => names.add(t)); });
    const jobs = nets.map(n => ({ pts: n.pins.concat(n.powerPins).map(p => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100]) }));
    d.wires = d.wires.filter(w => !dead.has(w.id)); d.labels = d.labels.filter(l => !names.has(l.text));
    if (jobs.some(j => j.pts.some(p => !Number.isInteger(p[0]) || !Number.isInteger(p[1])))) return false;
    const boxes = d.parts.filter(p => !(A.def(p.def) || {}).power).map(p => A.worldBBox(p));
    const allPins = []; d.parts.forEach(p => A.pinsOf(p).forEach(q => allPins.push([q.x, q.y])));
    const xs = allPins.map(p => p[0]), ys = allPins.map(p => p[1]), X0 = Math.min(...xs) - 30, X1 = Math.max(...xs) + 30, Y0 = Math.min(...ys) - 30, Y1 = Math.max(...ys) + 30;
    const K = (x, y) => x + ',' + y, DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const solid = new Set(); boxes.forEach(b => { for (let x = Math.ceil(b.x0 + .3); x <= b.x1 - .3; x++) for (let y = Math.ceil(b.y0 + .3); y <= b.y1 - .3; y++) solid.add(K(x, y)); });
    /* cells used by wires that are already there: bit 1 = runs sideways, bit 2 = runs up and down, 4 = a corner or end */
    const used = new Map(), mark = (w, mine) => { const [x0, y0, x1, y1] = w, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), bit = y0 === y1 ? 1 : 2; for (let i = 0; i <= n; i++) { const k = K(x0 + Math.sign(x1 - x0) * i, y0 + Math.sign(y1 - y0) * i), c = used.get(k) || { f: 0, own: null }; if (c.own && c.own !== mine) c.f |= 4; c.f |= bit | (i === 0 || i === n ? 4 : 0); c.own = c.own || mine; used.set(k, c); } };
    d.wires.forEach(w => mark(w.p, 'other'));
    const pinSet = new Set(allPins.map(p => K(p[0], p[1])));
    const find = (from, to, job) => {
      const goal = K(to[0], to[1]), own = new Set(job.pts.map(p => K(p[0], p[1]))), h = (x, y) => Math.abs(x - to[0]) + Math.abs(y - to[1]);
      const heap = [], push = n => { heap.push(n); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; };
      const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= last.f) break; heap[i] = heap[c]; i = c; } heap[i] = last; } return top; };
      const best = new Map(); push({ x: from[0], y: from[1], dir: -1, g: 0, f: h(...from), prev: null });
      let tries = 200000;
      while (heap.length && tries--) {
        const n = pop(); if (K(n.x, n.y) === goal) { const path = []; for (let m = n; m; m = m.prev) path.unshift([m.x, m.y]); return path; }
        const here = used.get(K(n.x, n.y)), crossing = here && here.own !== job;
        for (let i = 0; i < 4; i++) {
          if (crossing && n.dir !== i) continue; /* never turn on top of another wire */
          const x = n.x + DIR[i][0], y = n.y + DIR[i][1], k = K(x, y); if (x < X0 || x > X1 || y < Y0 || y > Y1) continue;
          if (pinSet.has(k) && !own.has(k)) continue; if (solid.has(k) && k !== goal && !own.has(k)) continue;
          const c = used.get(k), axis = i < 2 ? 1 : 2; if (c && c.own !== job && (c.f & (4 | axis))) continue;
          const g = n.g + 1 + (n.dir >= 0 && n.dir !== i ? 3 : 0) + (c && c.own !== job ? 2 : 0), s = k + ',' + i; if (best.has(s) && best.get(s) <= g) continue; best.set(s, g); push({ x, y, dir: i, g, f: g + h(x, y), prev: n });
        }
      }
      return null;
    };
    jobs.sort((a, b) => a.pts.length - b.pts.length);
    for (const job of jobs) {
      const left = job.pts.slice(), done = [left.shift()];
      while (left.length) {
        let pick = null; left.forEach((p, i) => done.forEach(q => { const dist = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); if (!pick || dist < pick.dist) pick = { i, q, p, dist }; }));
        const path = find(pick.p, pick.q, job); if (!path) return false;
        let a = path[0];
        for (let i = 1; i < path.length; i++) { const c = path[i], nx = path[i + 1]; if (nx && (nx[0] - c[0]) === Math.sign(c[0] - a[0]) && (nx[1] - c[1]) === Math.sign(c[1] - a[1])) continue; const w = [a[0], a[1], c[0], c[1]]; d.wires.push({ id: A.id('w'), p: w }); mark(w, job); a = c; }
        done.push(pick.p); left.splice(pick.i, 1);
      }
    }
    return true;
  };
})();
