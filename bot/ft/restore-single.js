const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database');
const { MODES, TIERS, VERIFY_ROLE_ID, tierRoles } = require('../config');

function parseMCName(nickname) {
  if (!nickname) return null;
  let cleaned = nickname.replace(/\([^)]*\)/g, '').trim();
  const parts = cleaned.split('|').map(p => p.trim());
  const mcRegex = /^[a-zA-Z0-9_]{3,16}$/;
  for (const part of parts) {
    const words = part.split(/\s+/);
    if (mcRegex.test(part)) return part;
    if (words.length > 1 && mcRegex.test(words[0])) return words[0];
  }
  const firstWord = nickname.split(/[\s|(\[]/)[0].trim();
  if (mcRegex.test(firstWord)) return firstWord;
  return null;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('khoiphucle')
    .setDescription('Phục hồi dữ liệu (rank) cho một người chơi cụ thể từ role Discord của họ (Chỉ Admin)')
    .addUserOption(option => 
      option.setName('user')
        .setDescription('Người chơi cần khôi phục dữ liệu')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('name')
        .setDescription('Tên MC (Nếu không nhập bot sẽ tự lấy từ nickname)')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: false });

    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.editReply('❌ Bạn không có quyền sử dụng lệnh này!');
    }

    const targetUser = interaction.options.getUser('user');
    const customName = interaction.options.getString('name');

    try {
      const member = await interaction.guild.members.fetch(targetUser.id);

      if (!VERIFY_ROLE_ID || !member.roles.cache.has(VERIFY_ROLE_ID)) {
        return interaction.editReply(`❌ Người chơi ${targetUser.username} chưa có role Verified! Không thể khôi phục.`);
      }

      const rawName = member.nickname || member.user.globalName || member.user.username;
      
      const mcName = customName || parseMCName(rawName) || rawName;

      await db.clearUserTiers(member.id);

      await db.addVerifiedUser(member.id, mcName, false);

      let tierCount = 0;
      let restoredTiers = [];

      for (const mode of MODES) {
        for (const tier of TIERS) {
          const roleId = tierRoles[tier] && tierRoles[tier][mode];
          if (roleId && member.roles.cache.has(roleId)) {
            await db.updateModeTier(member.id, mode, tier);
            tierCount++;
            restoredTiers.push(`${mode}: **${tier}**`);
            break;
          }
        }
      }

      let msg = `✅ **Khôi phục thành công cho ${targetUser.username}**\n`;
      msg += `- **Tên MC:** \`${mcName}\`\n`;
      msg += `- **Số tier đã khôi phục:** ${tierCount}\n`;
      if (restoredTiers.length > 0) {
        msg += `> ${restoredTiers.join(', ')}`;
      }

      await interaction.editReply(msg);

    } catch (err) {
      console.error('Lỗi khi khôi phục lẻ:', err);
      interaction.editReply('❌ Đã xảy ra lỗi: ' + err.message);
    }
  }
};
