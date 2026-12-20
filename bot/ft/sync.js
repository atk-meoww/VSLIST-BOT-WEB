const { getVerifiedUser, getUserModeTests } = require('../database');
const { tierRoles } = require('../config');

async function handleSync(interaction) {
  const type = interaction.options.getString('type');
  const userId = interaction.user.id;
  const member = interaction.member;

  await interaction.deferReply({ ephemeral: true });

  try {
    if (type === 'username') {
      const user = await getVerifiedUser(userId);
      if (!user) {
        return interaction.editReply('Bạn chưa liên kết tài khoản. Vui lòng bấm Xác thực trước!');
      }

      const newNickname = user.game_name;
      if (member.nickname === newNickname) {
        return interaction.editReply('Tên Discord của bạn đã trùng khớp với tên In-game, không cần đồng bộ!');
      }

      try {
        await member.setNickname(newNickname);
        return interaction.editReply(`Đã đồng bộ tên Discord của bạn thành: **${newNickname}**`);
      } catch (err) {
        console.error('Lỗi khi đổi nickname:', err);
        return interaction.editReply(`Không thể tự động đổi tên do Bot không đủ quyền. Tuy nhiên tên In-game của bạn vẫn đang được liên kết là: **${newNickname}**.`);
      }
    } 
    
    else if (type === 'tierlist') {
      const tests = await getUserModeTests(userId);
      if (!tests || tests.length === 0) {
        return interaction.editReply('Bạn chưa có Tier nào trong hệ thống để đồng bộ!');
      }

      let addedRoles = 0;
      let rolesToAdd = [];

      for (const test of tests) {
        const { mode, tier } = test;
        const mappedRoles = tierRoles[tier];
        if (mappedRoles) {
          const roleId = mappedRoles[mode];
          if (roleId && !member.roles.cache.has(roleId)) {
            rolesToAdd.push(roleId);
          }
        }
      }

      if (rolesToAdd.length === 0) {
        return interaction.editReply('Tất cả role Tier của bạn đã được đồng bộ đầy đủ!');
      }

      try {
        await member.roles.add(rolesToAdd);
        return interaction.editReply(`Đã đồng bộ thành công ${rolesToAdd.length} role Tierlist!`);
      } catch (err) {
        console.error('Lỗi khi add role:', err);
        return interaction.editReply('Không thể tự động thêm role do Bot không đủ quyền.');
      }
    }
  } catch (err) {
    console.error('Lỗi lệnh sync:', err);
    return interaction.editReply('Đã xảy ra lỗi khi xử lý lệnh đồng bộ.');
  }
}

module.exports = {
  handleSync
};
