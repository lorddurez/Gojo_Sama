const { getUser, getBalance, updateBalance, db, transaction } = require('../database/database');
const config = require('../config');

const cooldowns = new Map();

module.exports = {
  command: 'kill',
  description: 'Kill another user and take their money (economy mechanic)',
  async execute(msg, bot, args) {
    const userId = msg.from.id.toString();
    const username = msg.from.username || 'unknown';
    const firstName = msg.from.first_name || 'User';
    
    // Check target
    if (args.length === 0) {
      return bot.sendMessage(msg.chat.id, 
        '💀 *GOJO:* Who you wanna kill? `/kill @username`',
        { parse_mode: 'Markdown' }
      );
    }
    
    const targetUsername = args[0].replace('@', '');
    const targetUser = db.prepare('SELECT * FROM users WHERE username = ?').get(targetUsername);
    if (!targetUser) {
      return bot.sendMessage(msg.chat.id, 
        '👁️ *GOJO:* That weakling doesn\'t exist.',
        { parse_mode: 'Markdown' }
      );
    }
    
    const targetId = targetUser.user_id;
    
    // Can't kill self
    if (userId === targetId) {
      return bot.sendMessage(msg.chat.id, 
        '😎 *GOJO:* Killing yourself? Even *I* can\'t bring you back from that.',
        { parse_mode: 'Markdown' }
      );
    }
    
    // Check cooldown
    const now = Date.now();
    const lastKill = cooldowns.get(userId) || 0;
    const cooldownMs = config.killCooldown * 1000;
    if (now - lastKill < cooldownMs) {
      const remaining = Math.ceil((cooldownMs - (now - lastKill)) / 1000);
      return bot.sendMessage(msg.chat.id, 
        `⏳ *GOJO:* Chill out! Wait ${remaining} seconds before killing again.`,
        { parse_mode: 'Markdown' }
      );
    }
    
    // Check if target has shield
    const shieldExpires = targetUser.shield_expires;
    if (shieldExpires && shieldExpires * 1000 > now) {
      const remainingMinutes = Math.ceil((shieldExpires * 1000 - now) / 60000);
      return bot.sendMessage(msg.chat.id, 
        `🛡️ *GOJO:* That sorcerer is protected by Infinite Void! Shield active for ${remainingMinutes} more minutes.
        
You can't touch them. Yet.`,
        { parse_mode: 'Markdown' }
      );
    }
    
    // Get target balance
    const targetBalance = BigInt(targetUser.balance);
    if (targetBalance === 0n) {
      return bot.sendMessage(msg.chat.id, 
        '😏 *GOJO:* That broke sorcerer has nothing. Not worth your time.',
        { parse_mode: 'Markdown' }
      );
    }
    
    // Perform kill transfer
    try {
      transaction(() => {
        // Get attacker balance
        const attacker = getUser(userId);
        const attackerBalance = BigInt(attacker.balance);
        
        // Update balances
        updateBalance(userId, attackerBalance + targetBalance);
        updateBalance(targetId, 0n);
        
        // Update cooldown
        cooldowns.set(userId, now);
        const stmt = db.prepare(`
          INSERT OR REPLACE INTO cooldowns (user_id, last_kill) VALUES (?, ?)
        `);
        stmt.run(userId, now);
      });
      
      const formattedAmount = targetBalance.toLocaleString();
      await bot.sendMessage(msg.chat.id, 
        `💀 *GOJO SAMA:* DOMAIN EXPANSION - INFINITE VOID!
        
⚡ @${username} obliterated @${targetUsername}!
💰 Stolen: $${formattedAmount}
👁️ Victim's balance: $0

♾️ *The strong devour the weak. That's the law.*`,
        { parse_mode: 'Markdown' }
      );
    } catch (error) {
      console.error('Kill error:', error);
      await bot.sendMessage(msg.chat.id, 
        '😤 *GOJO:* Something went wrong. Try again later.',
        { parse_mode: 'Markdown' }
      );
    }
  }
};
