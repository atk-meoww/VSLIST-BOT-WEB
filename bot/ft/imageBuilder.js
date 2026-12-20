const { createCanvas, loadImage } = require('canvas');
const { getAllModeTests } = require('../database');

function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
  if (typeof stroke === 'undefined') { stroke = true; }
  if (typeof radius === 'undefined') { radius = 5; }
  if (typeof radius === 'number') {
    radius = {tl: radius, tr: radius, br: radius, bl: radius};
  }
  ctx.beginPath();
  ctx.moveTo(x + radius.tl, y);
  ctx.lineTo(x + width - radius.tr, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius.tr);
  ctx.lineTo(x + width, y + height - radius.br);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius.br, y + height);
  ctx.lineTo(x + radius.bl, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius.bl);
  ctx.lineTo(x, y + radius.tl);
  ctx.quadraticCurveTo(x, y, x + radius.tl, y);
  ctx.closePath();
  if (fill) { ctx.fill(); }
  if (stroke) { ctx.stroke(); }
}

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

async function buildResultImage(playerName, testerName, oldTier, newTier, mode, testerAvatarDiscordUrl, targetUserId) {
  const canvas = createCanvas(800, 450);
  const ctx = canvas.getContext('2d');
  
  const fontFam = "'Segoe UI', Arial, sans-serif";
  const monoFont = "'Courier New', Courier, monospace";

  ctx.fillStyle = '#1f2229';
  ctx.fillRect(0, 0, 800, 450);

  ctx.fillStyle = '#00a8ff';
  ctx.font = `bold 24px ${fontFam}`;
  ctx.textAlign = 'left';
  ctx.fillText('VSList - Modern [1.21+]', 30, 40);

  ctx.fillStyle = '#242831';
  roundRect(ctx, 330, 80, 440, 340, 16, true, false);

  const titleX = 550;
  const titleY = 65;
  ctx.textAlign = 'center';
  ctx.font = `bold 44px ${fontFam}`;
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#18191c';
  ctx.strokeText('Tier Result', titleX, titleY);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Tier Result', titleX, titleY);

  ctx.font = `bold 18px ${fontFam}`;
  ctx.fillText('Previous Tier', 440, 130);
  ctx.fillText('Tier Earned', 660, 130);

  const centerY = 195;
  ctx.lineWidth = 3;
  
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = '#4f545c';
  ctx.beginPath();
  ctx.arc(440, centerY, 42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.strokeStyle = '#383c45'; 
  ctx.beginPath();
  ctx.arc(660, centerY, 42, 0, Math.PI * 2);
  ctx.stroke();
  
  ctx.fillStyle = '#2b2f3a';
  ctx.fill();

  let modeIcon = null;
  if (mode && MODE_EMOJIS[mode]) {
    try {
      const iconUrl = `https://cdn.discordapp.com/emojis/${MODE_EMOJIS[mode]}.png`;
      modeIcon = await loadImage(iconUrl);
    } catch (err) {}
  }

  if (modeIcon) {
    const iconSize = 48;
    ctx.globalAlpha = 0.4;
    ctx.drawImage(modeIcon, 440 - iconSize/2, centerY - iconSize/2, iconSize, iconSize);
    ctx.globalAlpha = 1.0;
    ctx.drawImage(modeIcon, 660 - iconSize/2, centerY - iconSize/2, iconSize, iconSize);
  } else {
    ctx.fillStyle = '#5c6370';
    ctx.font = `bold 24px ${fontFam}`;
    ctx.fillText(oldTier || '-', 440, centerY + 8);
    ctx.fillStyle = '#7289da';
    ctx.fillText(newTier || 'HT1', 660, centerY + 8);
  }

  ctx.fillStyle = '#3b3e45';
  ctx.font = `bold 42px ${fontFam}`;
  ctx.fillText('»»', 550, centerY + 10);
  
  const TIER_SCORES = {
    'HT1': 10, 'LT1': 9,
    'HT2': 8,  'LT2': 7,
    'HT3': 6,  'LT3': 5,
    'HT4': 4,  'LT4': 3,
    'HT5': 2,  'LT5': 1
  };
  
  let diffText = '';
  let diffColor = '#8e9297';
  let subText = 'points';
  
  if (oldTier && newTier && TIER_SCORES[oldTier] !== undefined && TIER_SCORES[newTier] !== undefined) {
    const oldScore = TIER_SCORES[oldTier];
    const newScore = TIER_SCORES[newTier];
    const diff = newScore - oldScore;
    
    if (diff > 0) {
      diffText = `+${diff} `;
      diffColor = '#43b581';
    } else if (diff < 0) {
      diffText = `${diff} `;
      diffColor = '#f04747';
    } else {
      diffText = `=0 `;
      diffColor = '#faa61a';
    }
  } else if (!oldTier || oldTier === '-') {
    diffText = 'NEW ';
    diffColor = '#43b581';
  }

  ctx.font = `bold 18px ${fontFam}`;
  const diffWidth = ctx.measureText(diffText).width;
  ctx.font = `18px ${fontFam}`;
  const subWidth = ctx.measureText(subText).width;
  
  const totalWidth = diffWidth + subWidth;
  const startX = 550 - totalWidth / 2;
  
  ctx.font = `bold 18px ${fontFam}`;
  ctx.fillStyle = diffColor;
  ctx.textAlign = 'left';
  ctx.fillText(diffText, startX, centerY + 45); 
  
  ctx.font = `bold 18px ${fontFam}`;
  ctx.fillStyle = '#8e9297';
  ctx.fillText(subText, startX + diffWidth, centerY + 45); 
  
  ctx.textAlign = 'center';

  const drawTierPill = (text, x, y, bgCol, textCol) => {
    ctx.font = `bold 14px ${fontFam}`;
    const tw = Math.max(ctx.measureText(text).width + 24, 60);
    ctx.fillStyle = bgCol;
    roundRect(ctx, x - tw/2, y, tw, 26, 13, true, false);
    ctx.fillStyle = textCol;
    ctx.fillText(text, x, y + 18);
  };

  drawTierPill(oldTier || '-', 440, 260, '#1c1e24', '#4f545c');
  drawTierPill(newTier || 'HT1', 660, 260, '#1c1e24', '#8e9297');

  ctx.fillStyle = '#1c1e24';
  roundRect(ctx, 350, 310, 400, 95, 16, true, false);

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 26px ${fontFam}`;
  ctx.fillText('Details', 550, 305);

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 16px ${fontFam}`;
  ctx.textAlign = 'center';
  ctx.fillText('Tester', 420, 345);
  
  ctx.strokeStyle = '#2f3136';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(500, 335);
  ctx.lineTo(500, 400);
  ctx.stroke();

  let oldRank = '#---';
  let newRank = '#---';
  let surged = 0;

  try {
    const allTests = await getAllModeTests();
    const scores = {};
    for (const row of allTests) {
      if (!scores[row.user_id]) scores[row.user_id] = 0;
      scores[row.user_id] += TIER_SCORES[row.tier] || 0;
    }
    
    if (!scores[targetUserId]) scores[targetUserId] = TIER_SCORES[newTier] || 0;

    const newScore = scores[targetUserId];
    const oldScore = newScore - (TIER_SCORES[newTier] || 0) + (TIER_SCORES[oldTier] || 0);

    const newRankList = Object.keys(scores).map(id => ({ id, s: scores[id] })).sort((a, b) => b.s - a.s);
    const newRankIdx = newRankList.findIndex(x => x.id === targetUserId);
    newRank = newRankIdx !== -1 ? `#${newRankIdx + 1}` : '#1';

    const oldScores = { ...scores };
    oldScores[targetUserId] = oldScore;
    const oldRankList = Object.keys(oldScores).map(id => ({ id, s: oldScores[id] })).sort((a, b) => b.s - a.s);
    const oldRankIdx = oldRankList.findIndex(x => x.id === targetUserId);
    oldRank = oldRankIdx !== -1 ? `#${oldRankIdx + 1}` : '#1';

    surged = (oldRankIdx !== -1 && newRankIdx !== -1) ? (oldRankIdx - newRankIdx) : 0;
  } catch (err) {
    console.error('Lỗi tính rank:', err);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 16px ${fontFam}`;
  ctx.fillText('Overall 🏆', 630, 345);

  ctx.fillStyle = '#b9bbbe';
  ctx.font = `bold 24px ${fontFam}`;
  const oldRankWidth = ctx.measureText(oldRank).width;
  
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 32px ${fontFam}`;
  const newRankWidth = ctx.measureText(newRank).width;
  
  const rankTotalW = oldRankWidth + 30 + newRankWidth;
  const rankStartX = 630 - rankTotalW / 2;

  ctx.fillStyle = '#b9bbbe';
  ctx.font = `bold 24px ${fontFam}`;
  ctx.fillText(oldRank, rankStartX + oldRankWidth/2, 385);

  ctx.fillStyle = '#4f545c';
  ctx.font = `bold 22px ${fontFam}`;
  ctx.fillText('>', rankStartX + oldRankWidth + 15, 383);

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 34px ${fontFam}`;
  ctx.fillText(newRank, rankStartX + oldRankWidth + 30 + newRankWidth/2, 385);

  if (surged > 0) {
    ctx.fillStyle = '#4f545c';
    ctx.font = `bold 13px ${fontFam}`;
    ctx.fillText(`Surged past ${surged} players`, 630, 410);
  } else if (surged < 0) {
    ctx.fillStyle = '#4f545c';
    ctx.font = `bold 13px ${fontFam}`;
    ctx.fillText(`Dropped ${-surged} spots`, 630, 410);
  } else {
    ctx.fillStyle = '#4f545c';
    ctx.font = `bold 13px ${fontFam}`;
    ctx.fillText(`Maintained position`, 630, 410);
  }

  try {
    const skinUrl = `https://mc-heads.net/body/${encodeURIComponent(playerName)}/300`;
    const skinImg = await loadImage(skinUrl);
    ctx.drawImage(skinImg, 40, 150, 135, 300); 
  } catch (err) {
    try {
      const fallbackImg = await loadImage('https://mc-heads.net/body/Steve/300');
      ctx.drawImage(fallbackImg, 40, 150, 135, 300);
    } catch (e) {}
  }

  try {
    const testerAvatar = await loadImage(testerAvatarDiscordUrl);
    ctx.save();
    roundRect(ctx, 396, 355, 48, 48, 8, false, false);
    ctx.clip();
    ctx.drawImage(testerAvatar, 396, 355, 48, 48);
    ctx.restore();
    
    ctx.fillStyle = '#b9bbbe';
    ctx.font = `bold 13px ${fontFam}`;
    ctx.textAlign = 'center';
    ctx.fillText(testerName, 420, 422);
  } catch (err) {
    ctx.fillStyle = '#b9bbbe';
    ctx.font = `bold 13px ${fontFam}`;
    ctx.textAlign = 'center';
    ctx.fillText(testerName, 420, 390);
  }

  ctx.font = `bold 28px ${monoFont}`;
  ctx.textAlign = 'center';
  const nameWidth = ctx.measureText(playerName).width;
  
  const nameX = 140;
  const nameY = 85;
  ctx.fillStyle = '#141517';
  roundRect(ctx, nameX - (nameWidth/2) - 15, nameY, nameWidth + 30, 46, 4, true, false);
  
  ctx.fillStyle = '#ffffff';
  ctx.fillText(playerName, nameX, nameY + 32);

  return canvas.toBuffer('image/png');
}

module.exports = {
  buildResultImage
};
