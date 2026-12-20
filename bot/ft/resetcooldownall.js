const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { resetAllCooldowns } = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('resetcooldownall')
    .setDescription('Xóa cooldown test cho TOÀN BỘ server ở tất cả các mode (Chỉ Admin)')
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
      const count = await resetAllCooldowns();
      return interaction.editReply(`✅ Đã xóa thành công toàn bộ cooldown test cho tất cả người chơi! (Cập nhật ${count || 0} bản ghi)`);
    } catch (err) {
      console.error('Lỗi khi xóa tất cả cooldown:', err);
      return interaction.editReply('❌ Đã xảy ra lỗi khi reset toàn bộ cooldown trong database.');
    }
  }
};
