# VSList (Web + Discord Bot)

PvP tier-ranking ecosystem for Minecraft combining a **React + Express** rankings website (`web/`) and a **discord.js v14** tier-testing bot (`bot/`).

## Attribution

- **Original author**: **Zir (ZirVN)** created the initial VSList project.
- **Maintainer & continued development**: **atk_meow** took over maintenance and further development.

## Structure

- **`web/`**:
  - Frontend (`client/`): React 18, Vite 5, React Router 6, Axios, Framer Motion
  - Pages: `Home`, `Rankings`, `ModeRankings`, `Player`, `Admin`, `AdminLogin`, `ApiDocs`, `NotFound`
  - Backend (`server.js`): Node.js, Express 4, `express-session`, SQLite3, Discord OAuth2
  - API routes: `/api/player/:username`, `/api/search`, `/api/players`, `/api/rankings/:mode`, `/api/auth/discord`, `/api/auth/discord/callback`, `/api/auth/me`, `/api/auth/logout`, `/api/sql`
- **`bot/`**:
  - Node.js, `discord.js` v14, `sqlite3`, `canvas`, `qrcode`, `@payos/node`
  - `22` feature modules under `ft/` (verification, queue, tester workflows, tickets, leaderboard, image builder, perks, cooldown resets, restore/sync)

## Environment Variables

Configure environment variables via `.env` (never commit `.env` files):

- **Web**: Discord OAuth2 credentials, session secret, and **`SQL_API_SECRET`** (required to protect `POST /api/sql`).
- **Bot**: Discord bot token, `WEB_API_URL`, and matching **`SQL_API_SECRET`**.

## Getting Started

```bash
# Web backend
cd web && npm install && npm start

# Web frontend (dev)
cd web/client && npm install && npm run dev

# Discord bot
cd bot && npm install && npm start
```

## License

Released under the [MIT License](LICENSE).
