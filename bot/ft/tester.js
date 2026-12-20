const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
  ThreadAutoArchiveDuration,
  EmbedBuilder,
} = require('discord.js');
const { getVerifiedUser, updateModeTier, getModeTest } = require('../database');
const { getCooldownRemaining, formatDuration } = require('./verify');
const { MODES, TIERS, testerRoles, tierRoles, waitlistRoles, queueChannels, RESULTS_CHANNEL_ID } = require('../config');

const fs = require('fs');
const path = require('path');

let queues = {};
let activeTests = {};
let queueMessages = {};
let queueFrontNotified = {};

const STATE_FILE = path.join(__dirname, '../data/queue_state.json');

function loadState() {
  if (fs.existsSync(STATE_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      queues = data.queues || {};
      activeTests = data.activeTests || {};
      queueMessages = data.queueMessages || {};
      console.log('✅ Đã nạp Queue State từ file JSON thành công!');
    } catch (err) {
      console.error('❌ Lỗi khi nạp Queue State:', err);
    }
  }
}

function saveState() {
  try {
    const dir = path.dirname(STATE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(STATE_FILE, JSON.stringify({ queues, activeTests, queueMessages }, null, 2));
  } catch (err) {
    console.error('❌ Lỗi lưu Queue State:', err);
  }
}

loadState();

const RESULT_REACTIONS = ['👑', '🎉', '😭', '😢', '😂', '💀'];

async function notifyIfFrontChanged(mode) {
  const queue = queues[mode];
  if (!queue) return;

  const front = queue.length ? queue[0] : null;

  if (!front) {
    queueFrontNotified[mode] = null;
    return;
  }

  if (queueFrontNotified[mode] === front) return;
  queueFrontNotified[mode] = front;

  try {
    const user = await global.client.users.fetch(front);
    await user.send(
      `🔔 Bạn đang ở vị trí **#1** trong hàng chờ mode **${mode}**!\n` +
      `Sắp đến lượt bạn được test — vui lòng chuẩn bị sẵn sàng và để ý tin nhắn/ping từ tester nhé.`
    );
  } catch (err) {
    console.warn(`Không thể gửi DM nhắc "sắp đến lượt" tới ${front}:`, err.message);
  }
}

function canManageQueue(interaction, mode) {
  if (interaction.memberPermissions && interaction.memberPermissions.has('Administrator')) return true;
  
  const roleId = testerRoles[mode];
  if (!roleId) return false;

  const member = interaction.member;
  if (!member) return false;

  if (Array.isArray(member.roles)) {
    return member.roles.includes(roleId);
  }
  return member.roles.cache && member.roles.cache.has(roleId);
}

const MAX_QUEUE_SIZE = 20;
const MAX_ACTIVE_TICKETS = 2;

function createWaitlistPanels(mode, queue, testerIds = [], activeTicketCount = 0) {
  const listItems = queue.length
    ? queue.map((id, index) => `${index + 1}. <@${id}>`).join('\n')
    : '*(trống)*';

  const testersDisplay = testerIds.length > 0
    ? testerIds.map(id => `<@${id}>`).join(', ')
    : '*(chưa có)*';

  const embed = new EmbedBuilder()
    .setTitle(`🟢 Queue ${mode} — Đang mở!`)
    .setColor('#57F287')
    .setDescription(
      `**Danh sách chờ:**\n${listItems}\n\n` +
      `**Testers:** ${testersDisplay}\n` +
      `Tối đa ${MAX_QUEUE_SIZE} người | Active tickets: ${activeTicketCount}/${MAX_ACTIVE_TICKETS}`
    );

  const joinBtn = new ButtonBuilder()
    .setCustomId(`queue_join_${mode}`)
    .setLabel('Join')
    .setStyle(ButtonStyle.Success);
  const leaveBtn = new ButtonBuilder()
    .setCustomId(`queue_leave_${mode}`)
    .setLabel('Leave')
    .setStyle(ButtonStyle.Danger);
  const pullBtn = new ButtonBuilder()
    .setCustomId(`queue_next_${mode}`)
    .setLabel('Pull')
    .setEmoji('🎫')
    .setStyle(ButtonStyle.Primary);
  const endBtn = new ButtonBuilder()
    .setCustomId(`queue_end_${mode}`)
    .setLabel('Kết thúc')
    .setEmoji('🔚')
    .setStyle(ButtonStyle.Secondary);

  const actionRow = new ActionRowBuilder().addComponents(joinBtn, leaveBtn, pullBtn, endBtn);

  return { embeds: [embed], components: [actionRow] };
}

async function openQueue(interaction, mode) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  if (!canManageQueue(interaction, mode)) {
    return interaction.editReply({
      content: `Bạn không có quyền mở waitlist cho mode ${mode}. Cần role tester tương ứng hoặc quyền Admin.`,
    });
  }

  if (!Object.keys(waitlistRoles).includes(mode)) {
    return interaction.editReply({
      content: `Mode không hợp lệ. Các mode hợp lệ: ${Object.keys(waitlistRoles).join(', ')}`,
    });
  }

  if (queues[mode]) {
    return interaction.editReply({
      content: `Waitlist cho mode **${mode}** đã được mở trước đó.`,
    });
  }

  queues[mode] = [];

  const waitlistData = createWaitlistPanels(mode, queues[mode], [interaction.user.id], 0);

  const waitlistRoleId = waitlistRoles[mode];
  const tagText = waitlistRoleId ? `<@&${waitlistRoleId}>` : '@here';
  const announceText = `${tagText} Queue **${mode}** đã mở! Nhấn **Join** để vào hàng.`;

  let targetChannel = interaction.channel;
  let targetChannelId = queueChannels[mode];

  if (targetChannelId) {
    try {
      targetChannel = await interaction.guild.channels.fetch(targetChannelId);
    } catch (err) {
      console.warn(`Không tìm thấy kênh queue cho mode ${mode}`);
    }
  }

  try {
    const fetched = await targetChannel.messages.fetch({ limit: 100 });
    if (fetched.size > 0) await targetChannel.bulkDelete(fetched, true);
  } catch (err) {
    console.error(`Không thể xoá tin nhắn cũ trong kênh queue ${mode}:`, err.message);
  }

  let controlMsg;
  try {
    controlMsg = await targetChannel.send({
      content: announceText,
      embeds: waitlistData.embeds,
      components: waitlistData.components
    });
  } catch (err) {
    console.error(`Không thể gửi panel queue cho mode ${mode}:`, err.message);
    delete queues[mode];
    return interaction.editReply({
      content: `❌ Không thể gửi panel queue vào kênh <#${targetChannel.id}> (kiểm tra quyền bot). Đã huỷ mở queue.`,
    });
  }

  queueMessages[mode] = {
    controlMsgId: controlMsg.id,
    channelId: targetChannel.id,
    testerIds: [interaction.user.id],
  };

  saveState();

  await interaction.editReply({
    content: `📢 Đã mở queue cho mode **${mode}** tại kênh <#${targetChannel.id}>!`,
  });
}

