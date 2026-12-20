const { EmbedBuilder } = require('discord.js');
const { getAllModeTests, getAllVerifiedUsers, getUserModeTests, getVerifiedUser } = require('../database');
const { TIERS } = require('../config');

const tierBasePoints = {
  1: 10,
  2: 25,
  3: 50,
  4: 100,
  5: 200
};

function getTierPoints(tierString) {
  if (!tierString) return 0;
  const match = tierString.match(/\d/);
  const col = match ? parseInt(match[0], 10) : null;
  if (!col) return 0;
  let points = tierBasePoints[col] || 0;
  if (tierString.startsWith('HT')) points += 5;
  return points;
}

async function handleLeaderboard(interaction) {
  const mode = interaction.options.getString('mode');
  const page = interaction.options.getInteger('page') || 1;
  await interaction.deferReply();

  try {
    const tests = await getAllModeTests();
    const users = await getAllVerifiedUsers();

    const userMap = {};
    for (const u of users) {
      userMap[u.user_id] = u.game_name;
    }

    const playerScores = {};

    for (const test of tests) {
      if (mode && test.mode.toLowerCase() !== mode.toLowerCase()) continue;

      if (!playerScores[test.user_id]) {
        playerScores[test.user_id] = {
          userId: test.user_id,
          username: userMap[test.user_id] || test.user_id,
          score: 0,
          modes: []
        };
      }
      playerScores[test.user_id].score += getTierPoints(test.tier);
      playerScores[test.user_id].modes.push(`${test.mode}: ${test.tier}`);
    }

    const leaderboard = Object.values(playerScores).sort((a, b) => b.score - a.score);

    if (leaderboard.length === 0) {
      return interaction.editReply(`Trống! Chưa có người chơi nào có tier ${mode ? `trong mode ${mode}` : ''}.`);
    }

    const itemsPerPage = 10;
    const maxPage = Math.ceil(leaderboard.length / itemsPerPage);
    const currentPage = Math.min(Math.max(page, 1), maxPage);

    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = leaderboard.slice(startIndex, startIndex + itemsPerPage);

    const embed = new EmbedBuilder()
      .setTitle(`🏆 VSList Leaderboard ${mode ? `[${mode}]` : '[Overall]'}`)
      .setColor('#FFD700')
      .setFooter({ text: `Trang ${currentPage}/${maxPage} | Tổng: ${leaderboard.length} người chơi` });

    let desc = '';
    paginated.forEach((p, index) => {
      const rank = startIndex + index + 1;
      let medal = '🏅';
      if (rank === 1) medal = '🥇';
      if (rank === 2) medal = '🥈';
      if (rank === 3) medal = '🥉';

      desc += `${medal} **#${rank}** - <@${p.userId}> (${p.username})\n`;
      desc += `    **Score:** ${p.score} điểm\n`;
      if (!mode) {
        desc += `    **Modes:** ${p.modes.join(', ')}\n`;
      }
      desc += '\n';
    });

    embed.setDescription(desc);

    await interaction.editReply({ embeds: [embed] });

  } catch (err) {
    console.error('Lỗi lệnh leaderboard:', err);
    await interaction.editReply('Đã xảy ra lỗi.');
  }
}

async function handleStats(interaction) {
  const targetUser = interaction.options.getUser('user') || interaction.user;
  await interaction.deferReply();

  try {
    const userDb = await getVerifiedUser(targetUser.id);
    const tests = await getUserModeTests(targetUser.id) || [];

    const MODE_EMOJIS = {
      'Vanilla': '1535122641646526544',
      'UHC': '1535122630884069448',
      'Pot': '1535122635086766211',
      'NethOP': '1535122638379290634',
      'SMP': '1535122632817512498',
      'Sword': '1535122628778401853',
      'Axe': '1535122640073789530',
      'Mace': '1535122636873535488'
    };

    if (!userDb) {
      const embed = new EmbedBuilder()
        .setColor('#e74c3c')
        .setDescription('Người chơi này chưa liên kết tài khoản.');
      return interaction.editReply({ embeds: [embed] });
    }

    const gameName = userDb.game_name;
    const region = userDb.region || 'AS';
    
    const TIER_SCORES = {
      'HT1': 10, 'LT1': 9,
      'HT2': 8,  'LT2': 7,
      'HT3': 6,  'LT3': 5,
      'HT4': 4,  'LT4': 3,
      'HT5': 2,  'LT5': 1
    };

    const allTests = await getAllModeTests();
    const scores = {};
    for (const row of allTests) {
      if (!scores[row.user_id]) scores[row.user_id] = 0;
      scores[row.user_id] += TIER_SCORES[row.tier] || 0;
    }
    
    const myPoints = scores[targetUser.id] || 0;
    const rankList = Object.keys(scores).map(id => ({ id, s: scores[id] })).sort((a, b) => b.s - a.s);
    const myRankIdx = rankList.findIndex(x => x.id === targetUser.id);
    const myRank = myRankIdx !== -1 ? `#${(myRankIdx + 1).toLocaleString()}` : '#---';

    let modesText = '';
    const half = Math.ceil(tests.length / 2);
    
    
    const embed = new EmbedBuilder()
      .setTitle(`${gameName}'s Tiers`)
      .setColor('#1f2229')
      .setThumbnail(`https://mc-heads.net/body/${encodeURIComponent(gameName)}/300`)
      .setFooter({ text: 'VSList • Tiers System', iconURL: 'https://cdn.discordapp.com/emojis/1535122641646526544.png' });

    embed.addFields(
      { name: 'Overall', value: `**${myRank}**`, inline: true },
      { name: 'Points', value: `**${myPoints}**`, inline: true },
      { name: 'Region', value: `**${region}**`, inline: true }
    );

    embed.addFields({
      name: 'Discord',
      value: `<@${targetUser.id}>\n(${targetUser.id})`,
      inline: true
    });

    for (const t of tests) {
      const dateObj = new Date(t.last_tested_at || Date.now());
      const dateStr = `${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')}/${dateObj.getFullYear()}`;
      const modeId = MODE_EMOJIS[t.mode] || '1535122641646526544';
      const emojiStr = `<:${t.mode}:${modeId}>`;
      
      embed.addFields({
        name: `${emojiStr} ${t.mode}`,
        value: `**${t.tier}** since\n\`${dateStr}\``,
        inline: true
      });
    }

    await interaction.editReply({ embeds: [embed] });
  } catch (err) {
    console.error('Lỗi lệnh tier:', err);
    await interaction.editReply('Đã xảy ra lỗi khi lấy thông tin Tier.');
  }
}

module.exports = {
  handleLeaderboard,
  handleStats
};
