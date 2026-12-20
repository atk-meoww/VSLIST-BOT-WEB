const { isUserVerified, updateVerifiedName } = require('../database');

async function handleDoiten(interaction) {
  const newName = interaction.options.getString('new_name');
  const userId = interaction.user.id;
  const member = interaction.member;

  await interaction.deferReply({ ephemeral: true });

  try {
    const isVerified = await isUserVerified(userId);
    if (!isVerified) {
      return interaction.editReply('❌ Bạn chưa xác thực tài khoản nào nên không thể đổi tên!');
    }

    await updateVerifiedName(userId, newName);

    let nicknameMsg = 'Tên Discord không thể tự đổi do bot thiếu quyền (bạn có thể tự đổi tay).';
    try {
      if (member.manageable) {
        await member.setNickname(newName);
        nicknameMsg = 'Đã tự động cập nhật tên Discord của bạn.';
      }
    } catch (err) {
      console.warn('Lỗi đổi tên khi lệnh doiten:', err);
    }

    return interaction.editReply(`✅ Đã cập nhật tên In-game của bạn thành: **${newName}**. Toàn bộ dữ liệu Tierlist vẫn được giữ nguyên!\n(${nicknameMsg})`);
  } catch (err) {
    console.error('Lỗi khi doiten:', err);
    return interaction.editReply('❌ Đã xảy ra lỗi khi cập nhật tên. Vui lòng thử lại sau.');
  }
}

module.exports = {
  handleDoiten
};