async function updateList(mode) {
  const msgInfo = queueMessages[mode];
  if (!msgInfo) return;

  const channel = await global.client.channels.fetch(msgInfo.channelId).catch(() => null);
  if (!channel) return;

  const controlMsg = await channel.messages.fetch(msgInfo.controlMsgId).catch(() => null);
  if (!controlMsg) {
    console.warn(`⚠️ Panel queue của mode "${mode}" không còn tồn tại, xoá tham chiếu message cũ.`);
    delete queueMessages[mode];
    saveState();
    return;
  }

  const queue = queues[mode] || [];
  const activeTicketCount = activeTests[mode] ? 1 : 0;
  const waitlistData = createWaitlistPanels(mode, queue, msgInfo.testerIds || [], activeTicketCount);

  try {
    await controlMsg.edit({
      embeds: waitlistData.embeds,
      components: waitlistData.components
    });
  } catch (err) {
    if (err.code === 10008) {
      console.warn(`⚠️ Panel queue của mode "${mode}" đã bị xoá trước khi kịp cập nhật (race condition).`);
      delete queueMessages[mode];
      saveState();
    } else {
      console.error(`❌ Lỗi khi cập nhật panel queue cho mode "${mode}":`, err.message);
    }
  }
}

async function deleteQueueMessages(mode) {
  const msgInfo = queueMessages[mode];
  if (!msgInfo) return;

  const channel = await global.client.channels.fetch(msgInfo.channelId);
  if (!channel) return;

  const controlMsg = await channel.messages.fetch(msgInfo.controlMsgId).catch(() => null);
  if (controlMsg) await controlMsg.delete().catch(() => { });

  delete queueMessages[mode];
}

