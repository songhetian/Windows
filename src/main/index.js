const { app, BrowserWindow } = require('electron');
const path = require('path');
const { initDb } = require('./db');
const { setupIpcHandlers } = require('./ipcHandlers');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'MoserGlassPro 精算大师',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    backgroundColor: '#000000',
  });

  // 开发环境下加载 Vite 端口，生产环境加载打包文件
  if (process.env.NODE_ENV === 'development') {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// 核心逻辑：启动时初始化数据库并注册通信接口
app.whenReady().then(() => {
  console.log('App starting...');
  initDb();           // 自动初始化 SQLite 表和基础数据
  setupIpcHandlers(); // 自动注册所有增删改查接口
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
