require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}
const dataFile = path.join(dataDir, 'players.json');
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify({ players: [] }, null, 2));
}

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/locales', express.static(path.join(__dirname, 'locales')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(session({
  secret: process.env.SESSION_SECRET || 'default-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 3600000 }
}));

function getTierPoints(tier) {
  const pointsMap = {
    'HT1': 10, 'LT1': 9,
    'HT2': 8, 'LT2': 7,
    'HT3': 6, 'LT3': 5,
    'HT4': 4, 'LT4': 3,
    'HT5': 2, 'LT5': 1
  };
  return pointsMap[tier] || 0;
}

function getOverallScore(player) {
  const modes = ['vanilla', 'uhc', 'pot', 'nethop', 'smp', 'sword', 'axe', 'mace'];
  let total = 0;
  if (player.tiers) {
    for (const mode of modes) {
      if (player.tiers[mode]) total += getTierPoints(player.tiers[mode]);
    }
  }
  return total;
}

function getTierColumn(tier) {
  if (!tier) return null;
  const t = tier.toUpperCase();
  if (t.includes('1')) return 1;
  if (t.includes('2')) return 2;
  if (t.includes('3')) return 3;
  if (t.includes('4')) return 4;
  if (t.includes('5')) return 5;
  return null;
}

function getTierColorLevel(tier) {
  if (!tier) return 0;
  const t = tier.toUpperCase();
  for (let i = 1; i <= 5; i++) {
    if (t.includes(String(i))) return i;
  }
  return 0;
}

app.locals.getTierColorLevel = getTierColorLevel;
app.locals.getTierPoints = getTierPoints;
app.locals.getOverallScore = getOverallScore;
app.locals.getTierColumn = getTierColumn;


app.get('/api/player/:username', async (req, res) => {
  try {
    const data = await db.readPlayers();

    const allPlayers = data.players.map(p => ({
      ...p,
      overallScore: getOverallScore(p)
    }));

    allPlayers.sort((a, b) => b.overallScore - a.overallScore);

    const playerIndex = allPlayers.findIndex(p =>
      p.username.toLowerCase() === req.params.username.toLowerCase()
    );

    if (playerIndex !== -1) {
      const player = allPlayers[playerIndex];
      const rank = playerIndex + 1;

      if (req.query.noview !== '1') {
        await db.incrementViews(player.username);
        player.views = (player.views || 0) + 1;
      }

      res.json({
        success: true,
        player: {
          ...player,
          overallScore: player.overallScore,
          overallRank: rank,
          views: player.views || 0
        }
      });
    } else {
      res.json({ success: false, message: 'Player not found' });
    }
  } catch (err) {
    console.error('Error fetching player api:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

app.get('/api/search', async (req, res) => {
  try {
    const query = req.query.q || '';
    const data = await db.readPlayers();
    const results = data.players
      .filter(p => p.username.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 10)
      .map(p => ({ 
        username: p.username, 
        region: p.region, 
        overallScore: getOverallScore(p) 
      }));
    res.json({ success: true, results });
  } catch (err) {
    console.error('Error search api:', err);
    res.status(500).json({ success: false, results: [] });
  }
});

app.post('/api/sql', (req, res) => {
  const secret = req.headers.authorization;
    if (!process.env.SQL_API_SECRET || secret !== process.env.SQL_API_SECRET) {
    return res.status(403).json({ error: 'Sai API Key!' });
  }

  const { action, query, params } = req.body;
  
  if (action === 'all') {
    db.db.all(query, params || [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ rows });
    });
  } else if (action === 'get') {
    db.db.get(query, params || [], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ row });
    });
  } else if (action === 'run') {
    db.db.run(query, params || [], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ changes: this.changes, lastID: this.lastID });
    });
  } else {
    res.status(400).json({ error: 'Hành động không hợp lệ' });
  }
});

const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const DISCORD_REDIRECT_URI = process.env.DISCORD_REDIRECT_URI || 'http://localhost:3000/api/auth/discord/callback';

app.get('/api/auth/discord', (req, res) => {
  if (!DISCORD_CLIENT_ID) return res.status(500).json({ error: 'Discord Client ID not configured' });
  const authUrl = `https://discord.com/api/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${encodeURIComponent(DISCORD_REDIRECT_URI)}&response_type=code&scope=identify`;
  res.redirect(authUrl);
});