/**
 * Đóng sạch toàn bộ queue còn "kẹt" lại từ phiên chạy trước (nếu có),
 * xoá state cũ trong RAM + file JSON, và gửi thông báo "đóng queue" vào
 * đúng kênh queue của từng mode. Gọi hàm này mỗi khi bot khởi động (clientReady)
 * để tránh lỗi "Waitlist cho mode ... đã được mở trước đó." do state cũ còn sót lại.
 */
async function closeAllQueuesOnStartup() {
  const openModes = Object.keys(queues);

  if (openModes.length === 0) {
    console.log('✅ Không có queue nào bị kẹt từ phiên trước, không cần dọn.');
    return;
  }

  console.log(`🧹 Phát hiện ${openModes.length} queue còn mở từ phiên trước (${openModes.join(', ')}), đang tự động đóng...`);

  for (const mode of openModes) {
    const msgInfo = queueMessages[mode];

    if (msgInfo) {
      try {
        const channel = await global.client.channels.fetch(msgInfo.channelId).catch(() => null);
        if (channel) {
          const controlMsg = await channel.messages.fetch(msgInfo.controlMsgId).catch(() => null);
          if (controlMsg) await controlMsg.delete().catch(() => {});

          try {
            const fetched = await channel.messages.fetch({ limit: 100 });
            if (fetched.size > 0) await channel.bulkDelete(fetched, true).catch(() => {});
          } catch (err) {
            console.warn(`⚠️ Không thể dọn tin nhắn cũ trong kênh queue ${mode} khi khởi động:`, err.message);
          }

          const closedData = createQueueClosedContainer(mode);
          await channel.send(closedData).catch(() => {});
        }
      } catch (err) {
        console.warn(`⚠️ Không thể dọn queue "${mode}" từ kênh đã lưu (có thể kênh đã bị xoá):`, err.message);
      }
    } else {
      const fallbackChannelId = queueChannels[mode];
      if (fallbackChannelId) {
        try {
          const channel = await global.client.channels.fetch(fallbackChannelId).catch(() => null);
          if (channel) {
            const closedData = createQueueClosedContainer(mode);
            await channel.send(closedData).catch(() => {});
          }
        } catch (err) {
          console.warn(`⚠️ Không thể gửi thông báo đóng queue "${mode}" vào kênh mặc định:`, err.message);
        }
      }
    }

    if (activeTests[mode]) {
      try {
        const thread = await global.client.channels.fetch(activeTests[mode].threadId).catch(() => null);
        if (thread) await thread.delete().catch(() => {});
      } catch (err) {
        console.warn(`⚠️ Không thể xoá thread test cũ của mode "${mode}":`, err.message);
      }
    }
  }

  queues = {};
  activeTests = {};
  queueMessages = {};
  queueFrontNotified = {};

  saveState();
  console.log('✅ Đã dọn sạch toàn bộ queue cũ. Bot sẵn sàng nhận /queue-open mới.');
}

