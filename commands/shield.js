const { getUser, db, transaction } = require('../database/database');
const config = require('../config');
const { parseMoney } = require('../utils/money');

module.exports = {
  command: 'shield',
  description: 'Activate a shield to protect against kills (costs $100,000/hour)',
  async execute(msg, bot, args) {
    const userId = msg.from.id.toString();
    const username = msg.from.username || 'unknown';
    const firstName = msg.from.first_name || 'User';
    
    // Check hours
    if (args.length === 0) {
      return bot.sendMessage(msg.chat.id, 
        '🛡️ *GOJO:* How many hours you wanna shield? `/shield 5` (costs $100k/hour)',
        { parse_mode: 'Markdown' }
      );
    }
    
    const hours = parseInt(args[0]);
    if (isNaN(hours) || hours < 1 || hours > 168) { // Max 7 days
      return bot.sendMessage(msg.chat.id, 
        '👁️ *GOJO:* Enter a valid number of hours (1-168). Don\'t test me.',
        { parse_mode: 'Markdown' }
      );
    }
    
    const cost = BigInt(hours) * config.shieldCostPerHour;
    const user = getUser(userId, username, firstName);
    const balance = BigInt(user.balance);
    
    if (balance < cost) {
      const formattedCost = cost.toLocaleString();
      const formattedBalance = balance.toLocaleString();
      return bot.sendMessage(msg.chat.id, 
        `💀 *GOJO:* You can't afford this shield, scrub!
        
🛡️ Cost: $${formattedCost}
💰 Your balance: $${formattedBalance}
👁️ Go earn more money first.`,
        { parse_mode: 'Markdown' }
      );
    }
    
    // Activate shield
    const now = Math.floor(Date.now() / 1000);
    const expires = now + (hours * 3600);
    
    try {
      transaction(() => {
        // Deduct money
        const newBalance = balance - cost;
        const stmt = db.prepare('UPDATE users SET balance = ?, shield_expires = ? WHERE user_id = ?');
        stmt.run(newBalance.toString(), expires, userId);
      });
      
      const formattedCost = cost.toLocaleString();
      const formattedExpires = new Date(expires * 1000).toLocaleString();
      
      await bot.sendMessage(msg.chat.id, 
        `🛡️ *GOJO SAMA:* INFINITE SHIELD ACTIVATED!
        
🌀 Duration: ${hours} hour${hours > 1 ? 's' : ''}
💰 Cost: $${formattedCost}
⏰ Expires: ${formattedExpires}
👁️ You're now protected by the Limitless!

♾️ *Nothing touches you now. Enjoy your invincibility.*`,
        { parse_mode: 'Markdown' }
      );
    } catch (error) {
      console.error('Shield error:', error);
      await bot.sendMessage(msg.chat.id, 
        '😤 *GOJO:* Shield activation failed. Try again.',
        { parse_mode: 'Markdown' }
      );
    }
  }
};
