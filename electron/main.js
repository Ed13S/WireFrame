const { app, BrowserWindow, ipcMain, shell, protocol, net, safeStorage } = require('electron');
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
// Serve the web app from an app:// address instead of file://, so fetch() of the KiCad library (lib/*.json) works.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);
function win() {
  const w = new BrowserWindow({ width: 1440, height: 900, title: 'WireFrame', backgroundColor: '#0a0a0a', webPreferences: { preload: path.join(__dirname, 'preload.js') } });
  w.loadURL('app://wireframe/index.html');
  w.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}
app.whenReady().then(() => {
  protocol.handle('app', req => { const u = new URL(req.url); let p = decodeURIComponent(u.pathname); if (p === '/' || !p) p = '/index.html';
    const full = path.normalize(path.join(__dirname, 'app', p)); if (!full.startsWith(path.join(__dirname, 'app'))) return new Response('forbidden', { status: 403 }); return net.fetch(pathToFileURL(full).toString()); });
  win();
});
const openWire = (w, f) => { try { const t = fs.readFileSync(f, 'utf8'); w.webContents.executeJavaScript('App.openText(' + JSON.stringify(t) + ',' + JSON.stringify(path.basename(f)) + ')'); } catch (e) {} };
let pendingFile = process.argv.find(a => /\.wire$/i.test(a)) || null;
app.on('open-file', (e, f) => { e.preventDefault(); const w = BrowserWindow.getAllWindows()[0]; if (w) openWire(w, f); else pendingFile = f; });
app.on('browser-window-created', (e, w) => w.webContents.on('did-finish-load', () => { if (pendingFile) { const f = pendingFile; pendingFile = null; setTimeout(() => openWire(w, f), 800); } }));
// The OpenRouter key is pasted once inside the app and kept encrypted (macOS Keychain-backed), never in the page or the repo.
// OPENROUTER_API_KEY in the environment still works and takes priority.
const keyFile = () => path.join(app.getPath('userData'), 'ai-key.bin');
function getKey() { if (process.env.OPENROUTER_API_KEY) return process.env.OPENROUTER_API_KEY; try { return safeStorage.decryptString(fs.readFileSync(keyFile())); } catch (e) { return ''; } }
ipcMain.handle('ai-key-tail', () => { const k = getKey(); return k ? k.slice(-4) : ''; });
ipcMain.handle('ai-has-key', () => !!getKey());
ipcMain.handle('ai-set-key', (_e, k) => { k = String(k || '').trim(); if (!/^sk-or-[\w-]{10,}$/.test(k)) throw new Error('That does not look like an OpenRouter key. It starts with sk-or-'); if (!safeStorage.isEncryptionAvailable()) throw new Error('This computer cannot store the key securely.'); fs.writeFileSync(keyFile(), safeStorage.encryptString(k)); return true; });
ipcMain.handle('ai-clear-key', () => { try { fs.unlinkSync(keyFile()); } catch (e) { /* nothing saved */ } return true; });
ipcMain.handle('ai', async (_e, prompt) => {
  const key = getKey(); if (!key) throw new Error('Paste your OpenRouter key into the box at the top of the AI window first.');
  const r = await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: { 'Authorization': 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify({ model: process.env.MODEL || 'openrouter/free', max_tokens: 8000, messages: [{ role: 'user', content: prompt }] }) });
  const j = await r.json(); if (!r.ok) throw new Error(j.error && j.error.message || 'AI error'); return (j.choices && j.choices[0] && j.choices[0].message.content) || '';
});
/* Google sign-in for the desktop app: system browser + loopback address + PKCE. No client secret is stored in the repo. */
const GID = '43837861519-8ukpjg07bj5bfehqutsasbte5saj0jup.apps.googleusercontent.com';
const gFile = n => path.join(app.getPath('userData'), n);
const gRead = n => { try { return safeStorage.decryptString(fs.readFileSync(gFile(n))); } catch (e) { return ''; } };
const gWrite = (n, v) => { if (safeStorage.isEncryptionAvailable()) fs.writeFileSync(gFile(n), safeStorage.encryptString(v)); };
/* secret.json is written only during the release build (from a private GitHub Actions secret). It is never committed. */
const gBuilt = () => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'secret.json'), 'utf8')).secret || ''; } catch (e) { return ''; } };
async function gToken(params) { const secret = gBuilt() || gRead('g-secret.bin'), body = new URLSearchParams(Object.assign({ client_id: GID }, params, secret ? { client_secret: secret } : {}));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body }), j = await r.json(); if (!r.ok) throw new Error(j.error_description || j.error || 'Google sign-in failed'); return j; }
function gBrowser() { const crypto = require('crypto'), verifier = crypto.randomBytes(48).toString('base64url'), state = crypto.randomBytes(16).toString('hex');
  return new Promise((ok, no) => { let redirect = ''; const srv = require('http').createServer(async (req, res) => { const q = new URL(req.url, redirect).searchParams; if (!q.get('code') && !q.get('error')) { res.end(); return; }
      res.setHeader('content-type', 'text/plain; charset=utf-8'); res.end('Done. You can close this tab and go back to WireFrame.'); clearTimeout(timer); srv.close();
      if (q.get('state') !== state || q.get('error')) return no(new Error('Sign-in was cancelled'));
      try { ok(await gToken({ grant_type: 'authorization_code', code: q.get('code'), code_verifier: verifier, redirect_uri: redirect })); } catch (e) { no(e); } });
    const timer = setTimeout(() => { srv.close(); no(new Error('Sign-in timed out')); }, 180000);
    srv.listen(0, '127.0.0.1', () => { redirect = 'http://127.0.0.1:' + srv.address().port; shell.openExternal('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: GID, redirect_uri: redirect, response_type: 'code', scope: 'https://www.googleapis.com/auth/drive.appdata', code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256', state, access_type: 'offline', prompt: 'consent' })); }); }); }
ipcMain.handle('google-login', async (_e, o) => { const rt = gRead('g-refresh.bin'); if (rt) { try { return (await gToken({ grant_type: 'refresh_token', refresh_token: rt })).access_token; } catch (e) { if (o && o.silent) throw e; } }
  if (o && o.silent) throw new Error('Not signed in'); const t = await gBrowser(); if (t.refresh_token) gWrite('g-refresh.bin', t.refresh_token); return t.access_token; });
ipcMain.handle('google-logout', () => { try { fs.unlinkSync(gFile('g-refresh.bin')); } catch (e) { /* not signed in */ } return true; });
ipcMain.handle('google-set-secret', (_e, v) => { gWrite('g-secret.bin', String(v || '').trim()); return true; });
ipcMain.handle('wf-shot', async e => (await BrowserWindow.fromWebContents(e.sender).webContents.capturePage()).toDataURL());

// In-place updates (no DMG): electron-updater reads latest-mac.yml from the GitHub release, downloads the zip, swaps the app and relaunches.
let au = null; try { au = require('electron-updater').autoUpdater; au.autoDownload = false; au.autoInstallOnAppQuit = true; } catch (e) { au = null; }
const say = (ch, v) => BrowserWindow.getAllWindows().forEach(w => w.webContents.send(ch, v));
if (au) { au.on('download-progress', p => say('wf-update-progress', Math.round(p.percent))); au.on('update-downloaded', () => say('wf-update-ready', true)); au.on('error', e => say('wf-update-error', String(e && e.message || e))); }
ipcMain.handle('wf-update-check', async () => { if (!au || !app.isPackaged) return { ok: false, err: 'Updates work in the installed app only.' }; try { const r = await au.checkForUpdates(); const v = r && r.updateInfo && r.updateInfo.version; return { ok: true, version: v, newer: !!(r && r.isUpdateAvailable) }; } catch (e) { return { ok: false, err: String(e.message || e) }; } });
ipcMain.handle('wf-update-download', async () => { try { await au.downloadUpdate(); return { ok: true }; } catch (e) { return { ok: false, err: String(e.message || e) }; } });
ipcMain.handle('wf-update-install', () => { setImmediate(() => au.quitAndInstall(false, true)); return true; });
app.on('window-all-closed', () => app.quit());
