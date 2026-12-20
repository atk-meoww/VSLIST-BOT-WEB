const {
  MessageFlags,
  EmbedBuilder,
  StringSelectMenuBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const { MODES, waitlistRoles } = require('../config');
const { isUserVerified, getVerifiedUser } = require('../database');
const { getCooldownRemaining, formatDuration } = require('./verify');

async function handleQueueSelect(interaction) {
  await interaction.deferUpdate();
  const mode = interaction.values[0];
  if (!mode) {
    return interaction.followUp({
      content: 'Bạn chưa chọn mode.',
      flags: MessageFlags.Ephemeral
    });
  }

  const userData = await getVerifiedUser(interaction.user.id);
  if (!userData) {
    return interaction.followUp({
      content: 'Bạn chưa xác thực tài khoản.',
      flags: MessageFlags.Ephemeral
    });
  }

  const remaining = await getCooldownRemaining(interaction.user.id, mode);
  if (remaining > 0) {
    return interaction.followUp({
      content: `⏳ Bạn đang trong thời gian cooldown cho mode **${mode}**, còn **${formatDuration(remaining)}** nữa mới có thể test lại mode này.`,
      flags: MessageFlags.Ephemeral
    });
  }

  const roleId = waitlistRoles[mode];
  if (!roleId) {
    return interaction.followUp({
      content: 'Mode không hợp lệ.',
      flags: MessageFlags.Ephemeral
    });
  }

  const member = interaction.member;
  if (!member) {
    return interaction.followUp({
      content: 'Không thể lấy thông tin thành viên.',
      flags: MessageFlags.Ephemeral
    });
  }

  try {
    await member.roles.add(roleId);
    await interaction.editReply({ components: interaction.message.components });
    await interaction.followUp({
      content: `Bạn đã tham gia chờ thành công với mode **${mode}**!`,
      flags: MessageFlags.Ephemeral
    });
  } catch (err) {
    console.error('Lỗi gán role:', err);
    await interaction.followUp({
      content: 'Không thể gán role. Vui lòng kiểm tra quyền của bot.',
      flags: MessageFlags.Ephemeral
    });
  }
}

async function handleCooldownButton(interaction) {
  const userId = interaction.user.id;
  const cooldowns = [];

  for (const mode of MODES) {
    const remaining = await getCooldownRemaining(userId, mode);
    if (remaining > 0) {
      cooldowns.push(`• **${mode}**: còn ${formatDuration(remaining)}`);
    }
  }

  if (cooldowns.length === 0) {
    return interaction.reply({
      content: 'Bạn không có cooldown ở mode nào. Có thể vào hàng chờ ngay!',
      flags: MessageFlags.Ephemeral
    });
  }

  return interaction.reply({
    content: `⏳ Cooldown hiện tại của bạn (theo từng mode):\n${cooldowns.join('\n')}`,
    flags: MessageFlags.Ephemeral
  });
}

async function sendWaitlistPanel(interaction) {
  const embed = new EmbedBuilder()
    .setAuthor({ name: 'VSList - Premium', iconURL: interaction.client.user.displayAvatarURL() })
    .setTitle('Hãy tham gia vào Waitlist để được Test Tier')
    .setColor('#FF5500')
    .setDescription(
      'Khi bạn bấm chọn Mode, bạn sẽ được thêm vào một kênh Waitlist.\n' +
      'Tại đây, bạn sẽ được ping khi có Tester **Online** và mở **Test**.\n\n' +
      'Nếu là **HT3** trở lên, thì sẽ tự mở ticket **High Test**.\n\n' +
      '**Yêu cầu khi tham gia Queue:**\n' +
      '> Hãy bật thông báo Discord để không bị skip Ticket.\n' +
      '> Khi được ping, phải rep nhanh — sau 2, 3 phút không rep thì đóng Ticket.\n\n' +
      '**Lưu ý:**\n' +
      '> Không Hack/Cheat, không dùng Mod cấm. Phát hiện ăn ngay **Punishment**\n' +
      '> Test nghiêm túc, không Toxic, không chửi nhau.\n' +
      '> Có vấn đề trong lúc Test hay sau khi có Result? Tạo Ticket để được giải quyết.\n\n' +
      'Chọn Mode muốn Test ở nút phía dưới (Có thể chọn nhiều Mode).'
    );

  const emojis = {
    'Vanilla': { id: '1535122641646526544' },
    'UHC': { id: '1535122630884069448' },
    'Pot': { id: '1535122635086766211' },
    'NethOP': { id: '1535122638379290634' },
    'SMP': { id: '1535122632817512498' },
    'Sword': { id: '1535122628778401853' },
    'Axe': { id: '1535122640073789530' },
    'Mace': { id: '1535122636873535488' }
  };

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('queue_select_mode')
    .setPlaceholder('Chọn Mode bạn muốn Test!')
    .addOptions(MODES.map(mode => ({
      label: mode,
      value: mode,
      emoji: emojis[mode] || '⚔️'
    })));

  const cooldownBtn = new ButtonBuilder()
    .setCustomId('cooldown_btn')
    .setLabel('Xem Cooldown của tôi')
    .setEmoji('⏱️')
    .setStyle(ButtonStyle.Secondary);

  const selectRow = new ActionRowBuilder().addComponents(selectMenu);
  const btnRow = new ActionRowBuilder().addComponents(cooldownBtn);

  await interaction.reply({
    content: '📋 Panel Waitlist đã được gửi!',
    flags: MessageFlags.Ephemeral
  });

  await interaction.channel.send({
    embeds: [embed],
    components: [selectRow, btnRow]
  });
}

module.exports = {
  handleQueueSelect,
  handleCooldownButton,
  sendWaitlistPanel
};