const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

// 数据库存放在用户数据目录，确保生产环境可用
const dbPath = process.env.NODE_ENV === 'development' 
  ? path.join(__dirname, '../../glass_pro.db')
  : path.join(app.getPath('userData'), 'glass_pro.db');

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

    CREATE TABLE IF NOT EXISTS configs (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  // 1. 初始化分类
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

  // 2. 预填部分核心物料 (基于 Excel 分析)
  // 获取分类 ID 的辅助函数
  const getCatId = (type) => db.prepare('SELECT id FROM categories WHERE type = ?').get(type).id;

  const glassBaseId = getCatId('GLASS_BASE');
  const insertMaterial = db.prepare(`
    INSERT OR IGNORE INTO materials (category_id, name, agency_price, guide_price, loss_rate) 
    VALUES (?, ?, ?, ?, ?)
  `);

  // 预填 5G, 6G, 8G 玻璃
  insertMaterial.run(glassBaseId, '5G白玻', 55, 132, 1.03);
  insertMaterial.run(glassBaseId, '6G白玻', 65, 156, 1.03);
  
  const spacerId = getCatId('SPACER');
  insertMaterial.run(spacerId, '12A铝条', 45, 108, 1.13);
  insertMaterial.run(spacerId, '12A暖边', 80, 192, 1.13);

  console.log('Database initialized with categories and initial materials.');
}

module.exports = { db, initDb };
