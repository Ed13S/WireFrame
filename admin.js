/* Admin mode: type "admin" in the "Make a lesson with AI" box. A convenience switch for this browser, not a security feature. */
(function () {
  const A = window.App, $ = s => document.querySelector(s);
  const get = () => { try { return JSON.parse(localStorage.getItem('wf_admin') || '{}'); } catch (e) { return {}; } };
  const prefs = Object.assign({ on: false, accent: '', zoom: 1, delay: 500, hideCard: false }, get());
  const keep = () => { try { localStorage.setItem('wf_admin', JSON.stringify(prefs)); } catch (e) { /* storage blocked */ } };
  let box = null, auto = 0;
  const stopAuto = () => { clearInterval(auto); auto = 0; const b = $('#adAuto'); if (b) b.textContent = 'Auto-play lesson'; };
  function look() {
    const r = document.documentElement.style; if (prefs.on && prefs.accent) r.setProperty('--accent', prefs.accent); else r.removeProperty('--accent');
    document.body.style.zoom = prefs.on && prefs.zoom !== 1 ? prefs.zoom : '';
    document.body.classList.toggle('adm-nocard', prefs.on && prefs.hideCard);
  }
  async function finishNow() {
    const c = A.coachInfo(), les = (c && c.lesson) || (A.curLesson && A.curLesson()); if (!les) return A.toast('Open a lesson first');
    stopAuto(); A.coachStop();
    if (A.mode === 'build') { A.projects.newProject(les.title); await A.setMode('build'); await A.coachBuildAuto(les); }
    else { if (A.mode !== 'sch') await A.setMode('sch'); await A.buildFromSpec(JSON.parse(JSON.stringify(les.spec)), { replace: true }); }
    if (les.code) { const m = A.doc.parts.find(p => A.isMCU && A.isMCU(p)); if (m) { A.doc.code = A.doc.code || {}; A.doc.code[m.id] = les.code; } }
    A.fit && A.fit(); A.toast('Circuit completed');
  }
  function autoPlay() {
    if (auto) return stopAuto();
    if (!A.coachInfo()) { const les = A.curLesson && A.curLesson(); if (!les) return A.toast('Open a lesson first'); A.coachStart(les, { view: A.mode === 'build' ? 'build' : 'sch' }); }
    let at = -1, tries = 0; $('#adAuto').textContent = 'Stop auto-play';
    auto = setInterval(() => { const c = A.coachInfo(); if (!c) return stopAuto(); if (c.i !== at) { at = c.i; tries = 0; } if (++tries > 4 && !c.final) return A.coachSkip(1); if (!A.coachDo() || (c.final && tries > 12)) stopAuto(); }, prefs.delay);
  }
  function panel() {
    if (box) { box.remove(); box = null; } stopAuto(); look(); if (!prefs.on) return;
    box = document.createElement('div'); box.id = 'adminBox';
    box.innerHTML = `<button id="adHead">⚙ Admin</button><div id="adBody" hidden>
      <button id="adDo">Do this step</button><button id="adSkip">Skip step</button><button id="adPrev">Back a step</button><button id="adAuto">Auto-play lesson</button><button id="adDone">Complete circuit now</button>
      <label>Auto-play speed <select id="adDelay"><option value="1200">Slow</option><option value="500">Normal</option><option value="200">Fast</option></select></label>
      <label>Accent colour <input type="color" id="adAccent" value="${prefs.accent || '#b4ff00'}"></label>
      <label>Size <select id="adZoom"><option value="0.9">Small</option><option value="1">Normal</option><option value="1.15">Large</option></select></label>
      <label><input type="checkbox" id="adCard"${prefs.hideCard ? ' checked' : ''}> Hide the guide card</label>
      <button id="adReset">Reset my look</button><button id="adOff">Turn admin off</button></div>`;
    document.body.appendChild(box);
    $('#adDelay').value = prefs.delay; $('#adZoom').value = prefs.zoom;
    $('#adHead').onclick = () => { $('#adBody').hidden = !$('#adBody').hidden; };
    $('#adDo').onclick = () => { if (!A.coachDo()) A.toast('Press Guide me on a lesson first'); }; $('#adSkip').onclick = () => A.coachSkip(1); $('#adPrev').onclick = () => A.coachSkip(-1);
    $('#adAuto').onclick = autoPlay; $('#adDone').onclick = finishNow;
    const set = (k, v) => { prefs[k] = v; keep(); look(); };
    $('#adDelay').onchange = e => set('delay', +e.target.value); $('#adAccent').oninput = e => set('accent', e.target.value); $('#adZoom').onchange = e => set('zoom', +e.target.value); $('#adCard').onchange = e => set('hideCard', e.target.checked);
    $('#adReset').onclick = () => { Object.assign(prefs, { accent: '', zoom: 1, delay: 500, hideCard: false }); keep(); panel(); };
    $('#adOff').onclick = () => A.setAdmin(false);
  }
  A.setAdmin = v => { A.admin = prefs.on = !!v; keep(); panel(); A.toast(v ? 'Admin mode on' : 'Admin mode off', 2000); };
  A.admin = prefs.on; panel();
})();
