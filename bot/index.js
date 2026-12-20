const { execSync } = require('child_process');
function autoInstall() {
  const dependencies = ['dotenv', 'discord.js', 'canvas'];
  let missing = false;
  for (const dep of dependencies) {
    try {
      require(dep); 
    } catch (e) {
      missing = true;
      console.log(`[Auto-Install] Phát hiện lỗi module ${dep}: ${e.message}`);
    }
  }
  if (missing) {
    console.log('[Auto-Install] Bắt đầu tự động tải các module (sẽ mất khoảng 1-2 phút)...');
    try {
      execSync('npm install dotenv discord.js canvas', { stdio: 'inherit' });
      console.log('[Auto-Install] Đã tải xong! Đang khởi động bot...');
    } catch (error) {
      console.error('[Auto-Install] Lỗi khi tự động cài đặt:', error.message);
    }
  }
}
autoInstall();

require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  MessageFlags,
  SlashCommandBuilder,
  Partials,
  ActivityType,
  PermissionFlagsBits,
} = require('discord.js');

const TOKEN = process.env.BOT_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !CLIENT_ID) {
  console.error('❌ Thiếu BOT_TOKEN hoặc CLIENT_ID trong file .env. Vui lòng kiểm tra lại.');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel, Partials.Message],
});

const { sendVerifyPanel, createVerifyModal, handleVerifyModal } = require('./ft/verify');
const { handleQueueSelect, sendWaitlistPanel, handleCooldownButton } = require('./ft/queue');
const { openQueue, handleQueueButton: handleTesterQueueButton, handleResults, handleSkipTest, handleJoinTest, handleOutTest, closeAllQueuesOnStartup, createQueueClosedContainer } = require('./ft/tester');
const { handleSync } = require('./ft/sync');
const { handleLeaderboard, handleStats } = require('./ft/stats');
const { data: restoreData, execute: executeRestore } = require('./ft/restore');
const { data: restoreSingleData, execute: executeRestoreSingle } = require('./ft/restore-single');
const { handleNick } = require('./ft/nick');
const { handleBuy, handleBuyCheck } = require('./ft/buy');
const { handleGuildMemberAdd } = require('./ft/welcome');
const { handleAddTester } = require('./ft/addtester');
const { handleResetCooldown } = require('./ft/resetcooldown');
const { data: resetCooldownAllData, execute: executeResetCooldownAll } = require('./ft/resetcooldownall');
const { data: resetLeaderboardData, execute: executeResetLeaderboard } = require('./ft/resetleaderboard');
const { handleTesterLeaderboard, handleSetupTestLeaderboard, updateAutoLeaderboard } = require('./ft/leaderboard');
const { handleAddRole } = require('./ft/addrole');
const { handleUnverify } = require('./ft/unverify');
const { handleDoiten } = require('./ft/doiten');
const { transferDiscordData, transferMCData, executeTransferDiscord, executeTransferMC } = require('./ft/admin-accounts');
const db = require('./database');

const { createTicketPanel, handleTicketButton, handleTicketClose , handleTicketAdd, autoCloseTickets } = require('./ft/ticket');

