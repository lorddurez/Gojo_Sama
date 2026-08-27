# GOJO SAMA - Telegram Economy Bot

A Gojo-inspired economy bot for Telegram with marriage, kill, shield, and daily claim systems.

## Features

- 💰 Balance system with levels
- 💍 Marriage between users
- 💀 Kill mechanic (steal all money)
- 🛡️ Shield protection system
- 🎁 Daily claims ($1,000,000)
- 👑 Owner/Sub-owner system
- 💾 SQLite persistence

## Commands

- `/balance` - Check your balance and level
- `/marry @username` - Marry another user
- `/kill @username` - Kill and steal from another user
- `/shield hours` - Activate shield (costs $100k/hour)
- `/claim` - Claim daily $1M reward
- `/give @username amount` - [Owner/Sub-owner] Give money
- `/addsub @username allowance` - [Main owner] Add sub-owner

## Installation

1. Clone the repository
2. Copy `.env.example` to `.env` and fill in your values
3. Run `npm install`
4. Run `npm start`

## Environment Variables

- `BOT_TOKEN` - Your Telegram bot token
- `OWNER_ID` - Your Telegram user ID
- `DATABASE_PATH` - Path to SQLite database (optional)
- `KILL_COOLDOWN_SECONDS` - Cooldown for kill command (default: 60)
- `SHIELD_COST_PER_HOUR` - Shield cost per hour (default: 100000)
- `DAILY_REWARD` - Daily claim reward (default: 1000000)

## Deployment on Pterodactyl

1. Upload all files to your server
2. Set the startup command to `npm start`
3. Configure environment variables in the panel
4. Ensure the `data/` directory is writable
5. Start the server

## Security

- Never share your `.env` file
- Revoke compromised tokens immediately
- All money uses BigInt for arbitrary precision
- Transactions are atomic to prevent race conditions

## License

MIT
