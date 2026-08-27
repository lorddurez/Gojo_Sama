const { getUser, updateBalance, db } = require('../database/database');
const { isMainOwner, isSubOwner, getSubOwnerAllowance, deductSubOwnerAllowance } = require('../utils/permissions');
const { parseMoney } = require('../utils/money');

module.exports = {
  command: 'give',
  description: '[OWNER/SUB-OWNER] Give money to a user',
  async execute(msg, bot, args) {
    const userId = msg.from.id.toString();
    
    // Check permissions
    const isOwner = isMainOwner(userId);
    const isSub = isSubOwner(userId);
    
    if (!isOwner && !isSub) {
      return bot.sendMessage(msg.chat.id, 
        '👁️ *GOJO:* You don\'t have permission to use this command.',
        { parse_mode: 'Markdown' }
      );
    }
    
    // Parse arguments: /give @username amount
    if (args.length < 2) {
      return bot.sendMessage(msg.chat.id, 
        '💀 *GOJO:* Use: `/give @username amount`',
        { parse_mode: 'Markdown' }
      );
    }
    
    const targetUsername = args[0].replace('@', '');
    let amount;
    try {
      amount = parseMoney(args[1]);
    } catch (e) {
      return bot.sendMessage(msg.chat.id, 
        '👁️ *GOJO:* Enter a valid number. No decimals.',
        { parse_mode: 'Markdown' }
      );
    }
    
    if (amount <= 0n) {
      return bot.sendMessage(msg.chat.id, 
        '💀 *GOJO:* Amount must be positive, genius.',
        { parse_mode: 'Markdown' }
      );
    }
    
    // Find target
    const targetUser = db.prepare('SELECT * FROM users WHERE username = ?').get(targetUsername);
    if (!targetUser) {
      return bot.sendMessage(msg.chat.id, 
        '👁️ *GOJO:* That user doesn\'t exist.',
        { parse_mode: 'Markdown' }
      );
    }
    
    // Check sub-owner limits
    if (isSub) {
      const allowance = getSubOwnerAllowance(userId);
      if (!allowance || allowance.remaining < amount) {
        const formattedRemaining = allowance ? allowance.remaining.toLocaleString() : '0';
        return bot.sendMessage(msg.chat.id, 
          `💀 *GOJO:* You've exceeded your allowance!
          
🔄 Remaining: $${formattedRemaining}
💸 Requested: $${amount.toLocaleString()}
👁️ Ask the main owner for more power.`,
          { parse_mode: 'Markdown' }
        );
      }
      
      // Deduct from sub-owner allowance
      try {
        deductSubOwnerAllowance(userId, amount);
      } catch (e) {
        return bot.sendMessage(msg.chat.id, 
          '😤 *GOJO:* Allowance error. Try again.',
          { parse_mode: 'Markdown' }
        );
      }
    }
    
    // Give money
    const currentBalance = BigInt(targetUser.balance);
    const newBalance = currentBalance + amount;
    updateBalance(targetUser.user_id, newBalance);
    
    await bot.sendMessage(msg.chat.id, 
      `💀 *GOJO SAMA:* MONEY TRANSFER COMPLETE!
      
👤 Target: @${targetUsername}
💰 Amount: $${amount.toLocaleString()}
🔄 New Balance: $${newBalance.toLocaleString()}
${isOwner ? '👁️ *Main Owner\'s Will*' : '⚡ *Sub-Owner\'s Power*'}

♾️ *The strong lift others up.*`,
      { parse_mode: 'Markdown' }
    );
  }
};
