const { unverifyUser } = require('../database');
const { VERIFY_ROLE_ID, tierRoles } = require('../config');

async function handleUnverify(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const userId = interaction.user.id;
  const member = interaction.member;

  try {
    await unverifyUser(userId);

    let removedRoles = [];
    if (VERIFY_ROLE_ID && member.roles.cache.has(VERIFY_ROLE_ID)) {
      removedRoles.push(VERIFY_ROLE_ID);
    }

    for (const tier in tierRoles) {
      for (const mode in tierRoles[tier]) {
        const roleId = tierRoles[tier][mode];
        if (roleId && member.roles.cache.has(roleId)) {
          removedRoles.push(roleId);
        }
      }
    }

    if (removedRoles.length > 0) {
      try {
        await member.roles.remove(removedRoles);
      } catch (err) {
        console.error('Không thể xóa role khi unverify:', err);
      }
    }

    try {
      if (member.manageable) {
        await member.setNickname(null);
      }
    } catch (err) {
    }

    return interaction.editReply('✅ Đã hủy xác thực thành công. Toàn bộ dữ liệu tài khoản và các Role Tier của bạn đã được xóa bỏ.');
  } catch (err) {
    console.error('Lỗi khi unverify:', err);
    return interaction.editReply('❌ Đã xảy ra lỗi khi hủy xác thực. Vui lòng thử lại sau.');
  }
}

module.exports = {
  handleUnverify
};
