const { getUser, db, transaction } = require('../database/database');
const { isMainOwner } = require('../utils/permissions');
const { parseMoney } = require('../utils/money');

module.exports = {
  command: 'addsub',
  description: '[MAIN OWNER] Add a sub-owner with allowance',
  async execute(msg, bot, args) {
    const userId = msg.from.id.toString();
    
    if (!isMainOwner(userId)) {
      return bot.sendMessage(msg.chat.id, 
        '👁️ *GOJO:* Only the main owner can do this.',
        { parse_mode: 'Markdown' }
      );
    }
    
    if (args.length < 2) {
      return bot.sendMessage(msg.chat.id, 
        '💀 *GOJO:* Use: `/addsub @username allowance`',
        { parse_mode: 'Markdown' }
      );
    }
    
    const targetUsername = args[0].replace('@', '');
    let allowance;
    try {
      allowance = parseMoney(args[1]);
    } catch (e) {
      return bot.sendMessage(msg.chat.id, 
        '👁️ *GOJO:* Enter a valid allowance amount.',
        { parse_mode: 'Markdown' }
      );
    }
    
    if (allowance <= 0n) {
      return bot.sendMessage(msg.chat.id, 
        '💀 *GOJO:* Allowance must be positive.',
        { parse_mode: 'Markdown' }
      );
    }
    
    const targetUser = db.prepare('SELECT * FROM users WHERE username = ?').get(targetUsername);
    if (!targetUser) {
      return bot.sendMessage(msg.chat.id, 
        '👁️ *GOJO:* That user doesn\'t exist.',
        { parse_mode: 'Markdown' }
      );
    }
    
    const targetId = targetUser.user_id;
    
    // Can't make yourself sub-owner (you're already main owner)
    if (targetId === userId) {
      return bot.sendMessage(msg.chat.id, 
        '😎 *GOJO:* You\'re already the main owner, fool.',
        { parse_mode: 'Markdown' }
      );
    }
    
    // Update user to sub-owner
    transaction(() => {
      const stmt = db.prepare(`
        UPDATE users 
        SET is_subowner = 1, 
            sub_allowance = ?, 
            sub_remaining = ? 
        WHERE user_id = ?
      `);
      stmt.run(allowance.toString(), allowance.toString(), targetId);
    });
    
    await bot.sendMessage(msg.chat.id, 
      `⚡ *GOJO SAMA:* SUB-OWNER APPOINTED!
      
👤 User: @${targetUsername}
💰 Allowance: $${allowance.toLocaleString()}
🔄 Remaining: $${allowance.toLocaleString()}
👁️ Use `/give` to distribute money.

♾️ *Power is a gift. Use it wisely.*`,
      { parse_mode: 'Markdown' }
    );
  }
};
