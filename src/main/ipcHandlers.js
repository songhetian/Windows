const { ipcMain } = require('electron');
const { db } = require('./db');

function setupIpcHandlers() {
  // 物料 CRUD
  ipcMain.handle('db:getMaterials', () => {
    return db.prepare('SELECT * FROM materials').all();
  });

  ipcMain.handle('db:upsertMaterial', (_, m) => {
    if (m.id) {
      const stmt = db.prepare(`
        UPDATE materials SET name = ?, agency_price = ?, guide_price = ?, loss_rate = ?, category_id = ?
        WHERE id = ?
      `);
      return stmt.run(m.name, m.agencyPrice, m.guidePrice, m.lossRate, m.categoryId, m.id);
    } else {
      const stmt = db.prepare(`
        INSERT INTO materials (name, agency_price, guide_price, loss_rate, category_id)
        VALUES (?, ?, ?, ?, ?)
      `);
      return stmt.run(m.name, m.agencyPrice, m.guidePrice, m.lossRate, m.categoryId);
    }
  });

  ipcMain.handle('db:deleteMaterial', (_, id) => {
    return db.prepare('DELETE FROM materials WHERE id = ?').run(id);
  });

  // 费率配置
  ipcMain.handle('db:getConfigs', () => {
    const rows = db.prepare('SELECT * FROM configs').all();
    return rows.reduce((acc, row) => ({ ...acc, [row.key]: row.value }), {});
  });

  ipcMain.handle('db:saveConfigs', (_, configs) => {
    const stmt = db.prepare('INSERT OR REPLACE INTO configs (key, value) VALUES (?, ?)');
    for (const [key, value] of Object.entries(configs)) {
      stmt.run(key, String(value));
    }
    return { success: true };
  });

  // 历史记录
  ipcMain.handle('db:getHistory', () => {
    return db.prepare('SELECT * FROM history ORDER BY created_at DESC').all();
  });

  ipcMain.handle('db:saveHistory', (_, r) => {
    const stmt = db.prepare(`
      INSERT INTO history (name, description, items_json, total_price)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(r.name, r.description, r.itemsJson, r.totalPrice);
  });

  ipcMain.handle('db:deleteHistory', (_, id) => {
    return db.prepare('DELETE FROM history WHERE id = ?').run(id);
  });
}

module.exports = { setupIpcHandlers };
