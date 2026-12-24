const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ov', {
  ev: (m) => ipcRenderer.send('ov:ev', m),
  on: (cb) => ipcRenderer.on('ov:d', (e, m) => cb(m)),
});
