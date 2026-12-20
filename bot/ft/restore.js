const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database');
const { MODES, TIERS, VERIFY_ROLE_ID, tierRoles } = require('../config');

/**
 * Cố gắng parse tên Minecraft từ nickname Discord.
 * MC username: chỉ chứa chữ, số, underscore, dài 3-16 ký tự.
 * Ví dụ:
 *   "AS | MaiHuowng(sw 10k,dia 20k)" → "MaiHuowng"
 *   "_MThien2203(hightest đừng @ t)" → "_MThien2203"
 *   "NgThanhTai | Only stray" → "NgThanhTai"
 */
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
    .setName('khoiphuc')
    .setDescription('Phục hồi toàn bộ Database từ Role của các thành viên trong Server (Chỉ Admin)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: false });

    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.editReply('❌ Bạn không có quyền sử dụng lệnh này!');
    }

    try {
      await interaction.editReply('🔄 Đang bắt đầu quá trình phục hồi... (Có thể mất vài phút, vui lòng không spam lệnh)');
      
      const guild = interaction.guild;
      await guild.members.fetch();
      
      let verifiedCount = 0;
      let tierCount = 0;
      let parseFailNames = [];

      await new Promise((resolve, reject) => {
        db.db.run('DELETE FROM mode_tests', function(err) {
          if (err) reject(err); else resolve();
        });
      });
      await new Promise((resolve, reject) => {
        db.db.run('DELETE FROM verified_users', function(err) {
          if (err) reject(err); else resolve();
        });
      });

      for (const [memberId, member] of guild.members.cache) {
        if (!member.user.bot && VERIFY_ROLE_ID && member.roles.cache.has(VERIFY_ROLE_ID)) {
          const rawName = member.nickname || member.user.globalName || member.user.username;
          
          const mcName = parseMCName(rawName) || rawName;
          
          if (mcName !== rawName) {
            console.log(`[Restore] Parsed: "${rawName}" → "${mcName}"`);
          } else if (!(/^[a-zA-Z0-9_]{3,16}$/.test(mcName))) {
            parseFailNames.push({ rawName, memberId: member.id });
            console.warn(`[Restore] Không parse được tên MC từ: "${rawName}" — giữ nguyên`);
          }

          try {
            await db.addVerifiedUser(member.id, mcName, false);
            verifiedCount++;
          } catch (e) {
            console.error('Failed to verify ' + mcName, e);
          }

          for (const mode of MODES) {
            for (const tier of TIERS) {
              const roleId = tierRoles[tier] && tierRoles[tier][mode];
              if (roleId && member.roles.cache.has(roleId)) {
                try {
                  await db.updateModeTier(member.id, mode, tier);
                  tierCount++;
                  break;
                } catch (e) {
                  console.error('Failed to save tier ' + tier + ' for ' + mcName + ' in ' + mode, e);
                }
              }
            }
          }
        }
      }

      let msg = '✅ **PHỤC HỒI HOÀN TẤT!**\n';
      msg += '- Đã khôi phục thông tin của **' + verifiedCount + '** người chơi.\n';
      msg += '- Đã khôi phục **' + tierCount + '** rank (tier) cho các chế độ.\n';

      if (parseFailNames.length > 0) {
        msg += '\n⚠️ **' + parseFailNames.length + ' người** không parse được tên MC → đã nhắn DM cho admin.';

        try {
          const ADMIN_ID = '1265194361004752970';
          const adminUser = await interaction.client.users.fetch(ADMIN_ID);
          
          let dmMsg = '📋 **Danh sách tên không parse được từ /khoiphuc:**\n';
          dmMsg += 'Reply lại với format: `TênSai ---> TênMCĐúng` để tui cập nhật.\n\n';
          
          for (const { rawName, memberId } of parseFailNames) {
            dmMsg += '• `' + rawName + '` (ID: ' + memberId + ')\n';
          }

          if (dmMsg.length <= 2000) {
            await adminUser.send(dmMsg);
          } else {
            const lines = dmMsg.split('\n');
            let chunk = '';
            for (const line of lines) {
              if ((chunk + line + '\n').length > 1900) {
                await adminUser.send(chunk);
                chunk = '';
              }
              chunk += line + '\n';
            }
            if (chunk.trim()) await adminUser.send(chunk);
          }

          console.log('[Restore] Đã gửi DM danh sách ' + parseFailNames.length + ' tên không parse được cho admin.');
        } catch (dmErr) {
          console.error('[Restore] Không gửi được DM cho admin:', dmErr.message);
          msg += '\n❌ Không gửi được DM cho admin. Xem log để biết danh sách.';
        }
      }

      await interaction.editReply(msg);

    } catch (err) {
      console.error('Lỗi khi phục hồi:', err);
      interaction.editReply('❌ Đã xảy ra lỗi trong quá trình phục hồi dữ liệu: ' + err.message);
    }
  }
};
