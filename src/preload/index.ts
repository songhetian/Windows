import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('db', {
  // 物料管理
  getMaterials: () => ipcRenderer.invoke('db:getMaterials'),
  upsertMaterial: (material: any) => ipcRenderer.invoke('db:upsertMaterial', material),
  deleteMaterial: (id: number) => ipcRenderer.invoke('db:deleteMaterial', id),
  
  // 分类管理
  getCategories: () => ipcRenderer.invoke('db:getCategories'),
  
  // 费率配置
  getConfigs: () => ipcRenderer.invoke('db:getConfigs'),
  saveConfigs: (configs: any) => ipcRenderer.invoke('db:saveConfigs', configs),
  
  // 历史记录
  getHistory: () => ipcRenderer.invoke('db:getHistory'),
  saveHistory: (record: any) => ipcRenderer.invoke('db:saveHistory', record),
  deleteHistory: (id: number) => ipcRenderer.invoke('db:deleteHistory', id),
});