const commands = [
  restoreData,
  restoreSingleData,
  resetCooldownAllData,
  resetLeaderboardData,
  transferDiscordData,
  transferMCData,
  new SlashCommandBuilder()
    .setName('verify-panel')
    .setDescription('Gửi panel xác thực vào kênh hiện tại (Admin)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder()
    .setName('waitlist-panel')
    .setDescription('Gửi panel tham gia hàng chờ (Admin)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder()
    .setName('queue-open')
    .setDescription('Mở waitlist cho mode cụ thể (Tester/Staff)')
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Chọn mode')
        .setRequired(true)
        .addChoices(
          { name: 'Vanilla', value: 'Vanilla' },
          { name: 'UHC', value: 'UHC' },
          { name: 'Pot', value: 'Pot' },
          { name: 'NethOP', value: 'NethOP' },
          { name: 'Sword', value: 'Sword' },
          { name: 'Axe', value: 'Axe' },
          { name: 'Mace', value: 'Mace' },
          { name: 'SMP', value: 'SMP' }
        )),
  new SlashCommandBuilder()
    .setName('jointest')
    .setDescription('Tham gia vào một Queue đang mở để cùng test (Tester)')
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Mode muốn tham gia')
        .setRequired(true)
        .addChoices(
          { name: 'Vanilla', value: 'Vanilla' },
          { name: 'UHC', value: 'UHC' },
          { name: 'Pot', value: 'Pot' },
          { name: 'NethOP', value: 'NethOP' },
          { name: 'Sword', value: 'Sword' },
          { name: 'Axe', value: 'Axe' },
          { name: 'Mace', value: 'Mace' },
          { name: 'SMP', value: 'SMP' }
        )),
  new SlashCommandBuilder()
    .setName('outtest')
    .setDescription('Rời khỏi Queue đang mở (Tester)')
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Mode muốn rời khỏi')
        .setRequired(true)
        .addChoices(
          { name: 'Vanilla', value: 'Vanilla' },
          { name: 'UHC', value: 'UHC' },
          { name: 'Pot', value: 'Pot' },
          { name: 'NethOP', value: 'NethOP' },
          { name: 'Sword', value: 'Sword' },
          { name: 'Axe', value: 'Axe' },
          { name: 'Mace', value: 'Mace' },
          { name: 'SMP', value: 'SMP' }
        )),
  new SlashCommandBuilder()
    .setName('result')
    .setDescription('Gửi kết quả test và cấp tier')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Người chơi được test')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('tier')
        .setDescription('Chọn tier')
        .setRequired(true)
        .addChoices(
          { name: 'HT1', value: 'HT1' },
          { name: 'LT1', value: 'LT1' },
          { name: 'HT2', value: 'HT2' },
          { name: 'LT2', value: 'LT2' },
          { name: 'HT3', value: 'HT3' },
          { name: 'LT3', value: 'LT3' },
          { name: 'HT4', value: 'HT4' },
          { name: 'LT4', value: 'LT4' },
          { name: 'HT5', value: 'HT5' },
          { name: 'LT5', value: 'LT5' }
        ))
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Mode test')
        .setRequired(true)
        .addChoices(
          { name: 'Vanilla', value: 'Vanilla' },
          { name: 'UHC', value: 'UHC' },
          { name: 'Pot', value: 'Pot' },
          { name: 'NethOP', value: 'NethOP' },
          { name: 'Sword', value: 'Sword' },
          { name: 'Axe', value: 'Axe' },
          { name: 'Mace', value: 'Mace' },
          { name: 'SMP', value: 'SMP' }
        )),
  new SlashCommandBuilder()
    .setName('unverify')
    .setDescription('Hủy liên kết tài khoản Minecraft (xoá toàn bộ Tier)'),
  new SlashCommandBuilder()
    .setName('doiten')
    .setDescription('Đổi tên trong game (Giữ nguyên toàn bộ lịch sử Tier)')
    .addStringOption(option =>
      option.setName('new_name')
        .setDescription('Tên Minecraft mới của bạn')
        .setRequired(true)),
  new SlashCommandBuilder()
    .setName('untier')
    .setDescription('[ADMIN] Xóa toàn bộ tier của người chơi')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Người chơi cần xóa tier')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Mode muốn xóa tier (Bỏ trống để xóa TẤT CẢ mode)')
        .setRequired(false)
        .addChoices(
          { name: 'Vanilla', value: 'Vanilla' },
          { name: 'UHC', value: 'UHC' },
          { name: 'Pot', value: 'Pot' },
          { name: 'Netherite OP', value: 'NethOP' },
          { name: 'Sword', value: 'Sword' },
          { name: 'Axe', value: 'Axe' },
          { name: 'Mace', value: 'Mace' },
          { name: 'SMP', value: 'SMP' }
        )),
    new SlashCommandBuilder()
    .setName('tadd')
    .setDescription('Thêm người dùng vào Ticket hiện tại')
    .addUserOption(option => option.setName('user').setDescription('Người dùng cần thêm').setRequired(true)),
  new SlashCommandBuilder()
    .setName('ticket-panel')
    .setDescription('Gửi panel Ticket (Admin)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder()
    .setName('sync')
    .setDescription('Đồng bộ Username, Tier của tài khoản đang liên kết.')
    .addStringOption(option =>
      option.setName('type')
        .setDescription('Chọn dữ liệu muốn đồng bộ')
        .setRequired(true)
        .addChoices(
          { name: 'username', value: 'username' },
          { name: 'tierlist', value: 'tierlist' }
        )),
  new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Xem Leaderboard của VSList')
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Coi theo mode')
        .setRequired(false)
        .addChoices(
          { name: 'Vanilla', value: 'Vanilla' },
          { name: 'UHC', value: 'UHC' },
          { name: 'Pot', value: 'Pot' },
          { name: 'NethOP', value: 'NethOP' },
          { name: 'Sword', value: 'Sword' },
          { name: 'Axe', value: 'Axe' },
          { name: 'Mace', value: 'Mace' },
          { name: 'SMP', value: 'SMP' }
        ))
    .addIntegerOption(option =>
      option.setName('page')
        .setDescription('Chọn trang để coi')
        .setRequired(false)
        .setMinValue(1)),
  new SlashCommandBuilder()
    .setName('tier')
    .setDescription('Xem thông tin tier của người chơi')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Tên của người muốn xem (Bỏ trống để xem chính mình)')
        .setRequired(false)),
  new SlashCommandBuilder()
    .setName('nick')
    .setDescription('Đặt thêm nickname sau tên (VD: ZirVN_ | Cutee)')
    .addStringOption(option =>
      option.setName('nickname')
        .setDescription('Nickname bạn muốn đặt')
        .setRequired(true)),
  new SlashCommandBuilder()
    .setName('buy')
    .setDescription('Mua Perks trong VSList')
    .addStringOption(option =>
      option.setName('perk')
        .setDescription('Đặc quyền muốn mua')
        .setRequired(true)
        .addChoices(
          { name: 'Reset Cooldown', value: 'reset_cooldown' }
        ))
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Mode muốn Reset Cooldown')
        .setRequired(false)
        .addChoices(
          { name: 'Vanilla', value: 'Vanilla' },
          { name: 'UHC', value: 'UHC' },
          { name: 'Pot', value: 'Pot' },
          { name: 'NethOP', value: 'NethOP' },
          { name: 'Sword', value: 'Sword' },
          { name: 'Axe', value: 'Axe' },
          { name: 'Mace', value: 'Mace' },
          { name: 'SMP', value: 'SMP' }
        )),
  new SlashCommandBuilder()
    .setName('addtester')
    .setDescription('Thêm một Tester mới cho một Mode cụ thể (Chỉ Admin).')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Người dùng sẽ trở thành Tester')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Mode mà người dùng sẽ Test')
        .setRequired(true)
        .addChoices(
          { name: 'Vanilla', value: 'Vanilla' },
          { name: 'UHC', value: 'UHC' },
          { name: 'Pot', value: 'Pot' },
          { name: 'NethOP', value: 'NethOP' },
          { name: 'Sword', value: 'Sword' },
          { name: 'Axe', value: 'Axe' },
          { name: 'Mace', value: 'Mace' },
          { name: 'SMP', value: 'SMP' }
        )),
  new SlashCommandBuilder()
    .setName('resetcooldown')
    .setDescription('Reset cooldown cho một người chơi cụ thể (Chỉ Admin).')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Người chơi cần reset')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Mode muốn reset cooldown')
        .setRequired(true)
        .addChoices(
          { name: 'Vanilla', value: 'Vanilla' },
          { name: 'UHC', value: 'UHC' },
          { name: 'Pot', value: 'Pot' },
          { name: 'NethOP', value: 'NethOP' },
          { name: 'Sword', value: 'Sword' },
          { name: 'Axe', value: 'Axe' },
          { name: 'Mace', value: 'Mace' },
          { name: 'SMP', value: 'SMP' }
        )),
  new SlashCommandBuilder()
    .setName('skiptest')
    .setDescription('Bỏ qua người này và đóng thread test hiện tại'),
    new SlashCommandBuilder()
    .setName('setupleaderboard')
    .setDescription('Cài đặt Auto Tester Leaderboard vào kênh hiện tại (Admin)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder()
    .setName('testleaderboard')
    .setDescription('Xem Bảng Xếp Hạng các Tester chăm chỉ nhất trong 1 tháng qua')
    .addIntegerOption(option =>
      option.setName('page')
        .setDescription('Chọn trang để coi')
        .setRequired(false)
        .setMinValue(1)),
  new SlashCommandBuilder()
    .setName('xemthu')
    .setDescription('Xem thử thông báo Hàng chờ bị đóng (Dành cho Dev)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder()
    .setName('setrole')
    .setDescription('Cấp role cho người dùng (Chỉ dành cho Admin đặc biệt)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addUserOption(option => 
      option.setName('user')
        .setDescription('Người dùng cần cấp')
        .setRequired(true))
    .addRoleOption(option => 
      option.setName('role')
        .setDescription('Role muốn cấp')
        .setRequired(true)),
];

async function registerCommands() {
  commands.forEach(cmd => {
    if (typeof cmd.setDMPermission === 'function') {
      cmd.setDMPermission(false);
    }
  });

  const rest = new REST({ version: '10' }).setToken(TOKEN);
  try {
    console.log('🔄 Đang đăng ký lệnh slash cho TẤT CẢ server bot đang tham gia (cập nhật ngay lập tức)...');
    let successCount = 0;
    for (const guild of global.client.guilds.cache.values()) {
      try {
        await rest.put(
          Routes.applicationGuildCommands(CLIENT_ID, guild.id),
          { body: commands.map(cmd => cmd.toJSON()) }
        );
        successCount++;
      } catch (e) {
        console.warn(`Không thể đăng ký lệnh cho server ${guild.id}:`, e.message);
      }
    }
    console.log(`✅ Đã đăng ký xong lệnh cho ${successCount} server!`);
    
    console.log('🔄 Đang đăng ký lệnh slash toàn cục (có thể mất 1h để hiển thị ở DM)...');
    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands.map(cmd => cmd.toJSON()) }
    );
    console.log('✅ Các lệnh slash đã được đăng ký toàn cục!');
  } catch (error) {
    console.error('❌ Lỗi đăng ký lệnh:', error);
  }
}

