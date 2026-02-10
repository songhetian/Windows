const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../../glass_pro.db');
const db = new Database(dbPath);

function initDb() {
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
  `);

  // 初始化分类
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

  // 批量插入基础物料数据
  const insertMaterial = db.prepare(`
    INSERT OR IGNORE INTO materials (category_id, name, agency_price, guide_price, loss_rate) 
    VALUES (?, ?, ?, ?, ?)
  `);

  const glassBaseId = getCatId('GLASS_BASE');
  const glassCoatingId = getCatId('GLASS_COATING');
  const spacerId = getCatId('SPACER');
  const gasId = getCatId('GAS');

  // 玻璃基材 (代理价, 指导价)
  insertMaterial.run(glassBaseId, '5mm 钢化', 55, 132, 1.03);
  insertMaterial.run(glassBaseId, '6mm 钢化', 65, 156, 1.03);
  insertMaterial.run(glassBaseId, '8mm 钢化', 132.5, 318, 1.03);
  insertMaterial.run(glassBaseId, '10mm 钢化', 167.5, 402, 1.03);
  
  // 涂层
  insertMaterial.run(glassCoatingId, '单银Low-E', 45, 108, 1.0);
  insertMaterial.run(glassCoatingId, '双银Low-E', 90, 216, 1.0);
  
  // 间隔条
  insertMaterial.run(spacerId, '12A铝条', 45, 108, 1.13);
  insertMaterial.run(spacerId, '12A暖边条', 80, 192, 1.13);
  insertMaterial.run(spacerId, '16A超级暖边', 140, 336, 1.13);

  // 充气
  insertMaterial.run(gasId, '氩气充填', 10.42, 25, 1.0);

  console.log('Database initialized with full Excel data.');
}

module.exports = { db, initDb };