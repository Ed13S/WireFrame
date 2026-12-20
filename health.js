/* Health: catches runtime errors and odd internal states, lets the user send a report, explains Check messages, and fixes common problems locally (no AI). */
(() => {
  const A = window.App, $ = s => document.querySelector(s), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const log = A.errLog = []; const seen = new Set();
  const add = (kind, msg, extra) => { const key = kind + msg; if (seen.has(key)) return; seen.add(key); log.push({ t: new Date().toISOString(), kind, msg: String(msg).slice(0, 400), extra: extra ? String(extra).slice(0, 600) : '' }); if (log.length > 30) log.shift(); badge(); };
  addEventListener('error', e => add('error', e.message || 'Script error', (e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno + '\n' + (e.error && e.error.stack || '')));
  addEventListener('unhandledrejection', e => add('promise', e.reason && e.reason.message || e.reason || 'Unhandled promise rejection', e.reason && e.reason.stack));
  /* ---- "something funny" checks, run after each change ---- */
  const odd = () => { const d = A.doc; if (!d) return; const bad = v => typeof v !== 'number' || !isFinite(v);
    (d.parts || []).forEach(p => { if (bad(p.x) || bad(p.y)) add('odd', 'Part ' + p.ref + ' has an invalid position'); else if (Math.abs(p.x) > 5e4 || Math.abs(p.y) > 5e4) add('odd', 'Part ' + p.ref + ' is extremely far off the sheet'); if (!A.def(p.def)) add('odd', 'Part ' + p.ref + ' uses a missing definition (' + p.def + ')'); });
    (d.wires || []).forEach(w => { if (!w.p || w.p.length !== 4 || w.p.some(bad)) add('odd', 'A wire has invalid coordinates'); });
    const ids = new Set(); [...(d.parts || []), ...(d.wires || [])].forEach(o => { if (ids.has(o.id)) add('odd', 'Two objects share the id ' + o.id); ids.add(o.id); });
    try { const S = A.Sim; if (S && S.running && S.v && S.v.some(v => !isFinite(v))) add('odd', 'The simulator produced a non-finite voltage (NaN or Infinity). Check for a loop of ideal sources or a missing resistor.'); } catch (e) { /* ignore */ } };
  A.on && A.on(() => { try { odd(); } catch (e) { add('error', 'health check failed: ' + e.message); } });
  setInterval(() => { try { odd(); } catch (e) { /* ignore */ } }, 5000);
  /* ---- over-rating warnings while the simulator runs ---- */
  const warned = new Set(); let was = false;
  setInterval(() => { try { const S = A.Sim, ss = A.simState; if (!S || !ss || !ss.active) { if (was) { warned.clear(); was = false; } return; } was = true;
    (S.els || []).forEach(e => { const i = e.inst; if (!i || warned.has(i.id) || !e.n) return; const dv = S.v[e.n[0]] - S.v[e.n[1]]; let m = '';
      if ((e.t === 'R') && e.r > 0) { const P = dv * dv / e.r, lim = i.pw > 0 ? +i.pw : .25; if (P > lim * 1.05) m = i.ref + ' is dissipating ' + P.toFixed(2) + ' W but is rated ' + lim + ' W. It would overheat. Use a higher power rating or a bigger resistance.'; }
      else if (e.t === 'C') { const lim = i.vr > 0 ? +i.vr : (i.def === 'CP' ? 16 : 50); if (Math.abs(dv) > lim) m = i.ref + ' has ' + Math.abs(dv).toFixed(1) + ' V across it but is rated ' + lim + ' V. It could fail.'; if (i.def === 'CP' && dv < -0.7 && !m) m = i.ref + ' is connected backwards (negative on the + side). Electrolytic capacitors can burst this way.'; }
      if (m) { warned.add(i.id); A.toast('⚠ ' + m, 6000); } }); } catch (e) { /* ignore */ } }, 600);
  /* ---- report UI ---- */
  let b = null;
  function badge() { const st = $('#status'); if (!st) return; if (!b) { b = document.createElement('button'); b.className = 'small'; b.id = 'bHealth'; b.style.cssText = 'background:#8a1c1c;color:#fff;margin-left:6px'; b.onclick = () => A.reportDialog(); st.insertBefore(b, st.querySelector('.grow')); } b.textContent = '⚠ ' + log.length + ' issue' + (log.length === 1 ? '' : 's') + ' · Report'; }
  const text = () => 'WireFrame ' + A.VER + ' (' + (A.mode || '') + ') · ' + navigator.userAgent + '\nSheet: ' + ((A.doc.meta && A.doc.meta.title) || '') + ', ' + A.doc.parts.length + ' parts, ' + A.doc.wires.length + ' wires\n\n' + log.map((l, i) => (i + 1) + '. [' + l.kind + '] ' + l.msg + (l.extra ? '\n   ' + l.extra.replace(/\n/g, '\n   ') : '')).join('\n');
  A.reportDialog = () => { const h = $('#modalHost'); const t = text(); h.innerHTML = `<div class="back"><div class="modal"><header><b>Report a problem</b><button id="hX" class="small">Close</button></header><div class="mb"><p class="note">WireFrame noticed something odd. This report has no personal data: version, browser, part counts and the error text. Nothing is sent unless you press a button.</p><textarea id="hT" rows="12" readonly style="width:100%">${esc(t)}</textarea></div><footer><button id="hCopy">Copy</button><a id="hGh" class="accent" target="_blank" rel="noopener" href="https://github.com/Ed13S/WireFrame/issues/new?title=${encodeURIComponent('Bug report: ' + (log[log.length - 1] ? log[log.length - 1].msg.slice(0, 60) : 'problem'))}&body=${encodeURIComponent('```\n' + t.slice(0, 5500) + '\n```')}">Open GitHub issue</a><button id="hClr">Clear</button></footer></div></div>`;
    $('#hX').onclick = () => h.innerHTML = ''; $('#hCopy').onclick = () => { $('#hT').select(); try { document.execCommand('copy'); A.toast('Copied'); } catch (e) { /* ignore */ } };
    $('#hClr').onclick = () => { log.length = 0; seen.clear(); if (b) { b.remove(); b = null; } h.innerHTML = ''; }; };
  /* ---- plain-language reasons for Check messages ---- */
  const WHY = [[/Unconnected pin/, 'A floating pin picks up noise and the part may not work. Wire it, or add a no-connect flag if it is meant to be unused.'], [/goes nowhere/, 'A wire that ends in the air carries no current.'], [/Short circuit/, 'Two different supplies are joined, so a huge current would flow (I = V / almost 0 Ω).'], [/no ground|No ground|Add a ground/i, 'Voltages are measured against 0 V. Without a ground symbol the simulator has no reference.'], [/no value/, 'Without a value the part cannot be simulated or built.'], [/Reference/, 'Two parts share a name, so a parts list or code would confuse them.'], [/sits exactly on top/, 'Overlapping parts look connected but are not.'], [/Label .* only used once/, 'Labels join wires only when the same text appears twice.'], [/same wire, so they become one net/, 'Two different names on one wire means the net has two names: one is probably a typo.'], [/LED/i, 'An LED has almost no resistance once it conducts, so a series resistor sets the current: R = (Vs − Vf) / I.'], [/non-finite|NaN/, 'The maths could not settle. This usually means a loop of ideal voltage sources or a node with no path to ground.']];
  A.why = t => { const m = WHY.find(w => w[0].test(t)); return m ? m[1] : ''; };
  /* ---- local fixes, no AI ---- */
  A.autoFix = () => { const d = A.doc; let n = 0;
    const cnt = {}; d.parts.forEach(p => { const r = p.ref || ''; if (!r || r.startsWith('#')) return; if (cnt[r]) { const pre = (r.match(/^[A-Za-z]+/) || ['U'])[0]; let k = 1; while (d.parts.some(q => q.ref === pre + k)) k++; p.ref = pre + k; n++; } cnt[r] = 1; });
    const w0 = d.wires.length; d.wires = d.wires.filter(w => !(w.p[0] === w.p[2] && w.p[1] === w.p[3])); n += w0 - d.wires.length;
    const before = (d.nc || []).length; try { A.autoNC && A.autoNC(); } catch (e) { /* ignore */ } n += ((d.nc || []).length - before);
    if (n) A.commit(); A.render(); return n; };
})();
