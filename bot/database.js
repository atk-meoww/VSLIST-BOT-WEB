const API_URL = process.env.WEB_API_URL || 'http://127.0.0.1:3000/api/sql';
const API_SECRET = process.env.SQL_API_SECRET || '';

async function sendQuery(action, query, params) {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': API_SECRET },
      body: JSON.stringify({ action, query, params: params || [] })
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data;
  } catch (err) {
    console.error(`[API SQL] Lỗi khi gửi lệnh tới Web VPS:`, err.message);
    throw err;
  }
}

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const localDb = new sqlite3.Database(path.join(__dirname, 'data.db'));

const db = {
  run: (query, params, callback) => {
    if (typeof params === 'function') { callback = params; params = []; }
    
    localDb.run(query, params, function(localErr) {
      if (localErr) console.error('[Local SQL] Lỗi khi lưu local:', localErr.message);
    });

    sendQuery('run', query, params)
      .then(data => { if(callback) callback.call({ changes: data.changes, lastID: data.lastID }, null); })
      .catch(err => { if(callback) callback(err); });
  },
  get: (query, params, callback) => {
    if (typeof params === 'function') { callback = params; params = []; }
    sendQuery('get', query, params)
      .then(data => { if(callback) callback(null, data.row); })
      .catch(err => { if(callback) callback(err); });
  },
  all: (query, params, callback) => {
    if (typeof params === 'function') { callback = params; params = []; }
    sendQuery('all', query, params)
      .then(data => { if(callback) callback(null, data.rows); })
      .catch(err => { if(callback) callback(err); });
  }
};
db.run(`
  CREATE TABLE IF NOT EXISTS verified_users (
    user_id TEXT PRIMARY KEY,
    game_name TEXT NOT NULL,
    is_premium INTEGER NOT NULL,
    region TEXT NOT NULL,
    verified_at INTEGER NOT NULL,
    current_tier TEXT DEFAULT NULL,
    last_tested_at INTEGER DEFAULT NULL
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS mode_tests (
    user_id TEXT NOT NULL,
    mode TEXT NOT NULL,
    tier TEXT DEFAULT NULL,
    last_tested_at INTEGER DEFAULT NULL,
    PRIMARY KEY (user_id, mode)
  )
`);


db.run(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )
`);


db.run(`
  CREATE TABLE IF NOT EXISTS test_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tester_id TEXT NOT NULL,
    player_id TEXT NOT NULL,
    mode TEXT NOT NULL,
    tier TEXT NOT NULL,
    timestamp INTEGER NOT NULL
  )
