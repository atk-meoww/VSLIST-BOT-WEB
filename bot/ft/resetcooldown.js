const { MessageFlags } = require('discord.js');
const { resetModeCooldown } = require('../database');

async function handleResetCooldown(interaction) {
  if (!interaction.member.permissions.has('Administrator')) {
    return interaction.reply({
      content: 'Bạn không có quyền sử dụng lệnh này (Yêu cầu quyền Administrator).',
      flags: MessageFlags.Ephemeral
    });
  }

  const targetUser = interaction.options.getUser('user');
  const mode = interaction.options.getString('mode');

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  try {
    await resetModeCooldown(targetUser.id, mode);
    return interaction.editReply(`Đã reset thành công cooldown cho người chơi <@${targetUser.id}> ở mode **${mode}**.`);
  } catch (err) {
    console.error('Lỗi reset cooldown:', err);
    return interaction.editReply('Đã xảy ra lỗi khi reset cooldown trong database.');
  }
}

module.exports = { handleResetCooldown };
