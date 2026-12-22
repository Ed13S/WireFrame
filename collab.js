/* WireFrame: live shared circuits. Two or more people edit one circuit; each edit appears on everyone's copy.
   Same computer: browser tabs talk directly. Different computers: a direct peer-to-peer link (PeerJS, loaded only when you start or join). */
(function () {
  const A = window.App, $ = (s, r) => (r || document).querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const me = Math.random().toString(36).slice(2, 8), host = () => $('#modalHost');
  let code = '', isHost = false, bc = null, peer = null, conns = [], names = {}, applying = false, timer = 0, lastJs = '', netMsg = '', seen = new Set();
  const myName = () => { try { return localStorage.wf_name || ''; } catch (e) { return ''; } };
  const chip = (() => { const b = document.createElement('button'); b.id = 'collabChip'; b.className = 'small'; b.hidden = true; b.title = 'Live session: click for details'; (document.querySelector('#status') || document.body).appendChild(b); b.onclick = () => dialog(); return b; })();
  const people = () => Object.keys(names).length + 1;
  const sync = () => { chip.hidden = !code; chip.textContent = '● Live ' + code + ' · ' + people() + (people() === 1 ? ' person' : ' people'); chip.style.cssText = 'color:#2fbf5a;margin-left:8px'; };
  const send = m => { m.from = me; m.mid = me + Date.now() + Math.random(); try { bc && bc.postMessage(m); } catch (e) { } conns.forEach(c => { try { c.open && c.send(m); } catch (e) { } }); };
  const ids = d => { (d.defs ? Object.keys(d.defs) : []).forEach(k => { if (!A.LIB[k]) A.LIB[k] = d.defs[k]; }); };
  const apply = (d, who) => { const js = JSON.stringify(d); if (js === lastJs) return; lastJs = js; applying = true; try { ids(d); A.restore(js); A.hist.push(JSON.stringify(JSON.parse(js))); if (A.hist.length > 120) A.hist.shift(); A.render && A.render(); if (A.mode === 'build' && A.B && A.B.render) A.B.render(); if (who) A.toast((who || 'Someone') + ' edited the circuit', 1200); } finally { applying = false; } };
  const push = () => { if (!code) return; const d = A.exportDoc(), js = JSON.stringify(d); if (js === lastJs) return; lastJs = js; send({ t: 'doc', doc: d, name: myName() || 'Someone', ts: Date.now() }); };
  const onMsg = (m, via) => { if (!m || m.from === me || seen.has(m.mid)) return; seen.add(m.mid); if (seen.size > 400) seen.clear();
    if (m.t === 'hi') { names[m.from] = m.name || 'Guest'; sync(); if (isHost) { send({ t: 'hello', name: myName() || 'Host' }); send({ t: 'doc', doc: A.exportDoc(), name: myName() || 'Host', ts: Date.now(), welcome: m.from }); } else send({ t: 'hello', name: myName() || 'Guest' }); }
    else if (m.t === 'hello') { names[m.from] = m.name || 'Guest'; sync(); }
    else if (m.t === 'bye') { delete names[m.from]; sync(); }
    else if (m.t === 'doc') { if (m.welcome && m.welcome !== me && !isHost) return; apply(m.doc, m.welcome ? '' : m.name); if (via && via !== 'bc' && isHost) conns.forEach(c => { if (c !== via && c.open) try { c.send(m); } catch (e) { } }); } };
  const loadPeer = () => new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'; s.onload = ok; s.onerror = () => no(new Error('offline')); document.head.appendChild(s); });
  const hookConn = c => { c.on('open', () => { conns.push(c); sync(); if (!isHost) c.send({ t: 'hi', from: me, mid: me + 'h' + Date.now(), name: myName() || 'Guest' }); }); c.on('data', d => onMsg(d, c)); c.on('close', () => { conns = conns.filter(x => x !== c); sync(); }); };
  async function net() { try { await loadPeer(); if (isHost) { peer = new Peer('wf-' + code); peer.on('connection', hookConn); } else { peer = new Peer(); peer.on('open', () => hookConn(peer.connect('wf-' + code, { reliable: true }))); } peer.on('error', e => { netMsg = 'Remote link problem (' + (e.type || 'error') + '). Tabs on this computer still sync.'; }); netMsg = 'Remote link ready.'; } catch (e) { netMsg = 'Could not reach the internet link. Tabs on this computer still sync.'; } if (host().querySelector('#cbNet')) $('#cbNet').textContent = netMsg; }
  function open(c, asHost) { stop(true); code = c; isHost = asHost; names = {}; if (A.autoVersion) A.autoVersion('before joining a shared circuit'); try { bc = new BroadcastChannel('wf-collab-' + code); bc.onmessage = e => onMsg(e.data, 'bc'); } catch (e) { } lastJs = asHost ? JSON.stringify(A.exportDoc()) : ''; sync();
    if (!asHost) send({ t: 'hi', name: myName() || 'Guest' }); else send({ t: 'hello', name: myName() || 'Host' }); net(); }
  function stop(quiet) { if (code) send({ t: 'bye' }); try { bc && bc.close(); } catch (e) { } try { peer && peer.destroy(); } catch (e) { } bc = null; peer = null; conns = []; names = {}; code = ''; isHost = false; sync(); if (!quiet) A.toast('Left the shared session'); }
  A.on(what => { if (what === 'change' && code && !applying) { clearTimeout(timer); timer = setTimeout(push, 250); } });
  const mk = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ'; let s = ''; for (let i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)]; return s + Math.floor(10 + Math.random() * 90); };
  function dialog() { const live = !!code; host().innerHTML = `<div class="back"><div class="modal" style="width:min(560px,100%)"><header><b>Live shared circuit</b><button id="cbX" class="small">Close</button></header><div class="mb">
    <p class="note">Everyone in a session edits the same circuit. Each change shows up on the others' screens within a moment. If two people change things at the same instant, the most recent edit wins. Your own circuit is saved as a version before you join.</p>
    <div class="row" style="gap:6px;margin:6px 0"><label>Your name <input id="cbName" value="${esc(myName())}" placeholder="e.g. Sam" style="width:140px"></label></div>
    ${live ? `<p><b>Session code: <span style="font-size:20px;letter-spacing:2px">${esc(code)}</span></b> &nbsp; ${people()} connected</p><p class="note">${Object.values(names).map(esc).join(', ') || 'Waiting for others to join…'}</p><button id="cbLeave" class="small danger">Leave session</button>`
      : `<div class="row" style="gap:6px"><button id="cbStart" class="small accent">Start a session (share my circuit)</button></div><div class="row" style="gap:6px;margin-top:10px"><input id="cbCode" placeholder="Enter a code, e.g. ABCD12" style="width:200px;text-transform:uppercase"><button id="cbJoin" class="small">Join session</button></div>`}
    <p class="note" id="cbNet">${esc(netMsg)}</p><p class="note">Works between computers when both can reach the internet. School networks sometimes block direct links; tabs on the same computer always work.</p></div></div></div>`;
    $('#cbX').onclick = () => host().innerHTML = ''; const nm = () => { try { localStorage.wf_name = $('#cbName').value.trim(); } catch (e) { } };
    if (live) $('#cbLeave').onclick = () => { stop(); dialog(); }; else { $('#cbStart').onclick = () => { nm(); open(mk(), true); dialog(); }; $('#cbJoin').onclick = () => { nm(); const c = $('#cbCode').value.trim().toUpperCase(); if (c.length < 4) return; open(c, false); dialog(); }; } }
  A.collab = { open, stop, dialog, push, state: () => ({ code, isHost, people: people() }) };
  Object.assign(A.interopActs = A.interopActs || {}, { collab() { dialog(); } });
})();
