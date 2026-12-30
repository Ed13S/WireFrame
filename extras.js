/* Export menu, "Clean up", problem reports and the full-screen Projects screen. */
(function () {
  const A = window.App, $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- menus ---------- */
  const file = $('#fileMenu'), exp = $('#expMenu');
  $('#bExport').onclick = e => { e.stopPropagation(); file.hidden = true; exp.hidden = !exp.hidden; };
  $('#bFile').addEventListener('click', () => { exp.hidden = true; });
  document.addEventListener('click', () => { exp.hidden = true; });
  exp.onclick = e => { if (e.target.closest('[data-act]')) { exp.hidden = true; file.onclick(e); } };
  file.querySelectorAll('.subhead').forEach(b => b.onclick = e => { e.stopPropagation(); b.parentNode.classList.toggle('open'); });

  /* ---------- clean up ---------- */
  const signature = () => A.nets().filter(n => n.pins.length).map(n => n.pins.map(p => p.inst.ref + '.' + p.n).sort().join() + '|' + [...new Set(n.powerPins.map(p => p.inst.value || p.name))].sort().join()).filter(s => s.includes(',') || !s.endsWith('|')).sort().join(';');
  A.cleanUp = async (useLabels) => {
    if (A.mode !== 'sch') await A.setMode('sch');
    const old = A.doc, real = old.parts.filter(p => !(A.def(p.def) || {}).power);
    if (!real.length) return A.toast('There is nothing to clean up yet', 1800);
    if (new Set(real.map(p => p.ref)).size !== real.length) return A.toast('Two parts share a reference. Annotate the parts first.', 3000);
    const before = signature(), hist = A.hist.slice(), spec = A.docToSpec();
    const ncPins = []; real.forEach(p => A.pinsOf(p).forEach(q => { if ((old.nc || []).some(c => Math.abs(c.x - q.x) < .3 && Math.abs(c.y - q.y) < .3)) ncPins.push([p.ref, q.n]); }));
    /* keep the reading order: rows from top to bottom, left to right inside a row */
    const rows = []; let top = -1e9; real.slice().sort((a, b) => a.y - b.y).forEach(p => { if (p.y - top > 10) { rows.push([]); top = p.y; } rows[rows.length - 1].push(p); });
    const at = {}; let r = 0; rows.forEach(row => { row.sort((a, b) => a.x - b.x).forEach((p, i) => { at[p.ref] = { row: r + Math.floor(i / 5), col: i % 5, mir: p.mir }; }); r += Math.ceil(row.length / 5); });
    spec.parts.forEach(p => Object.assign(p, at[p.ref]));
    const undo = () => { A.doc = old; A.hist = hist; A.emit('load'); A.render(); };
    try {
      await A.buildFromSpec(spec, { replace: true, labels: useLabels });
      if (!useLabels && A.wireUp && !A.wireUp()) { undo(); return A.toast('Could not find a clear path for every wire, so nothing was moved.', 3500); }
      const nd = A.doc, byRef = new Map(real.map(p => [p.ref, p])); let seq = Math.max(old.seq, nd.seq);
      const parts = nd.parts.map(p => { const o = byRef.get(p.ref); return o ? Object.assign({}, o, { x: p.x, y: p.y, rot: p.rot, mir: p.mir }) : Object.assign({}, p, { id: 'p' + seq++ }); });
      A.doc = Object.assign({}, old, { parts, wires: nd.wires.map(w => Object.assign(w, { id: 'w' + seq++ })), labels: nd.labels.map(l => Object.assign(l, { id: 'l' + seq++ })), nc: [], seq, master: 'sch' });
      ncPins.forEach(([ref, n]) => { const p = parts.find(q => q.ref === ref), pin = p && A.pinsOf(p).find(q => q.n === n); if (pin) A.doc.nc.push({ id: 'q' + A.doc.seq++, x: pin.x, y: pin.y }); });
      if (signature() !== before) { undo(); return A.toast('Could not tidy this one without changing a connection, so nothing was moved.', 3500); }
      A.centerContent(); A.hist = hist; A.fut = []; A.commit(); A.emit('load'); A.render(); A.fit(); A.toast('Cleaned up. Undo brings the old layout back.', 2200);
    } catch (e) { console.error(e); undo(); A.toast('Could not clean up: ' + e.message, 3000); }
  };
  $('#bClean').onclick = () => A.cleanUp(false); $('#bNetClean').onclick = () => A.cleanUp(true);

  /* ---------- report a problem ---------- */
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const toPng = async (src, scale) => { const i = await load(src), c = document.createElement('canvas'), k = Math.min(scale, 1600 / i.width); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/png')); };
  async function screenshot() {
    try {
      if (window.wfShot) return await (await fetch(await window.wfShot())).blob();
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, preferCurrentTab: true });
      try { const v = document.createElement('video'); v.srcObject = stream; v.muted = true; await v.play(); await new Promise(r => setTimeout(r, 250)); const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); return await new Promise(r => c.toBlob(r, 'image/png')); }
      finally { stream.getTracks().forEach(t => t.stop()); }
    } catch (e) { /* not supported or declined: send a picture of the circuit instead */ }
    try { return await toPng('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(A.exportSVG({ tight: true, bg: true })), 2); } catch (e) { return null; }
  }
  async function circuitLink() { try { const m = A.doc.meta, keep = Object.assign({}, m); m.author = m.company = ''; const l = await A.shareLink(); Object.assign(m, keep); return l.length < 5500 ? l : ''; } catch (e) { return ''; } }
  A.reportProblem = async () => {
    const shot = await screenshot(), link = await circuitLink(), lesson = A.curLesson && A.curLesson(), host = $('#modalHost'), url = shot && URL.createObjectURL(shot);
    host.innerHTML = `<div class="back"><div class="modal"><header><b>Report a problem</b><button id="rpX" class="small">Close</button></header><div class="mb">
      <textarea id="rpNote" rows="4" placeholder="What went wrong? What did you expect?"></textarea>
      ${url ? `<img src="${url}" alt="Screenshot" style="max-width:100%;max-height:220px;border:1px solid var(--line)">` : ''}
      <p class="note">This opens a GitHub issue (you need a free GitHub account). <b>Issues are public</b>, so leave out names. The screenshot is copied for you: click in the issue and paste it.</p></div>
      <footer><button id="rpGo" class="accent">Open GitHub issue</button></footer></div></div>`;
    const close = () => { host.innerHTML = ''; if (url) URL.revokeObjectURL(url); };
    $('#rpX').onclick = close;
    $('#rpGo').onclick = async () => {
      const note = $('#rpNote').value.trim(); let copied = false;
      if (shot) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': shot })]); copied = true; } catch (e) { A.download('wireframe-problem.png', shot, 'image/png'); } }
      const how = !shot ? 'No screenshot was taken.' : copied ? 'Click on the empty line below and press ' + A.keyLabel('Ctrl+V') + ' to add the screenshot.' : 'Drag the downloaded wireframe-problem.png onto the empty line below.';
      const body = `**What happened**\n${note || '(no note)'}\n\n**Screenshot**\n<!-- ${how} -->\n\n\n**Details**\n- WireFrame ${A.VER} (${window.wfShot ? 'desktop app' : 'web'})\n- View: ${A.mode}\n- Lesson: ${lesson ? lesson.title + ' (' + lesson.id + ')' : 'none'}\n- Device: ${navigator.userAgent}\n${link ? '- [Open the circuit](' + link + ')\n' : ''}`;
      const issue = 'https://github.com/Ed13S/WireFrame/issues/new?title=' + encodeURIComponent('Problem: ' + (note.split('\n')[0].slice(0, 70) || (lesson ? lesson.title : 'WireFrame'))) + '&body=' + encodeURIComponent(body);
      host.querySelector('.mb').innerHTML = `<p><b>${esc(how.replace('the empty line below', 'the line under “Screenshot” in the issue'))}</b></p>${url ? `<img src="${url}" alt="Screenshot" style="max-width:100%;max-height:220px">` : ''}<p class="note">GitHub does not let a web page attach the picture for you.</p>`;
      host.querySelector('footer').innerHTML = `<button id="rpOpen" class="accent">Open the issue</button>`;
      $('#rpOpen').onclick = () => { window.open(issue, '_blank'); close(); };
    };
  };
  $('#bReport').onclick = A.reportProblem;

  /* ---------- projects screen (like KiCad's project manager) ---------- */
  const raw = id => { try { return JSON.parse(localStorage.getItem('wf_p_' + id) || 'null'); } catch (e) { return null; } };
  const hasPcb = o => !!(o && o.pcb && Object.keys(o.pcb.fp || {}).length);
  const fname = n => n.replace(/[^\w\- ]+/g, '').trim() || 'project';
  let sel = null;
  A.projectsDialog = () => {
    const P = A.projects, host = $('#modalHost'); P.save(); sel = sel && P.list().some(x => x.id === sel.id) ? sel : { id: P.cur, kind: 'sch' };
    const close = () => { host.innerHTML = ''; };
    const openAs = async (id, kind) => { if (id !== P.cur) P.open(id); close(); await A.setMode(kind); };
    const draw = () => {
      const list = P.list().sort((a, b) => b.updated - a.updated), cur = list.find(x => x.id === sel.id) || list[0], o = cur && raw(cur.id), pcb = hasPcb(o);
      const row = (x, kind, ext, icon) => `<button class="pfile${sel.id === x.id && sel.kind === kind ? ' on' : ''}" data-id="${x.id}" data-kind="${kind}">${icon} ${esc(fname(x.name))}.${ext}</button>`;
      host.innerHTML = `<div class="pscreen"><header><b>Projects</b><span class="grow"></span>${A.cloud ? A.cloud.buttons() : ''}<button id="pjX">Close</button></header>
        <div class="pbodyx"><nav><div class="row"><input id="pjName" placeholder="New project name" autocomplete="off"><button id="pjNew" class="accent">Create</button></div>
          ${list.map(x => `<div class="ptree"><div class="pname${x.id === P.cur ? ' cur' : ''}">📁 ${esc(x.name)}</div>${row(x, 'sch', 'wire_sch', '📄')}${hasPcb(raw(x.id)) ? row(x, 'pcb', 'wire_pcb', '🟩') : ''}</div>`).join('')}</nav>
          <section>${cur ? `<h3>${esc(cur.name)} · ${sel.kind === 'pcb' ? 'PCB' : 'Schematic'}</h3><div class="pprev">${P.thumb(cur.id) || '<em>Empty sheet</em>'}</div>
            <div class="row wrap"><button id="pjOpen" class="accent">Open ${sel.kind === 'pcb' ? 'PCB' : 'schematic'}</button>
            ${sel.kind === 'pcb' ? '<button id="pjToSch">Turn into schematic</button><button id="pjDelPcb" class="danger">Delete PCB only</button>' : `<button id="pjToPcb">${pcb ? 'Update the PCB from this schematic' : 'Turn into PCB'}</button>`}
            <button id="pjRen">Rename</button><button id="pjDup">Make a copy</button><button id="pjDel" class="danger">Delete</button></div>
            <p class="note">A schematic and its PCB stay linked: they share the same parts and connections.</p>` : ''}</section></div></div>`;
      $('#pjX').onclick = close;
      const mk = () => { P.newProject($('#pjName').value.trim() || 'Untitled project'); close(); A.setMode('sch'); };
      $('#pjNew').onclick = mk; $('#pjName').onkeydown = e => { if (e.key === 'Enter') mk(); e.stopPropagation(); };
      host.querySelectorAll('.pfile').forEach(b => { b.onclick = () => { sel = { id: b.dataset.id, kind: b.dataset.kind }; draw(); }; b.ondblclick = () => openAs(b.dataset.id, b.dataset.kind); });
      if (A.cloud) A.cloud.bind(host, draw);
      if (!cur) return;
      $('#pjOpen').onclick = () => openAs(cur.id, sel.kind);
      if ($('#pjToPcb')) $('#pjToPcb').onclick = () => openAs(cur.id, 'pcb');
      if ($('#pjToSch')) $('#pjToSch').onclick = async () => { const tidy = confirm('Open the schematic for this board.\n\nPress OK to also redraw it neatly, or Cancel to keep its current layout.'); await openAs(cur.id, 'sch'); if (tidy) await A.cleanUp(); };
      if ($('#pjDelPcb')) $('#pjDelPcb').onclick = async () => { if (!confirm('Delete only the PCB of "' + cur.name + '"? The schematic stays.')) return; if (cur.id !== P.cur) P.open(cur.id); if (A.mode === 'pcb' || (A._3d && A._3d.isOn())) await A.setMode('sch'); delete A.doc.pcb; A.commit(); P.save(); sel = { id: cur.id, kind: 'sch' }; A.projectsDialog(); };
      $('#pjRen').onclick = () => A.askText('Project name', cur.name, n => { if (n && n.trim()) { P.rename(cur.id, n.trim()); A.projectsDialog(); } });
      $('#pjDup').onclick = () => { P.duplicate(cur.id); draw(); };
      $('#pjDel').onclick = () => { if (P.list().length < 2) return A.toast('You need at least one project'); if (!confirm('Delete "' + cur.name + '" for good?')) return; const was = cur.id === P.cur; P.remove(cur.id); if (was) P.open(P.list()[0].id); sel = null; A.projectsDialog(); };
    };
    draw();
  };
})();