async function handleQueueButton(interaction) {
  await interaction.deferUpdate();

  const customId = interaction.customId;
  const parts = customId.split('_');
  const action = parts[1];
  const mode = parts.slice(2).join('_');

  if (!mode || !queues[mode]) {
    return interaction.followUp({
      content: 'Hàng đợi này không tồn tại hoặc đã kết thúc.',
      ephemeral: true
    });
  }

  const userId = interaction.user.id;
  const member = interaction.member;

  if (action === 'join') {
    const verified = await getVerifiedUser(userId);
    if (!verified) {
      return interaction.followUp({
        content: 'Bạn chưa xác thực tài khoản. Vui lòng xác thực trước.',
        ephemeral: true
      });
    }
    const remaining = await getCooldownRemaining(userId, mode);
    if (remaining > 0) {
      return interaction.followUp({
        content: `⏳ Bạn đang trong thời gian cooldown cho mode **${mode}**, còn **${formatDuration(remaining)}** nữa mới có thể test lại mode này.`,
        ephemeral: true
      });
    }
    if (queues[mode].includes(userId)) {
      return interaction.followUp({
        content: 'Bạn đã có trong danh sách.',
        ephemeral: true
      });
    }
    queues[mode].push(userId);
    await updateList(mode);
    await notifyIfFrontChanged(mode);
    saveState();
    return interaction.followUp({
      content: 'Bạn đã tham gia waitlist.',
      ephemeral: true
    });
  }

  if (action === 'leave') {
    const index = queues[mode].indexOf(userId);
    if (index === -1) {
      return interaction.followUp({
        content: 'Bạn không có trong danh sách.',
        ephemeral: true
      });
    }
    queues[mode].splice(index, 1);
    await updateList(mode);
    await notifyIfFrontChanged(mode);
    saveState();
    return interaction.followUp({
      content: 'Bạn đã rời khỏi waitlist.',
      ephemeral: true
    });
  }

  if (action === 'next' || action === 'end') {
    if (!canManageQueue(interaction, mode)) {
      return interaction.followUp({
        content: `Bạn không có quyền thực hiện hành động này với mode ${mode}. Cần role tester tương ứng hoặc Admin.`,
        ephemeral: true
      });
    }
  }

  if (action === 'next') {
    if (queues[mode].length === 0) {
      return interaction.followUp({
        content: 'Không có ai trong hàng đợi.',
        ephemeral: true
      });
    }
    const targetUserId = queues[mode].shift();
    await updateList(mode);
    await notifyIfFrontChanged(mode);

    const userData = await getVerifiedUser(targetUserId);
    if (!userData) {
      return interaction.followUp({
        content: 'Không tìm thấy thông tin người chơi này.',
        ephemeral: true
      });
    }

    const previousModeTest = await getModeTest(targetUserId, mode);

    try {
      const thread = await interaction.channel.threads.create({
        name: `Test ${userData.game_name} (${mode})`,
        autoArchiveDuration: ThreadAutoArchiveDuration.OneHour,
        type: 12,
        invitable: false,
      });
      
      const msgInfo = queueMessages[mode];
      if (msgInfo && msgInfo.testerIds) {
        for (const tId of msgInfo.testerIds) {
          await thread.members.add(tId).catch(() => {});
        }
      } else {
        await thread.members.add(interaction.user.id).catch(() => {});
      }
      
      await thread.members.add(targetUserId).catch(() => {});

      activeTests[mode] = {
        threadId: thread.id,
        testerId: interaction.user.id,
        targetUserId: targetUserId,
        game_name: userData.game_name,
        isPremium: userData.is_premium,
        region: userData.region,
        previousTier: (previousModeTest && previousModeTest.tier) || 'Unranked',
      };

      const infoData = createTestInfoContainer(userData, mode);
      await thread.send({
        content: `<@${targetUserId}> <@${interaction.user.id}>`,
        embeds: infoData.embeds
      });

      saveState();

      return interaction.followUp({
        content: `🎫 Đã kéo vé, tạo thread <#${thread.id}> và mời <@${targetUserId}> vào test.`,
        ephemeral: true
      });
    } catch (err) {
      console.error('Lỗi khi tạo Thread cho người chơi:', err);
      queues[mode].unshift(targetUserId);
      await updateList(mode);
      await notifyIfFrontChanged(mode);
      saveState();
      
      return interaction.followUp({
        content: `❌ Lỗi khi kéo vé (Có thể do Bot thiếu quyền tạo Private Thread hoặc lỗi Discord API). Vé của người chơi đã được hoàn trả lại đầu hàng đợi. Vui lòng thử lại!`,
        ephemeral: true
      });
    }
  }

  if (action === 'end') {
    delete queues[mode];
    delete queueFrontNotified[mode];
    await deleteQueueMessages(mode);
    if (activeTests[mode]) {
      const thread = interaction.guild.channels.cache.get(activeTests[mode].threadId);
      if (thread) await thread.delete();
      delete activeTests[mode];
    }
    saveState();
    await interaction.followUp({
      content: `🔚 Đã kết thúc waitlist mode ${mode}.`,
      ephemeral: true
    });

    try {
      const fetched = await interaction.channel.messages.fetch({ limit: 100 });
      await interaction.channel.bulkDelete(fetched, true);
    } catch (err) {
      console.error(`Không thể xoá tin nhắn cũ trong kênh queue ${mode}:`, err.message);
    }

    const closedData = createQueueClosedContainer(mode);
    await interaction.channel.send(closedData);
    return;
  }
}

