const { MessageFlags } = require('discord.js');

const ALLOWED_USER_ID = '1265194361004752970';

async function handleAddRole(interaction) {
  if (interaction.user.id !== ALLOWED_USER_ID) {
    return interaction.reply({
      content: '⛔ Bạn không có quyền sử dụng lệnh này!',
      flags: MessageFlags.Ephemeral
    });
  }

  const targetUser = interaction.options.getUser('user');
  const role = interaction.options.getRole('role');

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
  
  if (!targetMember) {
    return interaction.editReply('❌ Không tìm thấy người dùng này trong server.');
  }

  try {
    await targetMember.roles.add(role.id);
    return interaction.editReply(`✅ Đã cấp role **${role.name}** cho **${targetUser.username}** thành công!`);
  } catch (err) {
    console.error('Lỗi khi cấp role:', err);
    return interaction.editReply('❌ Lỗi! Không thể cấp role. Vui lòng kiểm tra xem Bot đã có quyền "Manage Roles" và Role của bot đã được kéo lên cao hơn role muốn cấp chưa nhé.');
  }
}

module.exports = { handleAddRole };
