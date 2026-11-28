const { contextBridge, ipcRenderer } = require('electron');

// Expose safe desktop environment flags and helper APIs to renderer
contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  platform: process.platform,
  version: '1.0.0',
  appName: 'CyberAware',
  readSharedDb: () => ipcRenderer.invoke('cyberaware:read-shared-db'),
  writeSharedDb: (data) => ipcRenderer.invoke('cyberaware:write-shared-db', data),
});
