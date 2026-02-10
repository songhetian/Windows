const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('db', {
  getMaterials: () => ipcRenderer.invoke('db:getMaterials'),
  upsertMaterial: (material) => ipcRenderer.invoke('db:upsertMaterial', material),
  deleteMaterial: (id) => ipcRenderer.invoke('db:deleteMaterial', id),
  getConfigs: () => ipcRenderer.invoke('db:getConfigs'),
  saveConfigs: (configs) => ipcRenderer.invoke('db:saveConfigs', configs),
  getHistory: () => ipcRenderer.invoke('db:getHistory'),
  saveHistory: (record) => ipcRenderer.invoke('db:saveHistory', record),
  deleteHistory: (id) => ipcRenderer.invoke('db:deleteHistory', id),
});