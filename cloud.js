/* Sign in with Google and keep projects in the hidden app folder of the user's own Google Drive. */
(function () {
  const A = window.App, SCOPE = 'https://www.googleapis.com/auth/drive.appdata', FILE = 'wireframe-projects.json', API = 'https://www.googleapis.com';
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }, del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage blocked */ } } };
  let token = '', until = 0, busy = null, timer = 0, client = null, warned = false;
  /* keep the web sign-in across reloads of this tab (it lasts about an hour) */
  try { const t = JSON.parse(sessionStorage.getItem('wf_gtok') || '{}'); if (t.until > Date.now()) { token = t.token; until = t.until; } } catch (e) { /* storage blocked */ }
  const gis = () => new Promise((ok, no) => { if (window.google && google.accounts) return ok(); const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => no(new Error('Could not reach Google. Are you online?')); document.head.appendChild(s); });
  async function getToken(silent) {
    if (token && Date.now() < until) return token;
    if (window.wfGoogle) token = await window.wfGoogle.login({ silent });
    else { if (silent) throw new Error('Sign in again'); await gis(); token = await new Promise((ok, no) => { client = client || google.accounts.oauth2.initTokenClient({ client_id: window.GOOGLE_CLIENT_ID, scope: SCOPE, callback: () => {} }); client.callback = r => r.access_token ? ok(r.access_token) : no(new Error(r.error_description || r.error || 'Sign-in failed')); client.error_callback = () => no(new Error('Sign-in window was closed')); client.requestAccessToken(); }); }
    until = Date.now() + 50 * 60000; warned = false; try { if (!window.wfGoogle) sessionStorage.setItem('wf_gtok', JSON.stringify({ token, until })); } catch (e) { /* storage blocked */ } return token;
  }
  async function api(path, opt) { const r = await fetch(API + path, Object.assign({}, opt, { headers: Object.assign({ Authorization: 'Bearer ' + token }, (opt || {}).headers) })); if (r.status === 401) { token = ''; throw new Error('Sign in again'); } if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error((j.error && j.error.message) || 'Google Drive error ' + r.status); } return r; }
  const tombs = () => { try { return JSON.parse(ls.get('wf_deleted') || '{}'); } catch (e) { return {}; } };
  /* newest copy of each project wins; deletions are remembered so they do not come back */
  A.cloudMerge = remote => {
    const P = A.projects, dead = Object.assign({}, remote.deleted, tombs()), mine = new Map(P.list().map(x => [x.id, x])); let changedOpen = false;
    (remote.projects || []).forEach(r => { const m = mine.get(r.id); if (dead[r.id] >= r.updated || (m && m.updated >= r.updated)) return; mine.set(r.id, { id: r.id, name: r.name, updated: r.updated }); if (r.doc) ls.set('wf_p_' + r.id, JSON.stringify(r.doc)); if (r.id === P.cur) changedOpen = true; });
    mine.forEach((x, id) => { if (dead[id] >= x.updated && id !== P.cur) { mine.delete(id); ls.del('wf_p_' + id); } });
    P.saveList([...mine.values()]); ls.set('wf_deleted', JSON.stringify(dead));
    if (changedOpen) { const id = P.cur; P.cur = null; P.open(id); }
    return { deleted: dead, projects: [...mine.values()].map(x => Object.assign({}, x, { doc: JSON.parse(ls.get('wf_p_' + x.id) || 'null') })) };
  };
  async function sync(silent) {
    if (busy) return busy;
    return busy = (async () => {
      await getToken(silent); A.projects.save();
      const found = await (await api('/drive/v3/files?spaces=appDataFolder&fields=files(id)&q=' + encodeURIComponent("name='" + FILE + "'"))).json(); let id = found.files[0] && found.files[0].id;
      const remote = id ? await (await api('/drive/v3/files/' + id + '?alt=media')).json() : {};
      const data = A.cloudMerge(remote);
      if (!id) id = (await (await api('/drive/v3/files', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: FILE, parents: ['appDataFolder'] }) })).json()).id;
      await api('/upload/drive/v3/files/' + id + '?uploadType=media', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
      ls.set('wf_google', '1'); ls.set('wf_synced', String(Date.now()));
    })().finally(() => { busy = null; });
  }
  const P = A.projects, remove = P.remove, save = P.save;
  P.remove = id => { const d = tombs(); d[id] = Date.now(); ls.set('wf_deleted', JSON.stringify(d)); remove(id); };
  /* upload a little while after a change, only while the sign-in is still fresh (never opens a pop-up by itself) */
  P.save = () => { save(); if (ls.get('wf_google') && !busy && Date.now() < until) { clearTimeout(timer); timer = setTimeout(() => sync(true).catch(() => {}), 8000); } };
  /* automatic sync: at start, every 2 minutes, and when you leave or come back to the app */
  function autoSync() {
    if (!ls.get('wf_google') || busy || !navigator.onLine || (A.coachActive && A.coachActive()) || $('#modalHost').firstChild || pointer) return;
    if (!window.wfGoogle && Date.now() >= until) { if (!warned) { warned = true; A.toast('Google sync is paused. Open Projects and press Sync with Google.', 4000); } return; }
    sync(true).catch(() => {});
  }
  const $ = s => document.querySelector(s); let pointer = false;
  addEventListener('pointerdown', () => { pointer = true; }, true); ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { pointer = false; }, true));
  setInterval(autoSync, 120000); setTimeout(autoSync, 4000);
  document.addEventListener('visibilitychange', autoSync); addEventListener('online', autoSync);

  A.cloud = {
    auto: autoSync,
    sync,
    buttons: () => ls.get('wf_google') ? '<button id="gSync" class="accent">⟳ Sync with Google</button><button id="gOut">Sign out</button>' : '<button id="gSync" class="accent">Sign in with Google</button>',
    bind(host, redraw) {
      const b = host.querySelector('#gSync'), o = host.querySelector('#gOut');
      if (b) b.onclick = async () => { b.disabled = true; try { await sync(false); A.toast('Projects saved to your Google account', 2200); redraw(); } catch (e) { b.disabled = false; const m = String(e.message || e); if (window.wfGoogle && /client_secret/.test(m)) { A.askText('Google needs the desktop client secret once (kept encrypted on this computer)', '', async v => { if (v && v.trim()) { await window.wfGoogle.setSecret(v); A.toast('Saved. Press Sign in again.', 2500); } redraw(); }); } else A.toast(m.replace(/^Error invoking remote method '[^']*': (Error: )?/, ''), 4000); } };
      if (o) o.onclick = () => { if (window.wfGoogle) window.wfGoogle.logout(); else if (token && window.google) google.accounts.oauth2.revoke(token, () => {}); token = ''; until = 0; ls.del('wf_google'); try { sessionStorage.removeItem('wf_gtok'); } catch (e) { /* storage blocked */ } redraw(); };
    }
  };
})();
