const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { updateMCAccount, transferDiscordAccount, getVerifiedUser } = require('../database');

const transferDiscordData = new SlashCommandBuilder()
  .setName('chuyendis')
  .setDescription('Chuyển toàn bộ dữ liệu (Tier, Rank) từ Acc Discord cũ sang Acc Discord mới (Admin)')
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addUserOption(option => 
    option.setName('old_user')
      .setDescription('Tài khoản Discord cũ')
      .setRequired(true))
  .addUserOption(option => 
    option.setName('new_user')
      .setDescription('Tài khoản Discord mới')
      .setRequired(true));

const transferMCData = new SlashCommandBuilder()
  .setName('chuyenmc')
  .setDescription('Đổi tên Minecraft và Premium/Crack cho người chơi (Admin)')
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addUserOption(option => 
    option.setName('user')
      .setDescription('Tài khoản Discord của người chơi')
      .setRequired(true))
  .addStringOption(option =>
    option.setName('new_name')
      .setDescription('Tên Minecraft mới')
      .setRequired(true))
  .addBooleanOption(option =>
    option.setName('is_premium')
      .setDescription('Tài khoản Premium (True = Pre, False = Crack)')
      .setRequired(true));

async function executeTransferDiscord(interaction) {
  if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({ content: 'Bạn không có quyền sử dụng lệnh này.', flags: MessageFlags.Ephemeral });
  }

  const oldUser = interaction.options.getUser('old_user');
  const newUser = interaction.options.getUser('new_user');

  if (oldUser.id === newUser.id) {
    return interaction.reply({ content: '❌ Tài khoản cũ và mới không được trùng nhau!', flags: MessageFlags.Ephemeral });
  }

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  try {
    const oldUserData = await getVerifiedUser(oldUser.id);
    if (!oldUserData) {
      return interaction.editReply(`❌ Không tìm thấy dữ liệu của người chơi <@${oldUser.id}> trong database!`);
    }

    const newUserData = await getVerifiedUser(newUser.id);
    if (newUserData) {
      return interaction.editReply(`❌ Tài khoản Discord mới <@${newUser.id}> đã có dữ liệu! Vui lòng dùng lệnh \`/unverify\` cho tài khoản mới trước khi chuyển.`);
    }

    await transferDiscordAccount(oldUser.id, newUser.id);
    return interaction.editReply(`✅ Đã chuyển toàn bộ dữ liệu thành công từ <@${oldUser.id}> sang <@${newUser.id}>!`);
  } catch (err) {
    console.error('Lỗi khi chuyển tài khoản discord:', err);
    return interaction.editReply('❌ Đã xảy ra lỗi khi xử lý chuyển tài khoản Discord.');
  }
}

async function executeTransferMC(interaction) {
  if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({ content: 'Bạn không có quyền sử dụng lệnh này.', flags: MessageFlags.Ephemeral });
  }

  const targetUser = interaction.options.getUser('user');
  const newName = interaction.options.getString('new_name');
  const isPremium = interaction.options.getBoolean('is_premium');

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  try {
    const userData = await getVerifiedUser(targetUser.id);
    if (!userData) {
      return interaction.editReply(`❌ Không tìm thấy dữ liệu của người chơi <@${targetUser.id}> trong database!`);
    }

    await updateMCAccount(targetUser.id, newName, isPremium);
    return interaction.editReply(`✅ Đã cập nhật thành công tài khoản MC cho <@${targetUser.id}>!\n- Tên mới: **${newName}**\n- Loại tài khoản: **${isPremium ? 'Premium' : 'Crack'}**`);
  } catch (err) {
    console.error('Lỗi khi đổi thông tin MC:', err);
    return interaction.editReply('❌ Đã xảy ra lỗi khi cập nhật tài khoản MC trong database.');
  }
}

module.exports = {
  transferDiscordData,
  transferMCData,
  executeTransferDiscord,
  executeTransferMC
};
