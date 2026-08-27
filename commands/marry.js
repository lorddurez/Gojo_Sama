const { getUser, db } = require('../database/database');

module.exports = {
  command: 'marry',
  description: 'Marry another user (@username)',
  async execute(msg, bot, args) {
    const userId = msg.from.id.toString();
    const username = msg.from.username || 'unknown';
    const firstName = msg.from.first_name || 'User';
    
    // Check if target is provided
    if (args.length === 0) {
      return bot.sendMessage(msg.chat.id, 
        '💀 *GOJO SAYS:* Specify who you want to marry, fool! `/marry @username`',
        { parse_mode: 'Markdown' }
      );
    }
    
    const targetUsername = args[0].replace('@', '');
    
    // Find target user in database
    const targetUser = db.prepare('SELECT * FROM users WHERE username = ?').get(targetUsername);
    if (!targetUser) {
      return bot.sendMessage(msg.chat.id, 
        '👁️ *GOJO:* That sorcerer doesn\'t exist. Try again.',
        { parse_mode: 'Markdown' }
      );
    }
    
    const targetId = targetUser.user_id;
    
    // Can't marry yourself
    if (userId === targetId) {
      return bot.sendMessage(msg.chat.id, 
        '😎 *GOJO:* Marry yourself? You\'re powerful, but not THAT powerful.',
        { parse_mode: 'Markdown' }
      );
    }
    
    // Check if user is already married
    const user = getUser(userId);
    if (user.married_to) {
      return bot.sendMessage(msg.chat.id, 
        '💔 *GOJO:* You\'re already bound to someone. No polygamy in my domain.',
        { parse_mode: 'Markdown' }
      );
    }
    
    // Check if target is married
    if (targetUser.married_to) {
      return bot.sendMessage(msg.chat.id, 
        '💔 *GOJO:* That person is already taken. Find another.',
        { parse_mode: 'Markdown' }
      );
    }
    
    // Perform marriage
    const stmt = db.prepare('UPDATE users SET married_to = ? WHERE user_id = ?');
    const transaction = db.transaction(() => {
      stmt.run(targetId, userId);
      stmt.run(userId, targetId);
    });
    transaction();
    
    await bot.sendMessage(msg.chat.id, 
      `💍 *GOJO SAMA:* Congratulations! @${username} and @${targetUsername} are now married!
      
♾️ *The strongest couples conquer together!*

💀 Don't make me regret this.`,
      { parse_mode: 'Markdown' }
    );
  }
};
