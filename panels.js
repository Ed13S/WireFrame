/* Library panel, file menu, theme, checks. */
(function () {
  const A = window.App, S = A.S, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const L = A.L = { cat: 'All', q: '', lib: '', limit: 150 };
  const ORDER = ['Passive', 'Semiconductor', 'Source', 'Electromechanical', 'Power', 'Logic', 'Analog', 'Analog IC', 'Digital IC', 'MCU', 'Sensor', 'Display', 'Module', 'Connector'];
  const hay = d => (d.name + ' ' + (d.desc || '') + ' ' + (d.kw || '') + ' ' + (d.id || '') + ' ' + (d.cat || '')).toLowerCase();

  function renderCats() {
    const have = new Set(Object.values(A.LIB).filter(d => d.builtin).map(d => d.cat)); const cats = ['All', ...ORDER.filter(c => have.has(c)), 'My parts', 'KiCad library'];
    $('#cats').innerHTML = cats.map(c => `<button class="chip${L.cat === c ? ' on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  }
  const pins = () => { try { const p = JSON.parse(localStorage.getItem('wf_pins')); if (Array.isArray(p)) return p; } catch (e) { /* default */ } return ['LED', 'R', 'C', 'D', 'SW', 'GND', 'V5']; };
  const setPins = a => { try { localStorage.setItem('wf_pins', JSON.stringify(a)); } catch (e) { /* ignore */ } };
  const item = (d, thumb) => `<div class="pi" role="option" data-id="${esc(d.id)}" title="${esc(d.desc || d.name)}"><button class="pinb${pins().includes(d.id) ? ' on' : ''}" data-pin="${esc(d.id)}" title="${pins().includes(d.id) ? 'Unpin' : 'Pin to the top of this list'}">${pins().includes(d.id) ? '★' : '☆'}</button>${thumb ? ((A.mode === 'build' && A.thumbBuild && A.thumbBuild(d)) || A.thumb(d)) : '<svg viewBox="0 0 10 7"><rect x="1" y="1" width="8" height="5" fill="none" stroke="var(--muted)" stroke-width=".3" stroke-dasharray=".8 .6"/></svg>'}<span>${esc(d.name)}<small>${esc(d.desc || d.cat || d.lib || '')}</small></span></div>`;
  /* search results come from the index only: fetch each symbol when its row scrolls into view, then draw its icon */
  let seen = null;
  function lazyIcons(box) {
    if (seen) seen.disconnect();
    const draw = async row => { try { const d = await A.ensureDef(row.dataset.id), svg = row.querySelector(':scope > svg'); if (d && svg) svg.outerHTML = A.thumb(d); } catch (e) { /* keep the placeholder */ } };
    const rows = $$('.pi[data-id*=":"]', box);
    if (!window.IntersectionObserver) return rows.forEach(draw);
    seen = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { seen.unobserve(x.target); draw(x.target); } }), { root: box.scrollHeight > box.clientHeight ? box : null, rootMargin: '150px' });
    rows.forEach(r => seen.observe(r));
  }
  let token = 0;
  async function renderList() {
    const my = ++token, box = $('#partList'), q = L.q.trim().toLowerCase(); let html = '';
    const tools = L.cat === 'KiCad library' ? `<div class="row" style="margin:0 0 6px"><select id="libSel" aria-label="KiCad library"><option value="">All libraries (search)</option>${(A.kicadIndex ? A.kicadIndex.libs : []).map(l => `<option value="${esc(l.lib)}"${L.lib === l.lib ? ' selected' : ''}>${esc(l.lib)} (${l.count})</option>`).join('')}</select></div>` : '';
    const local = Object.values(A.LIB).filter(d => !d.kicad && (L.cat === 'All' || (L.cat === 'My parts' ? d.custom : d.cat === L.cat)) && (!q || q.split(/\s+/).every(w => hay(d).includes(w))));
    if (L.cat !== 'KiCad library') { const pd = (!q && L.cat === 'All') ? pins().map(id => A.LIB[id]).filter(Boolean) : []; if (pd.length) html += '<p class="muted pinhead">★ Pinned</p>' + pd.map(d => item(d, true)).join('') + '<p class="muted pinhead">' + (L.cat === 'All' ? 'All parts' : L.cat) + '</p>'; html += local.map(d => item(d, true)).join(''); if (!local.length && L.cat !== 'All') html += `<p class="muted">${L.cat === 'My parts' ? 'No parts yet. Use “+ New part” or the AI Assistant to make one.' : 'No matches.'}</p>`; }
    box.innerHTML = tools + html;
    if (L.cat === 'KiCad library' || (L.cat === 'All' && q.length >= 2)) {
      try { await A.loadKicadIndex(); } catch (e) { if (my === token) box.insertAdjacentHTML('beforeend', `<p class="muted">The KiCad library loads from the <code>lib/</code> folder, so it needs the page served over http(s) (GitHub Pages or the Mac app), not opened as a file.</p>`); return; }
      if (my !== token) return; const sel = $('#libSel'); if (sel && sel.options.length < 2) { renderList(); return; }
      let out = '', n = 0; const words = q.split(/\s+/).filter(Boolean);
      if (L.cat === 'KiCad library' && L.lib) { const arr = await A.loadKicadLib(L.lib); if (my !== token) return;
        const m = arr.filter(d => !q || words.every(w => hay(d).includes(w))); out = m.slice(0, L.limit).map(d => item(d, true)).join(''); n = m.length;
        if (n > L.limit) out += `<button id="more" class="small">Show more (${n - L.limit} left)</button>`; }
      else if (q) { const lim = L.cat === 'All' ? 40 : 150; const m = []; for (const [lib, name, desc, kw] of A.kicadIndex.parts) { const h = (name + ' ' + desc + ' ' + kw + ' ' + lib).toLowerCase(); if (words.every(w => h.includes(w))) { m.push({ id: lib + ':' + name, name, desc: desc || lib, lib }); if (m.length > lim * 3) break; } }
        m.sort((a, b) => (a.name.toLowerCase() === q ? -1 : 0) - (b.name.toLowerCase() === q ? -1 : 0) || a.name.length - b.name.length);
        out = (L.cat === 'All' ? '<p class="muted" style="margin:6px 2px">From the KiCad library</p>' : '') + m.slice(0, lim).map(d => item(d, false)).join(''); n = m.length; }
      else out = '<p class="muted">Pick a library above, or type to search all 17,000 KiCad symbols (for example “lm317” or “h-bridge”).</p>';
      box.insertAdjacentHTML('beforeend', out || '<p class="muted">No matches.</p>');
      if (q && !L.lib) lazyIcons(box);
    }
    if (S.placing) $$('.pi', box).forEach(e => e.classList.toggle('on', e.dataset.id === S.placing));
  }
  A.refreshLib = () => { renderCats(); renderList(); };
  $('#cats').onclick = e => { const b = e.target.closest('[data-cat]'); if (!b) return; L.cat = b.dataset.cat; L.limit = 150; renderCats(); renderList(); };
  let qt; $('#q').oninput = e => { L.q = e.target.value; L.limit = 150; clearTimeout(qt); qt = setTimeout(renderList, 120); };
  $('#partList').onclick = e => { const pb = e.target.closest('.pinb'); if (pb) { e.stopPropagation(); const id = pb.dataset.pin, a = pins(), i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.unshift(id); setPins(a); renderList(); return; } if (e.target.id === 'more') { L.limit += 150; renderList(); return; } const it = e.target.closest('.pi'); if (it) A.startPlacing(it.dataset.id); };
  $('#partList').onchange = e => { if (e.target.id === 'libSel') { L.lib = e.target.value; L.limit = 150; renderList(); } };

  /* ---------- file helpers ---------- */
  A.download = (name, data, type) => { const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const base = () => (A.doc.meta.title || 'schematic').replace(/[^\w\-]+/g, '_').replace(/^_+|_+$/g, '') || 'schematic';
  A.saveFile = () => { A.download(base() + '.wire', JSON.stringify(A.exportDoc(), null, 1), 'application/x-wireframe+json'); A.toast('Saved ' + base() + '.wire. Open it in WireFrame on any device.'); };
  A.openText = (text, name) => { try { const o = JSON.parse(text);
      if (Array.isArray(o) || (o.pins && o.draw)) { const arr = Array.isArray(o) ? o : [o]; arr.forEach(p => { if (p.pins && p.draw) A.addCustom(p); }); A.refreshLib(); A.toast('Imported ' + arr.length + ' part(s) into My parts'); return; }
      A.importDoc(o); A.toast('Opened ' + (name || 'sheet')); } catch (e) { A.toast('That file is not a WireFrame sheet'); } };
  async function toPNG(scale, sheet, bg, clip) { const svg = A.exportSVG(sheet ? { clip } : { tight: true, bg: !!bg, clip }); const img = new Image(); const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; }); const c = document.createElement('canvas'); c.width = img.width * scale / 1; c.height = img.height * scale; const x = c.getContext('2d'); x.scale(scale, scale); x.drawImage(img, 0, 0);
    return new Promise(r => c.toBlob(r, 'image/png')); }
  /* pick the download that suits this computer; anything else (phone, iPad, Linux) goes to the downloads page */
  const app = { url: '', name: '' };
  (function detect() {
    const ua = navigator.userAgent || '', set = (url, name) => { app.url = url; app.name = name; const m = $('#mDmg'); if (m && m.dataset.act === 'dmg') m.textContent = url ? 'Download app for ' + name : 'Download app'; };
    const arm = () => set(window.DMG_URL, 'Mac (Apple Silicon)'), intel = () => set(window.DMG_INTEL_URL, 'Mac (Intel)');
    if (/Windows/i.test(ua)) return set(window.WIN_URL, 'Windows');
    if (!/Macintosh/i.test(ua) || navigator.maxTouchPoints > 1) return set('', '');
    let gpu = ''; try { const g = document.createElement('canvas').getContext('webgl'), x = g.getExtension('WEBGL_debug_renderer_info'); gpu = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); } catch (e) { /* no WebGL */ }
    if (/Intel|AMD|Radeon|NVIDIA/i.test(gpu)) intel(); else arm();
    const u = navigator.userAgentData; if (u && u.getHighEntropyValues) u.getHighEntropyValues(['architecture']).then(v => { if (v.architecture === 'x86') intel(); else if (v.architecture === 'arm') arm(); }).catch(() => {});
  })();
  const acts = {
    new() { if (A.doc.parts.length && !confirm('Start a new sheet? Unsaved changes will be lost (your parts library is kept).')) return; A.doc = A.newDoc(); A.hist = []; A.fut = []; A.commit(); A.emit('load'); },
    open() { $('#fileIn').click(); }, save() { A.saveFile(); },
    async png() { try { A.download(base() + '.png', await toPNG(2), 'image/png'); } catch (e) { A.toast('PNG export failed in this browser; try SVG'); } },
    async copyimg() { try { const b = await toPNG(2, false, false, true); await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); A.toast('Copied diagram (no info box)'); } catch (e) { A.toast('Clipboard blocked here; use Export PNG'); } },
    async copyimginfo() { try { const b = await toPNG(2, true, false, true); await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); A.toast('Copied diagram with info box'); } catch (e) { A.toast('Clipboard blocked here; use Export PNG (sheet)'); } },
    async copysvg() { try { await navigator.clipboard.writeText(A.exportSVG({ tight: true })); A.toast('Copied SVG to clipboard'); } catch (e) { A.toast('Clipboard blocked here; use Export SVG'); } },
    async pngsheet() { try { A.download(base() + '-sheet.png', await toPNG(2, true), 'image/png'); } catch (e) { A.toast('PNG export failed'); } },
    keys() { A.shortcutsDialog(); },
    pdf() { const svg = A.exportSVG({ bg: true }).replace(/ width="\d+" height="\d+"/, ' style="width:100%;height:auto"'), w = window.open('', '_blank'); if (!w) { A.toast('Allow pop-ups, then try again'); return; } w.document.write('<!doctype html><title>' + base() + '</title><style>@page{size:A4 landscape;margin:8mm}body{margin:0}svg{width:100%;height:auto;max-height:190mm}</style>' + svg); w.document.close(); w.focus(); setTimeout(() => { w.print(); }, 400); A.toast('Choose "Save as PDF" in the print window', 3500); },
    svg() { A.download(base() + '.svg', A.exportSVG({ tight: true }), 'image/svg+xml'); },
    net() { A.download(base() + '-netlist.txt', A.netlistText()); },
    libexp() { if (!A.custom.length) return A.toast('You have no custom parts yet'); A.download('my-parts.json', JSON.stringify(A.custom, null, 1), 'application/json'); },
    async upd() { const U = window.wfUpdate; if (!confirm('Check for a WireFrame update?\n\nIf one is found you will be asked again before anything is downloaded.')) return; A.toast('Checking for updates…', 1500); const r = await U.check(); if (!r.ok) { A.toast(r.err || 'Could not check for updates', 4000); return; } if (!r.newer) { A.toast('WireFrame is up to date (' + A.VER + ')', 3000); return; }
      if (!confirm('WireFrame ' + r.version + ' is available (you have ' + A.VER + ').\n\nUpdate now? It downloads in the background, then WireFrame restarts. Save your work first.')) return;
      U.on('progress', p => A.toast('Downloading update… ' + p + '%', 1200)); U.on('ready', () => { if (confirm('Update downloaded. Restart WireFrame now?')) U.install(); }); U.on('error', e => A.toast('Update failed: ' + e, 5000));
      const d = await U.download(); if (!d.ok) A.toast('Update failed: ' + d.err, 5000); },
    dmg() { if (app.url) window.open(app.url, '_self'); else acts.releases(); },
    releases() { window.open('https://ed13s.github.io/downloads.html', '_blank'); },
    libimp() { $('#fileIn').dataset.mode = 'lib'; $('#fileIn').click(); },
    example() { A.examplesDialog && A.examplesDialog(); }
  };
  $('#fileIn').accept = '.wire,.json,.kicad_sym,.kicad_sch,application/json';
  $('#fileIn').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const t = await f.text();
    if (/\.kicad_sch$/i.test(f.name)) A.importKicadSch(t, f.name); else if (/\.kicad_sym$/i.test(f.name)) { if (A.importKicadSym) A.importKicadSym(t, f.name); else A.toast('KiCad import is not available'); } else A.openText(t, f.name); };
  const menu = $('#fileMenu'); $('#bFile').onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; };
  document.addEventListener('click', () => menu.hidden = true);
  if (window.wfUpdate) { const m = $('#mDmg'); if (m) { m.textContent = 'Update WireFrame'; m.dataset.act = 'upd'; } }
  menu.onclick = e => { const b = e.target.closest('[data-act]'); if (b) { menu.hidden = true; (acts[b.dataset.act] || A.interopActs[b.dataset.act])(); } };
  addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', async e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (!f) return; const t = await f.text(); /\.kicad_sch$/i.test(f.name) ? A.importKicadSch(t, f.name) : /\.kicad_sym$/i.test(f.name) ? A.importKicadSym && A.importKicadSym(t, f.name) : A.openText(t, f.name); });

  /* ---------- theme ---------- */
  const themes = ['dark', 'light', 'auto']; let th = 'dark'; try { th = localStorage.getItem('ss_theme') || 'dark'; } catch (e) {}
  const applyTheme = () => { if (th === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = th; $('#bTheme').textContent = 'Theme: ' + th; try { localStorage.setItem('ss_theme', th); } catch (e) {} };
  $('#bTheme').onclick = () => { th = themes[(themes.indexOf(th) + 1) % 3]; applyTheme(); }; applyTheme();

  /* ---------- checks ---------- */
  A.runCheck = () => { A.propsOpen && A.propsOpen(true); const r = A.erc(); let simMsgs = [];
    try { const Sm = A.Sim; if (Sm && !Sm.running && A.doc.parts.length) { Sm.build(); simMsgs = Sm.errors.map(t => ({ kind: 'bad', text: t })).concat(Sm.warnings.map(t => ({ kind: 'warn', text: t }))); } } catch (e) {}
    const seen = new Set(); const all = r.concat(simMsgs).filter(m => !seen.has(m.text) && seen.add(m.text)); all.sort((a, b) => (a.kind === 'bad' ? 0 : 1) - (b.kind === 'bad' ? 0 : 1));
    const box = $('#msgs'); S.marks = all.filter(x => x.x !== undefined).map(x => ({ x: x.x, y: x.y }));
    const nb = all.filter(m => m.kind === 'bad').length, nw = all.length - nb;
    box.innerHTML = all.length ? `<div class="msg ${nb ? 'bad' : 'warn'}"><b>${nb} error${nb === 1 ? '' : 's'}, ${nw} warning${nw === 1 ? '' : 's'}</b>. Click one to jump to it. <button id="bCopyAll" class="small">Copy all</button>${nb && A.aiFix && A.aiAsk ? ' <button id="bFixAI" class="small" title="Asks the AI to rebuild the circuit with these errors fixed. Your sheet is kept if it fails.">Fix with AI</button>' : ''}${all.some(m => /^Unconnected pin/.test(m.text)) ? ' <button id="bAutoNC" class="small">Add no-connect flags to all unconnected pins</button>' : ''} <button id="bFixLocal" class="small" title="Renames duplicate references, removes zero-length wires and flags unused pins. No AI used.">Auto-fix (no AI)</button></div>` + all.map((m, i) => `<div class="msg ${m.kind === 'bad' ? 'bad' : 'warn'}" data-i="${i}">${m.kind === 'bad' ? '✖ ' : '⚠ '}${esc(m.text)}${A.why && A.why(m.text) ? '<div class="why">' + esc(A.why(m.text)) + '</div>' : ''}</div>`).join('') : '<div class="msg ok">No problems found. Pins, wires, labels, power, ground, shorts and the simulator setup all look fine.</div>';
    box.querySelectorAll('[data-i]').forEach(el => el.onclick = () => { A.jumpTo(all[+el.dataset.i]); return; const m = all[+el.dataset.i]; if (m.x === undefined) { const mm = /\b([A-Z]{1,3}\d+)\b/.exec(m.text || ''), pt = mm && A.doc.parts.find(p => p.ref === mm[1]); if (!pt) { A.toast('This message is about the whole circuit, so there is nothing to jump to', 2200); return; } const b = A.worldBBox(pt); m.x = (b.x0 + b.x1) / 2; m.y = (b.y0 + b.y1) / 2; S.sel = new Set([pt.id]); } const v = S.view, rect = $('#svg').getBoundingClientRect(); v.tx = rect.width / 2 - m.x * v.sc; v.ty = rect.height / 2 - m.y * v.sc; A.applyView(); A.render(); });
    const ca = $('#bCopyAll'); if (ca) ca.onclick = () => { const txt = 'WireFrame ' + A.VER + ' check results for "' + (A.doc.meta.title || 'circuit') + '" (' + nb + ' errors, ' + nw + ' warnings)\n' + all.map((m, i) => (i + 1) + '. [' + (m.kind === 'bad' ? 'ERROR' : 'WARNING') + '] ' + m.text + (m.x !== undefined ? ' (at ' + Math.round(m.x) + ', ' + Math.round(m.y) + ')' : '')).join('\n');
      const done = () => A.toast('Copied ' + all.length + ' messages. Paste them into an AI chat.', 2200);
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt) : Promise.reject()).then(done, () => { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { A.toast('Could not copy', 2200); } t.remove(); }); };
    const fx = $('#bFixAI'); if (fx) fx.onclick = async () => { fx.disabled = true; fx.textContent = 'Asking the AI…'; try { await A.aiFix(all.filter(m => m.kind === 'bad').map(m => m.text)); A.toast('Rebuilt with fixes. Check the result.', 2600); } catch (e) { fx.disabled = false; fx.textContent = 'Fix with AI'; A.toast('AI fix failed: ' + e.message, 3000); } };
    const fl = $('#bFixLocal'); if (fl) fl.onclick = () => { const n = A.autoFix(); A.toast(n ? 'Fixed ' + n + ' thing(s)' : 'Nothing to fix automatically', 2200); A.runCheck(); };
    const an = $('#bAutoNC'); if (an) an.onclick = () => { A.autoNC(); A.runCheck(); };
    A.render(); };
  $('#bERC').onclick = A.runCheck; $('#bExamples').onclick = () => A.examplesDialog && A.examplesDialog();
  $('#bNewPart').onclick = () => A.newPartDialog && A.newPartDialog();
  renderCats(); renderList();
})();
