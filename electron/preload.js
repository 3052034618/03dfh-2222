const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  exportWaybills: (callback) => ipcRenderer.on('export-waybills', callback),
  exportScores: (callback) => ipcRenderer.on('export-scores', callback),
  saveFile: (defaultPath, content) => 
    ipcRenderer.invoke('save-file', { defaultPath, content }),
});
