// db.js
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'sba.db');
let db;

async function initDb() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_FILE)) {
    const fileBuffer = fs.readFileSync(DB_FILE);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
    db.run(`
      CREATE TABLE submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT,
        ssn TEXT,
        phone TEXT,
        created_at TEXT
      )
    `);
    saveDb();
  }
  return db;
}

function saveDb() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_FILE, buffer);
}

async function addSubmission({ name, email, ssn, phone }) {
  const created_at = new Date().toISOString();
  db.run(
    'INSERT INTO submissions (name, email, ssn, phone, created_at) VALUES (?, ?, ?, ?, ?)',
    [name, email, ssn, phone, created_at]
  );
  saveDb();
}

async function getSubmissions() {
  const res = db.exec('SELECT * FROM submissions');
  if (res.length === 0) return [];
  const values = res[0].values;
  const columns = res[0].columns;
  return values.map(row => {
    let obj = {};
    row.forEach((val, idx) => (obj[columns[idx]] = val));
    return obj;
  });
}

module.exports = { initDb, addSubmission, getSubmissions };