client.once('clientReady', async () => {
  console.log(`🤖 VSList đã sẵn sàng! Đăng nhập với tên: ${client.user.tag}`);
  console.log(`   Code by ZirVN`);
  
  client.user.setPresence({
    activities: [{ 
      name: 'Minecraft PvP', 
      type: ActivityType.Streaming, 
      url: 'https://twitch.tv/minecraft' 
    }],
    status: 'online',
  });
  global.client = client;
  await registerCommands();

  try {
    await closeAllQueuesOnStartup();
  } catch (error) {
    console.error('❌ Lỗi khi tự động đóng queue lúc khởi động:', error);
  }

  setInterval(() => {
    autoCloseTickets(client);
  }, 3600000);

  setInterval(() => {
    updateAutoLeaderboard(client);
  }, 60000);
});

client.on('guildMemberAdd', async (member) => {
  try {
    await handleGuildMemberAdd(member);
  } catch (error) {
    console.error('❌ Lỗi xử lý guildMemberAdd (DM chào mừng):', error);
  }
});

client.on('interactionCreate', async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === 'verify-panel') {
        await sendVerifyPanel(interaction);
      } else if (interaction.commandName === 'waitlist-panel') {
        await sendWaitlistPanel(interaction);
      } else if (interaction.commandName === 'queue-open') {
        const mode = interaction.options.getString('mode');
        await openQueue(interaction, mode);
      } else if (interaction.commandName === 'jointest') {
        await handleJoinTest(interaction);
      } else if (interaction.commandName === 'outtest') {
        await handleOutTest(interaction);
      } else if (interaction.commandName === 'result') {
        const targetUser = interaction.options.getUser('user');
        const tier = interaction.options.getString('tier');
        const mode = interaction.options.getString('mode');
        await handleResults(interaction, targetUser, tier, mode);
      } else if (interaction.commandName === 'sync') {
        await handleSync(interaction);
      } else if (interaction.commandName === 'khoiphuc') {
        await executeRestore(interaction);
      } else if (interaction.commandName === 'khoiphucle') {
        await executeRestoreSingle(interaction);
      } else if (interaction.commandName === 'leaderboard') {
        await handleLeaderboard(interaction);
      } else if (interaction.commandName === 'setupleaderboard') {
        await handleSetupTestLeaderboard(interaction);
      } else if (interaction.commandName === 'testleaderboard') {
        await handleTesterLeaderboard(interaction);
      } else if (interaction.commandName === 'tier') {
        await handleStats(interaction);
      } else if (interaction.commandName === 'skiptest') {
        await handleSkipTest(interaction);
      } else if (interaction.commandName === 'nick') {
        await handleNick(interaction);
      } else if (interaction.commandName === 'buy') {
        await handleBuy(interaction);
      } else if (interaction.commandName === 'addtester') {
        await handleAddTester(interaction);
      } else if (interaction.commandName === 'resetcooldown') {
        await handleResetCooldown(interaction);
      } else if (interaction.commandName === 'resetcooldownall') {
        await executeResetCooldownAll(interaction);
      } else if (interaction.commandName === 'resetleaderboard') {
        await executeResetLeaderboard(interaction);
      } else if (interaction.commandName === 'xemthu') {
        const closedData = createQueueClosedContainer('Vanilla (Demo)');
        await interaction.reply(closedData);
      } else if (interaction.commandName === 'setrole') {
        await handleAddRole(interaction);
      } else if (interaction.commandName === 'unverify') {
        await handleUnverify(interaction);
      } else if (interaction.commandName === 'doiten') {
        await handleDoiten(interaction);
      } else if (interaction.commandName === 'chuyendis') {
        await executeTransferDiscord(interaction);
      } else if (interaction.commandName === 'chuyenmc') {
        await executeTransferMC(interaction);
      } else if (interaction.commandName === 'untier') {
        const { handleUntier } = require('./ft/untier');
        await handleUntier(interaction);
      } else if (interaction.commandName === 'tadd') {
        await handleTicketAdd(interaction);
      } else if (interaction.commandName === 'ticket-panel') {
        const panel = createTicketPanel();
        await interaction.channel.send(panel);
        await interaction.reply({ content: 'Đã gửi panel Ticket!', flags: MessageFlags.Ephemeral });
      }
      return;
    }

    if (interaction.isButton()) {
      if (interaction.customId === 'verify_btn') {
        const modal = createVerifyModal();
        await interaction.showModal(modal);
        return;
      }
      if (interaction.customId === 'cooldown_btn') {
        await handleCooldownButton(interaction);
        return;
      }
      if (interaction.customId.startsWith('queue_')) {
        await handleTesterQueueButton(interaction);
        return;
      }
      if (interaction.customId.startsWith('buy_check_')) {
        await handleBuyCheck(interaction);
        return;
      }
      if (interaction.customId.startsWith('ticket_')) {
        if (interaction.customId === 'ticket_close') {
          await handleTicketClose(interaction);
        } else {
          await handleTicketButton(interaction);
        }
        return;
      }
    }

    if (interaction.isModalSubmit()) {
      if (interaction.customId === 'verify_modal') {
        await handleVerifyModal(interaction);
        return;
      }
    }

    if (interaction.isStringSelectMenu()) {
      if (interaction.customId === 'queue_select_mode') {
        await handleQueueSelect(interaction);
        return;
      }
      if (interaction.customId === 'ticket_hightest_select') {
        const { handleHighTestSelect } = require('./ft/ticket');
        await handleHighTestSelect(interaction);
        return;
      }
    }


  } catch (error) {
    console.error('❌ Lỗi xử lý tương tác:', error.message);
    try {
      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({
          content: 'Đã xảy ra lỗi mạng hoặc Bot xử lý quá tải, vui lòng thử lại.',
          flags: MessageFlags.Ephemeral,
        });
      }
    } catch (fallbackError) {
    }
  }
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  if (message.content.startsWith('!setrole')) {
    const args = message.content.trim().split(/ +/);
    
    if (message.author.id !== '1265194361004752970') {
      return message.reply('⛔ Bạn không có quyền sử dụng lệnh này!');
    }

    const targetUserId = args[1] ? args[1].replace(/[<@!>]/g, '') : null;
    const roleId = args[2] ? args[2].replace(/[<@&>]/g, '') : null;

    if (!targetUserId || !roleId) {
      return message.reply('❌ Cú pháp sai! Vui lòng dùng: `!setrole @người_dùng @role`');
    }

    try {
      const targetMember = await message.guild.members.fetch(targetUserId).catch(() => null);
      if (!targetMember) return message.reply('❌ Không tìm thấy người dùng này trong server.');

      const role = message.guild.roles.cache.get(roleId);
      if (!role) return message.reply('❌ Không tìm thấy Role này trong server.');

      await targetMember.roles.add(role.id);
      return message.reply(`✅ Đã cấp role **${role.name}** cho **${targetMember.user.username}** thành công!`);
    } catch (err) {
      console.error('Lỗi khi cấp role qua prefix:', err);
      return message.reply('❌ Lỗi! Không thể cấp role. Vui lòng kiểm tra xem Bot đã có quyền "Manage Roles" và Role của bot đã được kéo lên cao hơn role muốn cấp chưa nhé.');
    }
  }


  if (!message.guild && message.author.id === '1265194361004752970') {
    const match = message.content.match(/(.+?)(?:--->|-->|->|—>)(.+)/);
    if (match) {
      const oldName = match[1].trim();
      const newName = match[2].trim();

      try {
        const rows = await new Promise((resolve, reject) => {
          db.db.all(
            `SELECT user_id, game_name FROM verified_users WHERE game_name = ?`,
            [oldName],
            (err, rows) => { if (err) reject(err); else resolve(rows || []); }
          );
        });

        if (rows.length === 0) {
          return message.reply(`❌ Không tìm thấy người chơi với tên \`${oldName}\` trong DB.`);
        }

        await db.updateVerifiedName(rows[0].user_id, newName);
        return message.reply(`✅ Đã đổi tên: \`${oldName}\` → \`${newName}\` (ID: ${rows[0].user_id})`);
      } catch (err) {
        console.error('[DM Rename] Lỗi:', err);
        return message.reply('❌ Lỗi khi cập nhật: ' + err.message);
      }
    }
  }
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[Anti-Crash] Phát hiện lỗi Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err, origin) => {
  console.error('[Anti-Crash] Phát hiện lỗi Uncaught Exception:', err, origin);
});

process.on('uncaughtExceptionMonitor', (err, origin) => {
  console.error('[Anti-Crash] Phát hiện lỗi Uncaught Exception (Monitor):', err, origin);
});

client.on('error', (err) => {
  console.error('[Anti-Crash] Client Discord.js bị lỗi:', err);
});

client.on('shardError', (error, shardId) => {
  console.error(`[Anti-Crash] Shard ${shardId} bị lỗi:`, error);
});

client.login(TOKEN);