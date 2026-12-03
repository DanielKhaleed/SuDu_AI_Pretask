const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const config = require('../config');

/**
 * Opens (or creates) the SQLite database and applies the schema.
 * Pass ':memory:' for an isolated in-memory DB (used by tests).
 */
function createDb(file = config.dbPath) {
  if (file !== ':memory:') {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  return db;
}

module.exports = { createDb };
