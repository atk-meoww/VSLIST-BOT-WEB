const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { clearTestLogs } = require('../database');
const { updateAutoLeaderboard } = require('./leaderboard');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('resetleaderboard')
    .setDescription('Xóa toàn bộ lịch sử test và reset bảng xếp hạng Tester (Chỉ Admin)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: 'Bạn không có quyền sử dụng lệnh này.',
        flags: MessageFlags.Ephemeral
      });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    try {
      const count = await clearTestLogs();
      await updateAutoLeaderboard(interaction.client);
      
      return interaction.editReply(`✅ Đã reset thành công bảng xếp hạng Tester! (Xóa ${count || 0} ca test)`);
    } catch (err) {
      console.error('Lỗi khi reset leaderboard:', err);
      return interaction.editReply('❌ Đã xảy ra lỗi khi reset bảng xếp hạng trong database.');
    }
  }
};