function createQueueClosedContainer(mode) {
  const timestamp = Math.floor(Date.now() / 1000);

  const embed = new EmbedBuilder()
    .setColor('#ED4245')
    .setAuthor({ 
      name: 'VSList - Modern [1.21+]', 
      iconURL: global.client ? global.client.user.displayAvatarURL() : null 
    })
    .setTitle('Hàng chờ đang bị đóng 🔴')
    .setDescription(
      `Hiện không có Tester nào đang test cho chế độ **${mode}**.\n\n` +
      `> Bạn sẽ được ping khi có Tester **mở Test**\n` +
      `> Vui lòng quay lại sau!.`
    )
    .addFields({
      name: 'Lần cuối cùng mở Test',
      value: `<t:${timestamp}:F> ( <t:${timestamp}:R> )`,
      inline: false
    })
    .setFooter({ text: 'VSList - Modern [1.21+]' });

  return { embeds: [embed] };
}

function createTestInfoContainer(userData, mode) {
  const embed = new EmbedBuilder()
    .setTitle('🧪 Thông tin người chơi cần test')
    .setColor('#F1C40F')
    .setDescription(`- **Tên:** ${userData.game_name}\n- **Loại:** ${userData.is_premium ? 'Premium' : 'Crack'}`)
    .setFooter({ text: `Mode: ${mode}` });

  return { embeds: [embed] };
}

