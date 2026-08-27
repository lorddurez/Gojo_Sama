require('dotenv').config();
const path = require('path');

module.exports = {
  botToken: process.env.BOT_TOKEN,
  ownerId: process.env.OWNER_ID,
  dbPath: process.env.DATABASE_PATH || path.join(__dirname, '..', 'data', 'gojo.db'),
  killCooldown: parseInt(process.env.KILL_COOLDOWN_SECONDS) || 60,
  shieldCostPerHour: BigInt(process.env.SHIELD_COST_PER_HOUR) || 100000n,
  dailyReward: BigInt(process.env.DAILY_REWARD) || 1000000n,
};
