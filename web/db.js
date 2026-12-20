const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const dbPath = process.env.BOT_DB_PATH || path.join(__dirname, '..', 'Bot', 'data.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening Bot database:', err);
  } else {
    db.run(`ALTER TABLE verified_users ADD COLUMN views INTEGER DEFAULT 0`, () => {});
    
    db.run(`CREATE TABLE IF NOT EXISTS web_users (
      discord_id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      avatar TEXT,
      has_discord_deco INTEGER DEFAULT 1,
      discord_deco_asset TEXT
    )`, () => {
      db.run(`ALTER TABLE web_users ADD COLUMN discord_deco_asset TEXT`, () => {});
    });
  }
});

function getWebUser(discordId) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM web_users WHERE discord_id = ?', [discordId], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function saveWebUser(discordId, username, avatar, decoAsset = null) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO web_users (discord_id, username, avatar, has_discord_deco, discord_deco_asset) 
       VALUES (?, ?, ?, 1, ?) 
       ON CONFLICT(discord_id) DO UPDATE SET username=excluded.username, avatar=excluded.avatar, discord_deco_asset=excluded.discord_deco_asset`,
      [discordId, username, avatar, decoAsset],
      function(err) {
        if (err) reject(err);
        else resolve(this.changes);
      }
    );
  });
}

function readPlayers() {
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT vu.*, wu.has_discord_deco, wu.discord_deco_asset
      FROM verified_users vu
      LEFT JOIN web_users wu ON vu.user_id = wu.discord_id
    `, (err, users) => {
      if (err) return reject(err);
      
      db.all(`SELECT * FROM mode_tests`, (err, tests) => {
        if (err) return reject(err);
        
        const testsByUser = {};
        for (const test of tests) {
          if (!testsByUser[test.user_id]) testsByUser[test.user_id] = {};
          
          let mappedMode = test.mode.toLowerCase();
          testsByUser[test.user_id][mappedMode] = test.tier;
        }
        
        const players = users.map(u => ({
          uuid: u.user_id,
          username: u.game_name,
          region: u.region,
          isPremium: u.is_premium === 1,
          verifiedAt: u.verified_at,
          tiers: testsByUser[u.user_id] || {},
          views: u.views || 0,
          hasDiscordDeco: u.has_discord_deco === 1,
          discordDecoAsset: u.discord_deco_asset || null
        }));
        
        resolve({ players });
      });
    });
  });
}

function incrementViews(username) {
  return new Promise((resolve, reject) => {
    db.run(`UPDATE verified_users SET views = COALESCE(views, 0) + 1 WHERE LOWER(game_name) = ?`, [username.toLowerCase()], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

function updatePlayerTier(username, mode, tier) {
  return new Promise((resolve, reject) => {
    db.get(`SELECT user_id FROM verified_users WHERE LOWER(game_name) = ?`, [username.toLowerCase()], (err, user) => {
      if (err) return reject(err);
      if (!user) {

        const fakeId = require('crypto').randomUUID();
        db.run(
          `INSERT INTO verified_users (user_id, game_name, is_premium, region, verified_at, views) VALUES (?, ?, 0, 'vn', ?, 0)`,
          [fakeId, username, Date.now()],
          (err) => {
            if (err) return reject(err);
            insertTier(fakeId, mode, tier, resolve, reject);
          }
        );
      } else {
        insertTier(user.user_id, mode, tier, resolve, reject);
      }
    });
  });
}

function insertTier(userId, mode, tier, resolve, reject) {
  let botMode = mode.charAt(0).toUpperCase() + mode.slice(1);
  if (mode === 'nethop') botMode = 'NethOP';
  if (mode === 'uhc') botMode = 'UHC';
  if (mode === 'smp') botMode = 'SMP';

  db.run(
    `INSERT INTO mode_tests (user_id, mode, tier, last_tested_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, mode) DO UPDATE SET tier = excluded.tier, last_tested_at = excluded.last_tested_at`,
    [userId, botMode, tier, Date.now()],
    (err) => {
      if (err) reject(err);
      else resolve();
    }
  );
}

function removePlayer(username) {
  return new Promise((resolve, reject) => {
    db.get(`SELECT user_id FROM verified_users WHERE LOWER(game_name) = ?`, [username.toLowerCase()], (err, user) => {
      if (err) return reject(err);
      if (!user) return resolve();
      
      db.run(`DELETE FROM verified_users WHERE user_id = ?`, [user.user_id], (err) => {
        if (err) return reject(err);
        db.run(`DELETE FROM mode_tests WHERE user_id = ?`, [user.user_id], (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    });
  });
}

function clearAllPlayers() {
  return new Promise((resolve, reject) => {
    db.run(`DELETE FROM verified_users`, (err) => {
      if (err) return reject(err);
      db.run(`DELETE FROM mode_tests`, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });
}

module.exports = {
  db,
  readPlayers,
  incrementViews,
  updatePlayerTier,
  removePlayer,
  clearAllPlayers,
  getWebUser,
  saveWebUser
};