async function handleResults(interaction, targetUser, tier, mode) {
  await interaction.deferReply();
  const channel = interaction.channel;

  if (!canManageQueue(interaction, mode)) {
    return interaction.editReply({
      content: `Bạn không có quyền gửi kết quả cho mode ${mode}. Cần role tester tương ứng hoặc Admin.`,
    });
  }

  const tierRolesMap = tierRoles[tier];
  if (!tierRolesMap) {
    return interaction.editReply({
      content: `Tier không hợp lệ. Các tier: ${Object.keys(tierRoles).join(', ')}`,
    });
  }

  const roleId = tierRolesMap[mode];
  if (!roleId) {
    return interaction.editReply({
      content: `Không tìm thấy role cho mode ${mode} trong tier ${tier}.`,
    });
  }

  const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
  if (!targetMember) {
    return interaction.editReply({
      content: 'Không tìm thấy thành viên trong Server.',
    });
  }

  try {
    await targetMember.roles.add(roleId);
  } catch (err) {
    console.error('Không thể cấp role:', err);
    return interaction.editReply({
      content: 'Không thể cấp role. Kiểm tra quyền bot.',
    });
  }

  const waitlistRoleId = waitlistRoles[mode];
  if (waitlistRoleId && targetMember.roles.cache.has(waitlistRoleId)) {
    try {
      await targetMember.roles.remove(waitlistRoleId);
    } catch (err) {
      console.error('Không thể gỡ role waitlist:', err);
    }
  }

  const { getModeTest, getVerifiedUser, updateModeTier, logTest } = require('../database');
  let game_name = targetUser.username;
  let previousTier = 'Unranked';
  
  try {
    const oldTest = await getModeTest(targetUser.id, mode);
    if (oldTest && oldTest.tier) {
      previousTier = oldTest.tier;
      if (oldTest.tier !== tier) {
        const oldTierRolesMap = tierRoles[oldTest.tier];
        if (oldTierRolesMap) {
          const oldRoleId = oldTierRolesMap[mode];
          if (oldRoleId && targetMember.roles.cache.has(oldRoleId)) {
            await targetMember.roles.remove(oldRoleId);
          }
        }
      }
    }
    const player = await getVerifiedUser(targetUser.id);
    if (player && player.game_name) {
      game_name = player.game_name;
    }
  } catch (err) {
    console.error('Lỗi lấy dữ liệu / gỡ role tier cũ:', err);
  }

  try {
    await updateModeTier(targetUser.id, mode, tier);
    await logTest(interaction.user.id, targetUser.id, mode, tier);
  } catch (err) {
    console.error('Không thể lưu tier hoặc log vào database:', err);
  }

  const activeTestInfo = {
    userId: targetUser.id,
    game_name: game_name,
    testerId: interaction.user.id,
    previousTier: previousTier
  };

  let resultsChannel;
  try {
    resultsChannel = await interaction.guild.channels.fetch(RESULTS_CHANNEL_ID);
    if (!resultsChannel) {
      return interaction.editReply({
        content: 'Không tìm thấy kênh results. Vui lòng kiểm tra ID kênh.',
      });
    }
  } catch (err) {
    console.error('Lỗi fetch kênh results:', err);
    return interaction.editReply({
      content: 'Không thể tìm kênh results. Kiểm tra bot có quyền xem kênh này.',
    });
  }

  try {
    const { buildResultImage } = require('./imageBuilder');
    const { AttachmentBuilder } = require('discord.js');
    const testerName = interaction.user.username;
    const testerAvatarDiscordUrl = interaction.user.displayAvatarURL({ extension: 'png', size: 64 });
    const imageBuffer = await buildResultImage(game_name, testerName, previousTier, tier, mode, testerAvatarDiscordUrl, targetUser.id);
    const attachment = new AttachmentBuilder(imageBuffer, { name: 'result.png' });

    const resultMsg = await resultsChannel.send({
      content: `<@${targetUser.id}>`,
      files: [attachment]
    });

    for (const emoji of RESULT_REACTIONS) {
      try {
        await resultMsg.react(emoji);
      } catch (err) {
        console.warn(`Không thể thả reaction ${emoji}:`, err.message);
      }
    }
  } catch (err) {
    console.error('Lỗi tạo ảnh result:', err);
    return interaction.editReply({ content: 'Đã xảy ra lỗi khi tạo ảnh kết quả.' });
  }

  if (activeTests[mode] && activeTests[mode].targetUserId === targetUser.id) {
    delete activeTests[mode];
  }

  if (channel.isThread()) {
    await channel.delete().catch(() => {});
  } else {
    try {
      await interaction.editReply({ content: 'Đã gửi kết quả thành công và gán role cho user!' });
    } catch (e) {
    }
  }
  
  saveState();
}

