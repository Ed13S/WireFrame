const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('electronAI', { ask: p => ipcRenderer.invoke('ai', p), tail: () => ipcRenderer.invoke('ai-key-tail'), hasKey: () => ipcRenderer.invoke('ai-has-key'), setKey: k => ipcRenderer.invoke('ai-set-key', k), clearKey: () => ipcRenderer.invoke('ai-clear-key') });

contextBridge.exposeInMainWorld('wfGoogle', { login: o => ipcRenderer.invoke('google-login', o), logout: () => ipcRenderer.invoke('google-logout'), setSecret: s => ipcRenderer.invoke('google-set-secret', s) });
contextBridge.exposeInMainWorld('wfShot', () => ipcRenderer.invoke('wf-shot'));
contextBridge.exposeInMainWorld('wfUpdate', { check: () => ipcRenderer.invoke('wf-update-check'), download: () => ipcRenderer.invoke('wf-update-download'), install: () => ipcRenderer.invoke('wf-update-install'), on: (ev, f) => ipcRenderer.on('wf-update-' + ev, (_e, v) => f(v)) });
