const { getVerifiedUser } = require('../database');

async function handleNick(interaction) {
  const nickname = interaction.options.getString('nickname');
  const member = interaction.member;

  await interaction.deferReply({ ephemeral: true });

  try {
    const user = await getVerifiedUser(interaction.user.id);
    if (!user) {
      return interaction.editReply('Bạn chưa liên kết tài khoản. Vui lòng bấm Xác thực trước khi sử dụng lệnh này!');
    }

    const gameName = user.game_name;
    const newDiscordName = `${gameName} | ${nickname}`;

    if (newDiscordName.length > 32) {
      return interaction.editReply(`Nickname quá dài (${newDiscordName.length} ký tự). Discord chỉ cho phép tối đa 32 ký tự.`);
    }

    try {
      await member.setNickname(newDiscordName);
      return interaction.editReply(`Đã đổi tên Discord của bạn thành: **${newDiscordName}**`);
    } catch (err) {
      console.error('Lỗi khi đổi nickname:', err);
      return interaction.editReply('Không thể đổi tên do Bot không đủ quyền (Bạn có thể là Admin hoặc có role cao hơn Bot).');
    }

  } catch (err) {
    console.error('Lỗi lệnh nick:', err);
    return interaction.editReply('Đã xảy ra lỗi.');
  }
}

module.exports = {
  handleNick
};
