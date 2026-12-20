const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  MessageFlags,
  EmbedBuilder,
} = require('discord.js');
const { addVerifiedUser, isUserVerified, getVerifiedUser, getModeTest } = require('../database');
const { VERIFY_ROLE_ID, COOLDOWN_HOURS } = require('../config');

const COOLDOWN_MS = COOLDOWN_HOURS * 60 * 60 * 1000;

async function getCooldownRemaining(userId, mode) {
  const modeTest = await getModeTest(userId, mode);
  if (!modeTest || !modeTest.last_tested_at) return 0;
  const elapsed = Date.now() - modeTest.last_tested_at;
  return COOLDOWN_MS - elapsed;
}

function formatDuration(ms) {
  const hours = Math.floor(ms / (60 * 60 * 1000));
  const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  if (days > 0) return `${days} ngày ${remHours} giờ ${minutes} phút`;
  return `${hours} giờ ${minutes} phút`;
}



function createVerifyPanel(interaction) {
  const embed = new EmbedBuilder()
    .setAuthor({ name: 'VSList - Premium', iconURL: interaction.client.user.displayAvatarURL() })
    .setTitle('📝 Xác thực Tài khoản Test (Verify)')
    .setColor('#FF5500')
    .setDescription(
      'Chào mừng bạn đến với hệ thống Test của **VSList**!\n\n' +
      '**Hướng dẫn Xác thực:**\n' +
      '> Bấm nút **Xác Thực Tài Khoản** bên dưới.\n' +
      '> Điền chính xác **Tên In-game** và **Loại Tài khoản**.\n' +
      '> Đợi hệ thống cấp Role và liên kết tài khoản cho bạn.\n\n' +
      '**Lưu ý Quan trọng:**\n' +
      '> Tên tài khoản (username) phải chính xác **100%**.\n' +
      '> Cung cấp sai thông tin sẽ khiến bài test bị từ chối lập tức.\n' +
      '> Mỗi tài khoản chỉ được xác thực 1 lần.\n\n' +
      '**🔥 Các Mode hiện có trong hệ thống:**\n' +
      '<:vanilla:1535122641646526544> Vanilla   |   <:uhc:1535122630884069448> UHC   |   <:pot:1535122635086766211> Pot   |   <:nethop:1535122638379290634> NethOP\n' +
      '<:smp:1535122632817512498> SMP   |   <:sword:1535122628778401853> Sword   |   <:axe:1535122640073789530> Axe   |   <:mace:1535122636873535488> Mace'
    );

  const verifyBtn = new ButtonBuilder()
    .setCustomId('verify_btn')
    .setLabel('Xác Thực Tài Khoản')
    .setEmoji('🔗')
    .setStyle(ButtonStyle.Success);

  const buttonRow = new ActionRowBuilder().addComponents(verifyBtn);

  return { embeds: [embed], components: [buttonRow] };
}

async function sendVerifyPanel(interaction) {
  const panelData = createVerifyPanel(interaction);
  await interaction.reply({
    content: '📋 Panel xác thực đã được gửi!',
    flags: MessageFlags.Ephemeral
  });
  await interaction.channel.send(panelData);
}

function createVerifyModal() {
  const modal = new ModalBuilder()
    .setCustomId('verify_modal')
    .setTitle('Xác thực tài khoản game');

  const nameInput = new TextInputBuilder()
    .setCustomId('game_name_input')
    .setLabel('Tên tài khoản game')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Nhập tên tài khoản của bạn')
    .setRequired(true);
  const nameRow = new ActionRowBuilder().addComponents(nameInput);
  modal.addComponents(nameRow);

  const premiumInput = new TextInputBuilder()
    .setCustomId('premium_input')
    .setLabel('Loại tài khoản (Premium / Crack)')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ghi rõ: Premium hoặc Crack')
    .setRequired(true);
  const premiumRow = new ActionRowBuilder().addComponents(premiumInput);
  
  modal.addComponents(premiumRow);

  return modal;
}

function createResultContainer(gameName, isPremium, nicknameChanged) {
  const nicknameMsg = nicknameChanged
    ? '🎉 Bạn đã được đổi tên thành tên game và cấp role Verify.'
    : 'Không thể đổi nickname do thiếu quyền. Bạn vẫn được cấp role Verify.';

  const embed = new EmbedBuilder()
    .setTitle('Đăng ký thành công!')
    .setColor('#57F287')
    .setDescription(`Bạn đã được kết nối với tài khoản **${gameName}** (${isPremium ? 'Premium' : 'Crack'})`)
    .setFooter({ text: nicknameMsg });

  return { embeds: [embed] };
}

async function handleVerifyModal(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const userId = interaction.user.id;
  const member = interaction.member;

  if (member.roles.cache.has(VERIFY_ROLE_ID)) {
    return interaction.editReply({
      content: 'Bạn đã xác thực trước đó. Không thể xác thực lại.'
    });
  }

  let gameName, premiumValue;
  try {
    gameName = interaction.fields.getTextInputValue('game_name_input');
    premiumValue = interaction.fields.getTextInputValue('premium_input').toLowerCase();
  } catch (err) {
    return interaction.editReply({
      content: 'Có lỗi khi đọc dữ liệu, vui lòng thử lại.'
    });
  }

  if (!gameName || !premiumValue) {
    return interaction.editReply({
      content: 'Vui lòng điền đầy đủ thông tin.'
    });
  }

  const isPremium = premiumValue.includes('premium') || premiumValue === 'pre';

  try {
    await addVerifiedUser(userId, gameName, isPremium);
  } catch (err) {
    console.error('Lỗi lưu verify:', err);
    return interaction.editReply({
      content: 'Đã xảy ra lỗi khi lưu vào database, vui lòng thử lại sau.'
    });
  }

  let roleAdded = false;
  try {
    await member.roles.add(VERIFY_ROLE_ID);
    roleAdded = true;
  } catch (err) {
    console.error('Không thể cấp role verify:', err);
    return interaction.editReply({
      content: 'Không thể cấp role verify. Vui lòng kiểm tra quyền của bot.'
    });
  }

  let nicknameChanged = false;
  try {
    const botMember = interaction.guild.members.me;
    const botRole = botMember.roles.highest;
    if (member.manageable) {
      const newNickname = `${gameName}`;
      if (member.nickname !== newNickname) {
        await member.setNickname(newNickname);
        nicknameChanged = true;
      }
    }
  } catch (err) {
    console.warn(`Không thể đổi nickname cho ${userId}`, err);
  }

  const resultData = createResultContainer(gameName, isPremium, nicknameChanged);
  await interaction.editReply(resultData);
}

module.exports = {
  createVerifyPanel,
  sendVerifyPanel,
  createVerifyModal,
  handleVerifyModal,
  getCooldownRemaining,
  formatDuration
};