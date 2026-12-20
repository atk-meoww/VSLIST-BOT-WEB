const { EmbedBuilder } = require('discord.js');
const { getTopTesters, getAllTimeTopTesters, getTotalTestsCount, getSetting, setSetting } = require('../database');

async function handleTesterLeaderboard(interaction) {
  const page = interaction.options.getInteger('page') || 1;
  await interaction.deferReply();

  try {
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    const topTesters = await getTopTesters(thirtyDaysAgo);

    if (topTesters.length === 0) {
      return interaction.editReply('Trống! Chưa có tester nào chấm điểm trong 1 tháng qua.');
    }

    const itemsPerPage = 10;
    const maxPage = Math.ceil(topTesters.length / itemsPerPage);
    const currentPage = Math.min(Math.max(page, 1), maxPage);

    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = topTesters.slice(startIndex, startIndex + itemsPerPage);

    const embed = new EmbedBuilder()
      .setTitle(`🏆 Bảng Xếp Hạng Tester (30 Ngày Qua)`)
      .setColor('#E67E22')
      .setFooter({ text: `Trang ${currentPage}/${maxPage} | Tổng: ${topTesters.length} tester` });

    let desc = '';
    for (let i = 0; i < paginated.length; i++) {
      const p = paginated[i];
      const rank = startIndex + i + 1;
      let medal = '🏅';
      if (rank === 1) medal = '🥇';
      if (rank === 2) medal = '🥈';
      if (rank === 3) medal = '🥉';

      desc += `${medal} **#${rank}** - <@${p.tester_id}>\n`;
      desc += `    **Số lượt test:** ${p.test_count} lượt\n\n`;
    }

    embed.setDescription(desc);
    await interaction.editReply({ embeds: [embed] });

  } catch (err) {
    console.error('Lỗi lệnh tester leaderboard:', err);
    await interaction.editReply('Đã xảy ra lỗi khi tải bảng xếp hạng tester.');
  }
}

async function handleSetupTestLeaderboard(interaction) {
  if (!interaction.member.permissions.has('Administrator')) {
    return interaction.reply({ content: 'Bạn không có quyền sử dụng lệnh này.', ephemeral: true });
  }
  
  await interaction.deferReply({ ephemeral: true });
  
  try {
    const embed = await buildLeaderboardEmbed(interaction.client);
    const msg = await interaction.channel.send({ embeds: [embed] });
    
    await setSetting('TEST_LEADERBOARD_CHANNEL_ID', interaction.channel.id);
    await setSetting('TEST_LEADERBOARD_MSG_ID', msg.id);
    
    await interaction.editReply('Đã cài đặt auto leaderboard thành công ở kênh này!');
  } catch (err) {
    console.error(err);
    await interaction.editReply('Có lỗi xảy ra khi cài đặt.');
  }
}

async function buildLeaderboardEmbed(client) {
  const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
  const topTesters = await getTopTesters(thirtyDaysAgo);
  const allTimeTesters = await getAllTimeTopTesters();
  const totalTests = await getTotalTestsCount();

  const embed = new EmbedBuilder()
    .setTitle('✅ Top Dedicated Testers')
    .setColor('#2ECC71')
    .setDescription(
      '🏆 **Bảng xếp hạng dựa trên tổng số ca test đã thực hiện trong giai đoạn này.**\n' +
      '| Cập nhật tự động sau mỗi phút!\n\n' +
      '⚠️ **Khuyến khích:**\n' +
      '✨ **Tiếp tục test để thăng tiến trên bảng xếp hạng!** ⚡\n' +
      '✨ **Các Tester top đầu sẽ nhận được vinh danh hàng tháng!**\n' +
      '🚨 **Lưu ý:**\n' +
      '🔴 **Bảng xếp hạng sẽ được làm mới hàng tháng để đảm bảo cạnh tranh công bằng.**'
    );

  let rankText = '';
  if (topTesters.length === 0) {
    rankText += 'Chưa có dữ liệu trong tháng này.\n';
  } else {
    for (let i = 0; i < Math.min(topTesters.length, 10); i++) {
      const p = topTesters[i];
      const rank = i + 1;
      let medal = `**${rank}.**`;
      if (rank === 1) medal = '🥇';
      if (rank === 2) medal = '🥈';
      if (rank === 3) medal = '🥉';

      rankText += `${medal} <@${p.tester_id}> - **${p.test_count}** lượt test\n`;
    }
  }

  embed.addFields({ name: '🏆 Xếp Hạng', value: rankText });

  let allTimeText = '';
  if (allTimeTesters.length === 0) {
    allTimeText += 'Chưa có dữ liệu.\n';
  } else {
    for (let i = 0; i < Math.min(allTimeTesters.length, 10); i++) {
      const p = allTimeTesters[i];
      allTimeText += `**${i + 1}.** <@${p.tester_id}> - **${p.test_count}** lượt\n`;
    }
  }

  embed.addFields(
    { name: '📦 Tổng Số Ca Test', value: `👑 **${totalTests}** lượt test đã được thực hiện trên toàn hệ thống!\n\n🌟 **Giai Đoạn Hoạt Động**\nBảng xếp hạng của tháng hiện tại.\n\nVSLIST Tiers System • Cập nhật tự động liên tục` }
  );

  embed.setFooter({ text: 'VSLIST APP • Cập nhật tự động liên tục' });
  embed.setTimestamp();

  return embed;
}

async function updateAutoLeaderboard(client) {
  try {
    const channelId = await getSetting('TEST_LEADERBOARD_CHANNEL_ID');
    const msgId = await getSetting('TEST_LEADERBOARD_MSG_ID');
    
    if (!channelId || !msgId) return;
    
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel) return;
    
    const msg = await channel.messages.fetch(msgId).catch(() => null);
    if (!msg) return;
    
    const embed = await buildLeaderboardEmbed(client);
    await msg.edit({ embeds: [embed] });
  } catch (err) {
    console.error('Lỗi khi update auto leaderboard:', err);
  }
}

module.exports = {
  handleTesterLeaderboard,
  handleSetupTestLeaderboard,
  updateAutoLeaderboard,
  buildLeaderboardEmbed
};