`);



function addVerifiedUser(userId, gameName, isPremium) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT OR REPLACE INTO verified_users (user_id, game_name, is_premium, region, verified_at)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, gameName, isPremium ? 1 : 0, 'vn', Date.now()],
      function (err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

/**
 * Kiểm tra xem người dùng đã xác thực chưa
 * @param {string} userId 
 * @returns {Promise<boolean>}
 */
function isUserVerified(userId) {
  return new Promise((resolve, reject) => {
    db.get(`SELECT user_id FROM verified_users WHERE user_id = ?`, [userId], (err, row) => {
      if (err) reject(err);
      else resolve(!!row);
    });
  });
}

/**
 * Lấy thông tin xác thực của người dùng
 * @param {string} userId 
 * @returns {Promise<any>}
 */
function getVerifiedUser(userId) {
  return new Promise((resolve, reject) => {
    db.get(`SELECT * FROM verified_users WHERE user_id = ?`, [userId], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function unverifyUser(userId) {
  return new Promise((resolve, reject) => {
    db.run(`DELETE FROM verified_users WHERE user_id = ?`, [userId], function (err) {
      if (err) return reject(err);
      db.run(`DELETE FROM mode_tests WHERE user_id = ?`, [userId], function (err2) {
        if (err2) return reject(err2);
        resolve();
      });
    });
  });
}

function updateVerifiedName(userId, newGameName) {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE verified_users SET game_name = ? WHERE user_id = ?`,
      [newGameName, userId],
      function (err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

function updateMCAccount(userId, newGameName, isPremium) {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE verified_users SET game_name = ?, is_premium = ? WHERE user_id = ?`,
      [newGameName, isPremium ? 1 : 0, userId],
      function (err) {
        if (err) reject(err);
        else resolve(this.changes);
      }
    );
  });
}

function transferDiscordAccount(oldUserId, newUserId) {
  return new Promise((resolve, reject) => {
    db.run(`UPDATE verified_users SET user_id = ? WHERE user_id = ?`, [newUserId, oldUserId], function(err) {
      if (err) return reject(err);
      
      db.run(`UPDATE mode_tests SET user_id = ? WHERE user_id = ?`, [newUserId, oldUserId], function(err2) {
        if (err2) return reject(err2);
        
        db.run(`UPDATE test_logs SET player_id = ? WHERE player_id = ?`, [newUserId, oldUserId], function(err3) {
          if (err3) return reject(err3);
          resolve(true);
        });
      });
    });
  });
}


function updateUserTier(userId, newTier) {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE verified_users SET current_tier = ?, last_tested_at = ? WHERE user_id = ?`,
      [newTier, Date.now(), userId],
      function (err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

/**
 * Lấy tier + last_tested_at của 1 người CHO 1 MODE cụ thể
 * @param {string} userId 
 * @param {string} mode 
 * @returns {Promise<any>}
 */
function getModeTest(userId, mode) {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT * FROM mode_tests WHERE user_id = ? AND mode = ?`,
      [userId, mode],
      (err, row) => {
        if (err) reject(err);
        else resolve(row);
      }
    );
  });
}

/**
 * Cập nhật tier + thời gian test CHO 1 MODE cụ thể (không ảnh hưởng các mode khác)
 * @param {string} userId 
 * @param {string} mode 
 * @param {string} newTier 
 * @returns {Promise<void>}
 */
function updateModeTier(userId, mode, newTier) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO mode_tests (user_id, mode, tier, last_tested_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, mode) DO UPDATE SET tier = excluded.tier, last_tested_at = excluded.last_tested_at`,
      [userId, mode, newTier, Date.now()],
      function (err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

function getUserModeTests(userId) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM mode_tests WHERE user_id = ?`,
      [userId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
}

function getAllModeTests() {
  return new Promise((resolve, reject) => {
    db.all(`SELECT * FROM mode_tests`, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}

function getAllVerifiedUsers() {
  return new Promise((resolve, reject) => {
    db.all(`SELECT * FROM verified_users`, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}

function resetModeCooldown(userId, mode) {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE mode_tests SET last_tested_at = 0 WHERE user_id = ? AND mode = ?`,
      [userId, mode],
      function (err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

function resetAllCooldowns() {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE mode_tests SET last_tested_at = 0`,
      [],
      function (err) {
        if (err) reject(err);
        else resolve(this.changes);
      }
    );
  });
}

function logTest(testerId, playerId, mode, tier) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO test_logs (tester_id, player_id, mode, tier, timestamp)
       VALUES (?, ?, ?, ?, ?)`,
      [testerId, playerId, mode, tier, Date.now()],
      function (err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

function clearTestLogs() {
  return new Promise((resolve, reject) => {
    db.run(`DELETE FROM test_logs`, [], function (err) {
      if (err) reject(err);
      else resolve(this.changes);
    });
  });
}

function getTopTesters(sinceTimestamp) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT tester_id, COUNT(*) as test_count 
       FROM test_logs 
       WHERE timestamp >= ? 
       GROUP BY tester_id 
       ORDER BY test_count DESC`,
      [sinceTimestamp],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
}

function clearUserTiers(userId, mode = null) {
  return new Promise((resolve, reject) => {
    if (mode) {
      db.run(`DELETE FROM mode_tests WHERE user_id = ? AND mode = ?`, [userId, mode], function (err) {
        if (err) return reject(err);
        resolve();
      });
    } else {
      db.run(`DELETE FROM mode_tests WHERE user_id = ?`, [userId], function (err) {
        if (err) return reject(err);
        db.run(`UPDATE verified_users SET current_tier = NULL, last_tested_at = NULL WHERE user_id = ?`, [userId], function(err2) {
          if (err2) return reject(err2);
          resolve();
        });
      });
    }
  });
}


function getSetting(key) {
  return new Promise((resolve, reject) => {
    db.get('SELECT value FROM settings WHERE key = ?', [key], (err, row) => {
      if (err) reject(err);
      else resolve(row ? row.value : null);
    });
  });
}

function setSetting(key, value) {
  return new Promise((resolve, reject) => {
    db.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

function getTotalTestsCount() {
  return new Promise((resolve, reject) => {
    db.get('SELECT COUNT(*) as total FROM test_logs', [], (err, row) => {
      if (err) reject(err);
      else resolve(row ? row.total : 0);
    });
  });
}

function getAllTimeTopTesters() {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT tester_id, COUNT(*) as test_count 
       FROM test_logs 
       GROUP BY tester_id 
       ORDER BY test_count DESC`,
      [],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
}

module.exports = {
  db,
  addVerifiedUser,
  isUserVerified,
  getVerifiedUser,
  unverifyUser,
  updateVerifiedName,
  updateMCAccount,
  transferDiscordAccount,
  updateUserTier,
  getModeTest,
  updateModeTier,
  getUserModeTests,
  getAllModeTests,
  getAllVerifiedUsers,
  resetModeCooldown,
  resetAllCooldowns,
  logTest,
  getTopTesters,
  getSetting,
  setSetting,
  getTotalTestsCount,
  getAllTimeTopTesters,
  clearUserTiers,
  clearTestLogs,
};