const TelegramBot = require('node-telegram-bot-api');
const config = require('./config');
const { getUser } = require('./database/database');
const fs = require('fs');
const path = require('path');

// Validate configuration
if (!config.botToken) {
  console.error('❌ BOT_TOKEN not set in environment!');
  process.exit(1);
}

if (!config.ownerId) {
  console.error('❌ OWNER_ID not set in environment!');
  process.exit(1);
}

// Create bot instance
const bot = new TelegramBot(config.botToken, { polling: true });

// Load all commands
const commands = new Map();
const commandFiles = fs.readdirSync(path.join(__dirname, 'commands'))
  .filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(`./commands/${file}`);
  commands.set(command.command, command);
  console.log(`✅ Loaded command: /${command.command}`);
}

console.log(`🚀 GOJO SAMA bot started!`);
console.log(`👁️ Owner ID: ${config.ownerId}`);
console.log(`📦 ${commands.size} commands loaded`);

// Set bot commands in Telegram
const commandList = Array.from(commands.values()).map(cmd => ({
  command: cmd.command,
  description: cmd.description || 'No description'
}));

bot.setMyCommands(commandList)
  .then(() => console.log('✅ Commands registered with Telegram'))
  .catch(err => console.error('❌ Failed to register commands:', err));

// Handle commands
bot.onText(/^\/(\w+)(?:\s+(.*))?$/, async (msg, match) => {
  const commandName = match[1].toLowerCase();
  const args = match[2] ? match[2].split(/\s+/).filter(arg => arg.length > 0) : [];
  
  const command = commands.get(commandName);
  if (!command) {
    // Unknown command, ignore (Telegram already shows "command not found")
    return;
  }
  
  try {
    // Ensure user exists in database
    const userId = msg.from.id.toString();
    getUser(userId, msg.from.username || 'unknown', msg.from.first_name || 'User');
    
    // Execute command
    await command.execute(msg, bot, args);
  } catch (error) {
    console.error(`❌ Error executing /${commandName}:`, error);
    try {
      await bot.sendMessage(msg.chat.id, 
        '💀 *GOJO:* Something went wrong. Try again later.\n\n' +
        `Error: ${error.message.substring(0, 100)}`,
        { parse_mode: 'Markdown' }
      );
    } catch (sendError) {
      console.error('❌ Failed to send error message:', sendError);
    }
  }
});

// Handle any other messages (optional welcome)
bot.on('message', (msg) => {
  if (msg.text && !msg.text.startsWith('/')) {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, 
      `🌀 *GOJO SAMA:* Use /balance, /claim, or /help to see all commands.
      
👁️ *I am the strongest. Prove yourself.*`,
      { parse_mode: 'Markdown' }
    ).catch(() => {});
  }
});

// Error handling for bot polling
bot.on('polling_error', (error) => {
  console.error('❌ Polling error:', error.code, error.response?.body);
  if (error.code === 'ETIMEDOUT' || error.code === 'ECONNRESET') {
    console.log('🔄 Network error, bot will retry automatically...');
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 GOJO SAMA shutting down...');
  bot.stopPolling();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n👋 GOJO SAMA shutting down (SIGTERM)...');
  bot.stopPolling();
  process.exit(0);
});

// Unhandled rejections
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled rejection:', error);
});

module.exports = { bot, commands };
