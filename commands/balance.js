const { getUser } = require('../database/database');
const { formatMoneyFull } = require('../utils/money');

function getLevel(balance) {
  // Simple level system based on balance
  if (balance < 1000000n) return 1;
  if (balance < 10000000n) return 2;
  if (balance < 50000000n) return 3;
  if (balance < 100000000n) return 4;
  if (balance < 500000000n) return 5;
  if (balance < 1000000000n) return 6;
  if (balance < 5000000000n) return 7;
  if (balance < 10000000000n) return 8;
  if (balance < 50000000000n) return 9;
  return 10;
}

module.exports = {
  command: 'balance',
  description: 'Check your balance',
  async execute(msg, bot, db) {
    const userId = msg.from.id.toString();
    const username = msg.from.username || 'unknown';
    const firstName = msg.from.first_name || 'User';
    
    const user = getUser(userId, username, firstName);
    const balance = BigInt(user.balance);
    const level = getLevel(balance);
    
    const message = `
🌀 GOJO SAMA
━━━━━━━━━━━━━━━━
👤 User: @${username} (${firstName})
💰 Balance: ${formatMoneyFull(balance)}
⭐ Level: ${level}
♾️ Power Level: ${level >= 10 ? 'INFINITE' : 'Growing'}
━━━━━━━━━━━━━━━━
${level >= 8 ? '👁️ The strongest don\'t stay broke.' : '🔵 Keep grinding, young sorcerer.'}
    `.trim();
    
    await bot.sendMessage(msg.chat.id, message, { parse_mode: 'Markdown' });
  }
};
