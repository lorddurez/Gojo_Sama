const { getUser, updateBalance, db, transaction } = require('../database/database');
const config = require('../config');

module.exports = {
  command: 'claim',
  description: 'Claim your daily reward ($1,000,000)',
  async execute(msg, bot) {
    const userId = msg.from.id.toString();
    const username = msg.from.username || 'unknown';
    const firstName = msg.from.first_name || 'User';
    
    const user = getUser(userId, username, firstName);
    const now = Math.floor(Date.now() / 1000);
    const lastClaim = user.last_claim || 0;
    const cooldown = 86400; // 24 hours in seconds
    
    if (lastClaim > 0 && now - lastClaim < cooldown) {
      const remaining = cooldown - (now - lastClaim);
      const hours = Math.floor(remaining / 3600);
      const minutes = Math.floor((remaining % 3600) / 60);
      return bot.sendMessage(msg.chat.id, 
        `⏳ *GOJO:* You're too greedy! Wait ${hours}h ${minutes}m before claiming again.
        
♾️ *Patience, young sorcerer.*`,
        { parse_mode: 'Markdown' }
      );
    }
    
    try {
      const reward = config.dailyReward;
      const currentBalance = BigInt(user.balance);
      const newBalance = currentBalance + reward;
      
      transaction(() => {
        const stmt = db.prepare('UPDATE users SET balance = ?, last_claim = ? WHERE user_id = ?');
        stmt.run(newBalance.toString(), now, userId);
      });
      
      const formattedReward = reward.toLocaleString();
      const formattedNewBalance = newBalance.toLocaleString();
      
      await bot.sendMessage(msg.chat.id, 
        `🎉 *GOJO SAMA:* DAILY REWARD CLAIMED!
        
💰 +$${formattedReward}
🔄 New Balance: $${formattedNewBalance}
👁️ Next claim available in 24 hours.

♾️ *Even the strongest need daily training.*`,
        { parse_mode: 'Markdown' }
      );
    } catch (error) {
      console.error('Claim error:', error);
      await bot.sendMessage(msg.chat.id, 
        '😤 *GOJO:* Claim failed. Try again later.',
        { parse_mode: 'Markdown' }
      );
    }
  }
};
