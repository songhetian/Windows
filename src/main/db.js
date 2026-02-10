const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// 明确数据库位置：项目根目录下的 glass_pro.db
// 在开发环境下，__dirname 是 src/main
const dbPath = path.resolve(__dirname, '../../glass_pro.db');

console.log('Database Path Attempt:', dbPath);

let db;
try {
  db = new Database(dbPath, { verbose: console.log });
  console.log('Database connection established.');
} catch (err) {
  console.error('Failed to connect to database:', err);
}

function initDb() {
  if (!db) return;

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER,
      name TEXT NOT NULL,
      spec TEXT,
      agency_price REAL DEFAULT 0,
      guide_price REAL DEFAULT 0,
      loss_rate REAL DEFAULT 1.0,
      unit TEXT DEFAULT '㎡',
      UNIQUE(category_id, name),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      items_json TEXT NOT NULL,
      total_price REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS configs (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  const materialCount = db.prepare('SELECT count(*) as count FROM materials').get().count;
  
  if (materialCount > 0) {
    console.log('Database: Existing data found. Skipping seed.');
    return;
  }

  console.log('Database: Seeding initial data...');

  const seedTransaction = db.transaction(() => {
    const categories = [
      ['玻璃基材', 'GLASS_BASE'],
      ['玻璃涂层', 'GLASS_COATING'],
      ['间隔条', 'SPACER'],
      ['充气', 'GAS'],
      ['胶片', 'FILM'],
      ['加工费', 'PROCESS'],
      ['附加费', 'EXTRA_FEE'],
      ['系统费率', 'SYSTEM_RATE']
    ];
    const insertCat = db.prepare('INSERT OR IGNORE INTO categories (name, type) VALUES (?, ?)');
    categories.forEach(cat => insertCat.run(cat));

    const getCatId = (type) => db.prepare('SELECT id FROM categories WHERE type = ?').get(type).id;
    const glassBaseId = getCatId('GLASS_BASE');
    const coatingId = getCatId('GLASS_COATING');
    const spacerId = getCatId('SPACER');
    const filmId = getCatId('FILM');
    const gasId = getCatId('GAS');

    const insertMaterial = db.prepare(`
      INSERT OR IGNORE INTO materials (category_id, name, agency_price, guide_price, loss_rate, unit) 
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertMaterial.run(glassBaseId, '5G 白玻', 55, 132, 1.03, '㎡');
    insertMaterial.run(glassBaseId, '6G 白玻', 65, 156, 1.03, '㎡');
    insertMaterial.run(glassBaseId, '8G 白玻', 132.5, 318, 1.03, '㎡');
    insertMaterial.run(glassBaseId, '10G 白玻', 167.5, 402, 1.03, '㎡');
    insertMaterial.run(glassBaseId, '12G 白玻', 202.5, 486, 1.03, '㎡');
    insertMaterial.run(glassBaseId, '15G 白玻', 287.5, 690, 1.03, '㎡');
    insertMaterial.run(glassBaseId, '5G 超白', 95, 228, 1.03, '㎡');
    insertMaterial.run(glassBaseId, '6G 超白', 115, 276, 1.03, '㎡');
    insertMaterial.run(glassBaseId, '8G 超白', 227.5, 546, 1.03, '㎡');
    insertMaterial.run(coatingId, '离线单银 Low-E', 45, 108, 1.0, '㎡');
    insertMaterial.run(coatingId, '双银 Low-E', 90, 216, 1.0, '㎡');
    insertMaterial.run(spacerId, '9A 铝条', 40, 96, 1.13, 'm');
    insertMaterial.run(spacerId, '12A 铝条', 45, 108, 1.13, 'm');
    insertMaterial.run(spacerId, '14A 铝条', 55, 132, 1.13, 'm');
    insertMaterial.run(spacerId, '16A 铝条', 55, 132, 1.13, 'm');
    insertMaterial.run(spacerId, '12A 暖边条', 80, 192, 1.13, 'm');
    insertMaterial.run(spacerId, '16A 超级暖边', 140, 336, 1.13, 'm');
    insertMaterial.run(filmId, '0.76 PVB', 75, 180, 1.0, '㎡');
    insertMaterial.run(gasId, '氩气充填', 10.42, 25, 1.0, '项');
  });

  seedTransaction();
  console.log('Database: Initial seed completed successfully.');
}

module.exports = { db, initDb };