app.get('/api/auth/discord/callback', async (req, res) => {
  const code = req.query.code;
  if (!code) return res.redirect('/home');

  try {
    const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: DISCORD_CLIENT_ID,
        client_secret: DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: DISCORD_REDIRECT_URI,
      }),
    });
    
    const tokenData = await tokenResponse.json();
    if (!tokenData.access_token) throw new Error('Failed to get access token');

    const userResponse = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const user = await userResponse.json();
    if (!user.id) throw new Error('Failed to get user data');

    const discordId = user.id;
    const username = user.username;
    const avatar = user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png` : null;
    const decoAsset = user.avatar_decoration_data ? user.avatar_decoration_data.asset : null;

    await db.saveWebUser(discordId, username, avatar, decoAsset);

    req.session.user = { discordId, username, avatar, hasDiscordDeco: true, discordDecoAsset: decoAsset };
    res.redirect('/home');
  } catch (error) {
    console.error('Discord Auth Error:', error);
    res.redirect('/home?error=auth_failed');
  }
});

app.get('/api/auth/me', async (req, res) => {
  if (!req.session.user) {
    return res.json({ loggedIn: false });
  }
  try {
    const user = await db.getWebUser(req.session.user.discordId);
    if (user) {
      req.session.user = {
        discordId: user.discord_id,
        username: user.username,
        avatar: user.avatar,
        hasDiscordDeco: user.has_discord_deco === 1
      };
      res.json({ loggedIn: true, user: req.session.user });
    } else {
      res.json({ loggedIn: false });
    }
  } catch (err) {
    res.json({ loggedIn: true, user: req.session.user });
  }
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/api/players', async (req, res) => {
  try {
    const data = await db.readPlayers();
    const players = data.players.map(p => ({
      ...p,
      overallScore: getOverallScore(p)
    }));
    players.sort((a, b) => b.overallScore - a.overallScore);
    
    const ranked = players.map((p, i) => ({ ...p, overallRank: i + 1 }));
    
    res.json({ success: true, players: ranked });
  } catch (err) {
    console.error('Error fetching players:', err);
    res.status(500).json({ success: false, players: [] });
  }
});

app.get('/api/rankings/:mode', async (req, res) => {
  try {
    let mode = req.params.mode.toLowerCase();
    const validModes = ['vanilla', 'uhc', 'pot', 'nethop', 'nethot', 'smp', 'sword', 'axe', 'mace', 'shieldless'];
    if (!validModes.includes(mode)) {
      return res.status(400).json({ success: false, message: 'Invalid mode' });
    }
    
    const dataMode = mode === 'nethot' ? 'nethop' : mode;

    const data = await db.readPlayers();
    const tierColumns = { 1: [], 2: [], 3: [], 4: [], 5: [] };

    data.players
      .filter(p => p.tiers && p.tiers[dataMode])
      .forEach(player => {
        const col = getTierColumn(player.tiers[dataMode]);
        if (col && tierColumns[col]) {
          tierColumns[col].push({
            ...player,
            tier: player.tiers[dataMode],
            tierPoints: getTierPoints(player.tiers[dataMode]),
            overallScore: getOverallScore(player)
          });
        }
      });

    for (const col in tierColumns) {
      tierColumns[col].sort((a, b) => b.tierPoints - a.tierPoints || a.username.localeCompare(b.username));
    }

    res.json({ success: true, tierColumns });
  } catch (err) {
    console.error('Error fetching mode rankings:', err);
    res.status(500).json({ success: false, tierColumns: {} });
  }
});

const clientBuildPath = path.join(__dirname, 'client', 'dist');
if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath, {
    etag: false,
    setHeaders: (res, path) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  }));

  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
} else {
  app.use((req, res) => {
    res.status(404).json({ error: 'Not found. Run npm run build in client/ first.' });
  });
}

app.listen(PORT, () => {
  console.log(`\n✅ Server running on http://localhost:${PORT}`);
  console.log(`🏠 Home: http://localhost:${PORT}/home`);
  console.log(`📊 Rankings: http://localhost:${PORT}/rankings/overall`);
  console.log(`📚 API Docs: http://localhost:${PORT}/api`);
  console.log(`🔐 Admin: http://localhost:${PORT}/admin\n`);
});