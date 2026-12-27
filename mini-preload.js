const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('mu', {
  cmd: (a) => ipcRenderer.send('mu:cmd', String(a)),
  onState: (cb) => ipcRenderer.on('mu:state', (e, s) => cb(s)),
});
