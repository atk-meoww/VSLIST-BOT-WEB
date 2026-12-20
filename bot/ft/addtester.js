const { MessageFlags, EmbedBuilder } = require('discord.js');
const { testerRoles, queueChannels } = require('../config');

const ADMIN_ROLE_ID = '1523955267111489586';

async function handleAddTester(interaction) {
  const member = interaction.member;
  if (!member) return interaction.reply({ content: 'Lệnh này chỉ dùng trong Server.', ephemeral: true });

  const hasAdminRole = Array.isArray(member.roles) 
    ? member.roles.includes(ADMIN_ROLE_ID) 
    : (member.roles.cache && member.roles.cache.has(ADMIN_ROLE_ID));

  const hasAdminPerm = interaction.memberPermissions && interaction.memberPermissions.has('Administrator');

  if (!hasAdminRole && !hasAdminPerm) {
    return interaction.reply({
      content: 'Bạn không có quyền sử dụng lệnh này.',
      flags: MessageFlags.Ephemeral
    });
  }

  const targetUser = interaction.options.getUser('user');
  const mode = interaction.options.getString('mode');

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
  if (!targetMember) {
    return interaction.editReply('Không thể tìm thấy thành viên này trong server.');
  }

  const testerRoleId = testerRoles[mode];
  if (!testerRoleId) {
    return interaction.editReply(`Chưa cấu hình Tester Role cho mode **${mode}** trong .env.`);
  }

  try {
    await targetMember.roles.add(testerRoleId);
    await targetMember.roles.add('1534529090000781353');
  } catch (err) {
    console.error('Không thể thêm role tester:', err);
    return interaction.editReply('Không thể cấp role Tester. Vui lòng kiểm tra quyền Bot (Role bot phải cao hơn role được cấp).');
  }

  const queueChannelId = queueChannels[mode];
  if (queueChannelId) {
    try {
      const channel = await interaction.guild.channels.fetch(queueChannelId);
      if (channel) {
        await channel.permissionOverwrites.edit(targetUser.id, {
          SendMessages: true,
          ViewChannel: true
        });
      }
    } catch (err) {
      console.error('Không thể cập nhật quyền kênh:', err);
    }
  }

  try {
    const embed = new EmbedBuilder()
      .setTitle('🎉 Chúc mừng bạn đã trở thành Tester!')
      .setColor('#2ECC71')
      .setDescription(`Bạn đã được bổ nhiệm làm Tester cho mode **${mode}** tại VSList.\n\n` + 
        `Dưới đây là một số hướng dẫn cơ bản:\n\n` +
        `1. Dùng lệnh \`/queue-open mode:${mode}\` tại kênh Queue để mở Panel hàng chờ.\n` + 
        `2. Người chơi sẽ click "Join" để vào hàng đợi.\n` +
        `3. Bạn có thể dùng nút **Pull** trên Panel để kéo người chơi tiếp theo vào test (Bot sẽ tự động tạo thread test riêng biệt).\n` +
        `4. Trong thread bài test, bạn sẽ đánh giá kỹ năng của họ, sau đó dùng lệnh \`/result\` để cấp Tier cho người chơi.\n` +
        `5. Khi ngưng làm việc, bạn dùng nút **Kết thúc** trên Panel để đóng queue và làm sạch kênh.\n\n` +
        `Cảm ơn bạn đã đồng hành và cống hiến cho cộng đồng!`)
      .setFooter({ text: 'VSList Team' });

    await targetUser.send({ embeds: [embed] });
  } catch (err) {
    console.warn(`Không thể gửi DM cho ${targetUser.id}`);
  }

  await interaction.editReply(`Đã cấp quyền Tester mode **${mode}** cho <@${targetUser.id}> thành công và gửi hướng dẫn DM!`);
}

module.exports = { handleAddTester };
