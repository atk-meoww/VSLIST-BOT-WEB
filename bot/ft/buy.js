const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, AttachmentBuilder } = require('discord.js');
const PayOS = require('@payos/node');
const QRCode = require('qrcode');
const { getModeTest, db } = require('../database');
const { COOLDOWN_HOURS } = require('../config');

let payos = null;
try {
  if (process.env.PAYOS_CLIENT_ID && process.env.PAYOS_API_KEY && process.env.PAYOS_CHECKSUM_KEY) {
    payos = new PayOS(
      process.env.PAYOS_CLIENT_ID,
      process.env.PAYOS_API_KEY,
      process.env.PAYOS_CHECKSUM_KEY
    );
  }
} catch (e) {
  console.error('Lỗi khởi tạo PayOS:', e);
}

async function handleBuy(interaction) {
  const perk = interaction.options.getString('perk');
  const mode = interaction.options.getString('mode');

  await interaction.deferReply({ ephemeral: true });

  if (!payos) {
    return interaction.editReply('Hệ thống thanh toán chưa được cấu hình (Thiếu API Key của PayOS). Vui lòng liên hệ Admin!');
  }

  if (perk === 'reset_cooldown') {
    if (!mode) {
      return interaction.editReply('🔴 Đã có lỗi xảy ra trong quá trình tạo đơn\n> Bạn cần chọn Mode để Reset Cooldown.');
    }

    try {
      const test = await getModeTest(interaction.user.id, mode);
      const cooldownMs = COOLDOWN_HOURS * 3600 * 1000;
      const now = Date.now();

      if (!test || !test.last_tested_at || (now - test.last_tested_at >= cooldownMs)) {
        return interaction.editReply('🔴 Đã có lỗi xảy ra trong quá trình tạo đơn\n> Chế độ chơi được chọn không hợp lệ hoặc không có trong danh sách Cooldown cần Reset.');
      }

      const orderCode = Number(String(Date.now()).slice(-9) + Math.floor(Math.random() * 1000));
      
      const body = {
        orderCode: orderCode,
        amount: 20000,
        description: `Reset CD ${mode.substring(0, 10)}`,
        cancelUrl: 'https://payos.vn',
        returnUrl: 'https://payos.vn'
      };

      const paymentLinkRes = await payos.createPaymentLink(body);
      const checkoutUrl = paymentLinkRes.checkoutUrl;

      const qrBuffer = await QRCode.toBuffer(checkoutUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      });
      const attachment = new AttachmentBuilder(qrBuffer, { name: 'qr.png' });

      const embed = new EmbedBuilder()
        .setTitle('🛒 Mua Perk: Reset Cooldown')
        .setDescription(`Bạn đang mua gói Reset Cooldown cho mode **${mode}**.\n\n**Giá:** 20,000 VNĐ\n**Mã đơn:** ${orderCode}\n\nVui lòng quét mã QR bên dưới bằng ứng dụng ngân hàng để thanh toán. Sau khi thanh toán, hãy bấm nút **Kiểm tra thanh toán** để nhận đặc quyền.`)
        .setColor('#00ff00')
        .setImage('attachment://qr.png');

      const btn = new ButtonBuilder()
        .setCustomId(`buy_check_${orderCode}_${interaction.user.id}_${mode}`)
        .setLabel('Kiểm tra thanh toán')
        .setStyle(ButtonStyle.Success)
        .setEmoji('🔄');

      const row = new ActionRowBuilder().addComponents(btn);

      return interaction.editReply({ embeds: [embed], components: [row], files: [attachment] });

    } catch (err) {
      console.error('Lỗi khi tạo đơn PayOS:', err);
      return interaction.editReply('Đã xảy ra lỗi khi tạo mã thanh toán.');
    }
  } else {
    return interaction.editReply('Đặc quyền không tồn tại.');
  }
}

async function handleBuyCheck(interaction) {
  const customId = interaction.customId;
  const parts = customId.split('_');
  const orderCode = parts[2];
  const userId = parts[3];
  const mode = parts[4];

  if (interaction.user.id !== userId) {
    return interaction.reply({ content: 'Đây không phải là đơn hàng của bạn!', ephemeral: true });
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    if (!payos) throw new Error('PayOS chưa được khởi tạo');

    const paymentInfo = await payos.getPaymentLinkInformation(orderCode);
    
    if (paymentInfo && paymentInfo.status === 'PAID') {
      db.run(`UPDATE mode_tests SET last_tested_at = 0 WHERE user_id = ? AND mode = ?`, [userId, mode], async (err) => {
        if (err) {
          console.error('Lỗi reset db:', err);
          return interaction.editReply('Đã thanh toán thành công nhưng xảy ra lỗi khi reset hệ thống. Vui lòng liên hệ Admin!');
        }
        await interaction.editReply(`Thanh toán thành công! Bạn đã được Reset Cooldown cho mode **${mode}**. Hãy dùng lệnh queue-open để đăng ký test ngay!`);
      });
    } else {
      return interaction.editReply(`Đơn hàng (Mã: ${orderCode}) vẫn chưa được thanh toán thành công. Trạng thái hiện tại: **${paymentInfo ? paymentInfo.status : 'UNKNOWN'}**. Bạn hãy chờ 1-2 phút nếu vừa chuyển khoản xong nhé!`);
    }

  } catch (err) {
    console.error('Lỗi kiểm tra đơn PayOS:', err);
    return interaction.editReply('Đã xảy ra lỗi khi kết nối với máy chủ thanh toán.');
  }
}

module.exports = {
  handleBuy,
  handleBuyCheck
};
