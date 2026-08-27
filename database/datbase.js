const Database = require('better-sqlite3');
const path = require('path');
const config = require('../config');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.dirname(config.dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(config.dbPath);

// Enable foreign keys and WAL mode for better concurrency
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    username TEXT,
    first_name TEXT,
    balance TEXT NOT NULL DEFAULT '0',
    married_to TEXT NULL,
    shield_expires INTEGER NULL,
    last_claim INTEGER NULL,
    is_owner INTEGER DEFAULT 0,
    is_subowner INTEGER DEFAULT 0,
    sub_allowance TEXT NULL,
    sub_remaining TEXT NULL,
    FOREIGN KEY (married_to) REFERENCES users(user_id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS cooldowns (
    user_id TEXT PRIMARY KEY,
    last_kill INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_shield_expires ON users(shield_expires);
  CREATE INDEX IF NOT EXISTS idx_married_to ON users(married_to);
`);

// Helper to get or create user
function getUser(userId, username = null, firstName = null) {
  let user = db.prepare('SELECT * FROM users WHERE user_id = ?').get(userId);
  if (!user) {
    const stmt = db.prepare(`
      INSERT INTO users (user_id, username, first_name, balance)
      VALUES (?, ?, ?, '0')
    `);
    stmt.run(userId, username, firstName);
    user = db.prepare('SELECT * FROM users WHERE user_id = ?').get(userId);
  } else {
    // Update username/first_name if changed
    if (username && user.username !== username) {
      db.prepare('UPDATE users SET username = ? WHERE user_id = ?').run(username, userId);
      user.username = username;
    }
    if (firstName && user.first_name !== firstName) {
      db.prepare('UPDATE users SET first_name = ? WHERE user_id = ?').run(firstName, userId);
      user.first_name = firstName;
    }
  }
  return user;
}

function updateBalance(userId, newBalanceBigInt) {
  const stmt = db.prepare('UPDATE users SET balance = ? WHERE user_id = ?');
  stmt.run(newBalanceBigInt.toString(), userId);
}

function getBalance(userId) {
  const user = db.prepare('SELECT balance FROM users WHERE user_id = ?').get(userId);
  return user ? BigInt(user.balance) : 0n;
}

function transaction(fn) {
  const transaction = db.transaction(fn);
  return transaction();
}

module.exports = {
  db,
  getUser,
  updateBalance,
  getBalance,
  transaction,
};