function tierToVietnamese(tier) {
  if (!tier || tier === 'Unranked') return 'Chưa Xếp Hạng';
  const level = tier.slice(2);
  const prefix = tier.startsWith('HT') ? 'High Tier' : 'Low Tier';
  return `${prefix} ${level}`;
}

function createResultEmbed(activeTest, tier, mode) {
  const rankEarnedText = tierToVietnamese(tier);
  const previousRankText = tierToVietnamese(activeTest.previousTier);

  const playerName = activeTest.game_name;
  const avatarUrl = `https://render.crafty.gg/3d/bust/${encodeURIComponent(playerName)}`;

  const embed = new EmbedBuilder()
    .setColor(0x9B59B6)
    .setTitle(`[${mode}] Kết quả của ${playerName}! 🏆`)
    .setThumbnail(avatarUrl)
    .addFields(
      { name: 'Chế độ (Mode):', value: `**${mode}**` },
      { name: 'Tester:', value: `<@${activeTest.testerId}>` },
      { name: 'Tên In-game:', value: playerName },
      { name: 'Hạng trước đó:', value: previousRankText },
      { name: 'Hạng nhận được:', value: rankEarnedText }
    )
    .setFooter({ text: 'VSList System' })
    .setTimestamp();

  return embed;
}

async function handleSkipTest(interaction) {
  const channel = interaction.channel;
  if (!channel.isThread()) {
    return interaction.reply({ content: 'Lệnh này chỉ dùng trong thread test!', ephemeral: true });
  }

  for (const [m, test] of Object.entries(activeTests)) {
    if (test && test.threadId === channel.id) {
      delete activeTests[m];
      break;
    }
  }

  await interaction.reply({ content: '⏭️ Đang bỏ qua người này và đóng thread...' });
  saveState();
  setTimeout(() => channel.delete().catch(() => {}), 1500);
}

async function handleJoinTest(interaction) {
  const mode = interaction.options.getString('mode');
  const msgInfo = queueMessages[mode];
  if (!msgInfo) {
    return interaction.reply({ content: `Queue cho mode **${mode}** chưa mở.`, flags: MessageFlags.Ephemeral });
  }
  
  if (!msgInfo.testerIds) msgInfo.testerIds = [];
  
  if (msgInfo.testerIds.includes(interaction.user.id)) {
    return interaction.reply({ content: `Bạn đã tham gia test mode **${mode}** rồi.`, flags: MessageFlags.Ephemeral });
  }

  msgInfo.testerIds.push(interaction.user.id);
  await updateList(mode);
  saveState();
  return interaction.reply({ content: `Bạn đã tham gia nhóm test cho mode **${mode}**.`, flags: MessageFlags.Ephemeral });
}

async function handleOutTest(interaction) {
  const mode = interaction.options.getString('mode');
  const msgInfo = queueMessages[mode];
  if (!msgInfo) {
    return interaction.reply({ content: `Queue cho mode **${mode}** chưa mở.`, flags: MessageFlags.Ephemeral });
  }

  if (!msgInfo.testerIds) msgInfo.testerIds = [];

  const index = msgInfo.testerIds.indexOf(interaction.user.id);
  if (index === -1) {
    return interaction.reply({ content: `Bạn chưa tham gia test mode **${mode}**.`, flags: MessageFlags.Ephemeral });
  }

  msgInfo.testerIds.splice(index, 1);
  await updateList(mode);
  saveState();
  return interaction.reply({ content: `Bạn đã rời khỏi nhóm test cho mode **${mode}**.`, flags: MessageFlags.Ephemeral });
}

module.exports = {
  createWaitlistPanels,
  openQueue,
  handleQueueButton,
  handleResults,
  handleSkipTest,
  handleJoinTest,
  handleOutTest,
  closeAllQueuesOnStartup,
  createQueueClosedContainer
};