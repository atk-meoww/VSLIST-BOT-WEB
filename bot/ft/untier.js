const { MessageFlags } = require('discord.js');
const { clearUserTiers } = require('../database');
const { tierRoles, waitlistRoles } = require('../config');

async function handleUntier(interaction) {
  const hasAdmin = interaction.memberPermissions && interaction.memberPermissions.has('Administrator');
  if (!hasAdmin) {
    return interaction.reply({ content: 'Bạn không có quyền sử dụng lệnh này (Yêu cầu quyền Administrator).', flags: MessageFlags.Ephemeral });
  }

  const targetUser = interaction.options.getUser('user');
  const mode = interaction.options.getString('mode');
  
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  try {
    await clearUserTiers(targetUser.id, mode);
  } catch (err) {
    console.error('Lỗi khi xoá tier khỏi DB:', err);
    return interaction.editReply('Lỗi khi kết nối Database. Hãy kiểm tra console.');
  }

  try {
    const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
    if (targetMember) {
      const rolesToRemove = [];
      
      if (mode) {
        for (const tierData of Object.values(tierRoles)) {
          const roleId = tierData[mode];
          if (roleId && targetMember.roles.cache.has(roleId)) {
            rolesToRemove.push(roleId);
          }
        }
        const wRoleId = waitlistRoles[mode];
        if (wRoleId && targetMember.roles.cache.has(wRoleId)) {
            rolesToRemove.push(wRoleId);
        }
      } else {
        for (const tierData of Object.values(tierRoles)) {
          for (const roleId of Object.values(tierData)) {
            if (roleId && targetMember.roles.cache.has(roleId)) {
              rolesToRemove.push(roleId);
            }
          }
        }
        for (const wRoleId of Object.values(waitlistRoles)) {
          if (wRoleId && targetMember.roles.cache.has(wRoleId)) {
            rolesToRemove.push(wRoleId);
          }
        }
      }

      if (rolesToRemove.length > 0) {
        await targetMember.roles.remove(rolesToRemove);
      }
    }
  } catch (err) {
    console.warn(`Lỗi khi tháo role cho ${targetUser.id}:`, err);
  }

  const modeText = mode ? `mode **${mode}**` : 'TẤT CẢ các mode';
  return interaction.editReply(`✅ Đã xóa dữ liệu Tier ở ${modeText} và thu hồi Role liên quan của <@${targetUser.id}> thành công!`);
}

module.exports = { handleUntier };
