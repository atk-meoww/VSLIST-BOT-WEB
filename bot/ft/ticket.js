const { 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  EmbedBuilder, 
  ChannelType, 
  PermissionFlagsBits,
  MessageFlags,
  SlashCommandBuilder,
  StringSelectMenuBuilder
} = require('discord.js');

const { testerRoles, MODES } = require('../config');

function createTicketPanel() {
  const embed = new EmbedBuilder()
    .setTitle('🎫 HỆ THỐNG TICKET VSList')
    .setColor('#FFD700')
    .setDescription(
      '**Rules:**\n' +
      '• Không ping staff bừa bãi\n' +
      '• Không Toxic, nếu vi phạm staff có quyền không xử lí\n' +
      '• Chọn đúng loại ticket cần hỗ trợ\n' +
      '• Cố tình tạo ticket troll sẽ bị mute nặng\n\n' +
      '> Vui lòng tuân thủ các điều luật trên'
    )
    .setImage('https://cdn.discordapp.com/attachments/1534523764786725044/1541714309535633438/VSLIST_animated_logo.gif?ex=6a8e98d7&is=6a8d4757&hm=c806449c137d35f69b45cf7cf058a3a5e6067327efc7d4346bcc61f5ec9455e3')
    .setFooter({ text: 'VSList • Hệ thống Ticket' });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket_apply')
      .setLabel('Apply Tester')
      .setEmoji('📝')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('ticket_partner')
      .setLabel('Partner')
      .setEmoji('💼')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('ticket_support')
      .setLabel('Hỗ trợ chung')
      .setEmoji('❓')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('ticket_hightest')
      .setLabel('High Test')
      .setEmoji('⚔️')
      .setStyle(ButtonStyle.Danger)
  );

  return { embeds: [embed], components: [row] };
}

async function handleTicketButton(interaction) {
  const customId = interaction.customId;
  const user = interaction.user;
  const guild = interaction.guild;

  if (customId === 'ticket_hightest') {
    const hasLT3 = interaction.member.roles.cache.some(r => r.name.toLowerCase().includes('lt3'));
    if (!hasLT3 && !interaction.member.permissions.has('Administrator')) {
      return interaction.reply({ content: '❌ Bạn phải có role LT3 (Low Test 3) ở một mode bất kỳ mới được mở High Test!', ephemeral: true });
    }
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('ticket_hightest_select')
      .setPlaceholder('Chọn Mode bạn muốn High Test')
      .addOptions([
        { label: 'Vanilla', value: 'Vanilla', emoji: '1535122641646526544' },
        { label: 'UHC', value: 'UHC', emoji: '1535122630884069448' },
        { label: 'Pot', value: 'Pot', emoji: '1535122635086766211' },
        { label: 'NethOP', value: 'NethOP', emoji: '1535122638379290634' },
        { label: 'SMP', value: 'SMP', emoji: '1535122632817512498' },
        { label: 'Sword', value: 'Sword', emoji: '1535122628778401853' },
        { label: 'Axe', value: 'Axe', emoji: '1535122640073789530' },
        { label: 'Mace', value: 'Mace', emoji: '1535122636873535488' }
      ]);

    const row = new ActionRowBuilder().addComponents(selectMenu);
    await interaction.reply({ content: 'Vui lòng chọn Mode bạn muốn High Test:', components: [row], ephemeral: true });
    return;
  }

  const typeMap = {
    'ticket_apply': { prefix: 'apply', catName: '📝 APPLY TESTER' },
    'ticket_partner': { prefix: 'partner', catName: '💼 PARTNER' },
    'ticket_support': { prefix: 'support', catName: '❓ HỖ TRỢ CHUNG' }
  };

  const ticketData = typeMap[customId];
  if (!ticketData) return;

  await interaction.deferReply({ ephemeral: true });

  try {
    let staffRole = guild.roles.cache.find(r => r.name === 'Ticket Staff');
    if (!staffRole) {
      staffRole = await guild.roles.create({
        name: 'Ticket Staff',
        color: '#ff0000',
        reason: 'Auto-created for ticket system',
      });
    }

    let category = guild.channels.cache.find(c => c.name === ticketData.catName && c.type === ChannelType.GuildCategory);
    if (!category) {
      category = await guild.channels.create({
        name: ticketData.catName,
        type: ChannelType.GuildCategory,
      });
    }

    const channelName = `${ticketData.prefix}-${user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, '');
    const existingChannel = guild.channels.cache.find(c => c.name === channelName && c.parentId === category.id);

    if (existingChannel) {
      return interaction.editReply(`❌ Bạn đã mở một ticket loại này rồi: <#${existingChannel.id}>`);
    }

    const channel = await guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      parent: category.id,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionFlagsBits.ViewChannel],
        },
        {
          id: user.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles],
        },
        {
          id: staffRole.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageChannels],
        }
      ],
    });

    const welcomeEmbed = new EmbedBuilder()
      .setTitle(`🎫 Ticket: ${ticketData.catName}`)
      .setColor('#00FF00')
      .setDescription(`Xin chào <@${user.id}>, bạn cần hỗ trợ gì?\nVui lòng mô tả chi tiết yêu cầu của bạn, <@&${staffRole.id}> sẽ phản hồi sớm nhất có thể.`)
      .setFooter({ text: 'Nhấn nút bên dưới để đóng & lưu transcript' });

    const closeBtnRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('ticket_close')
        .setLabel('Đóng Ticket')
        .setEmoji('🔒')
        .setStyle(ButtonStyle.Danger)
    );

    await channel.send({
      content: `<@${user.id}> | <@&${staffRole.id}>`,
      embeds: [welcomeEmbed],
      components: [closeBtnRow]
    });

    return interaction.editReply(`✅ Đã tạo ticket thành công tại <#${channel.id}>`);
  } catch (err) {
    console.error('Lỗi tạo ticket:', err);
    return interaction.editReply('❌ Đã xảy ra lỗi khi tạo kênh ticket. Vui lòng kiểm tra quyền của Bot.');
  }
}


async function performTicketClose(channel, closedByLabel, guild) {
  try {
    const staffRole = guild.roles.cache.find(r => r.name === 'Ticket Staff');
    const messages = await channel.messages.fetch({ limit: 100 });
    const msgsArray = Array.from(messages.values()).reverse();
    
    let transcriptText = `--- TRANSCRIPT TICKET: ${channel.name} ---\n--- Đóng lúc: ${new Date().toLocaleString('vi-VN')} ---\n\n`;
    msgsArray.forEach(m => {
      if (!m.author.bot || m.content) {
        transcriptText += `[${new Date(m.createdTimestamp).toLocaleTimeString('vi-VN')}] ${m.author.tag}: ${m.content}\n`;
      }
    });

    const { AttachmentBuilder, EmbedBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
    const attachment = new AttachmentBuilder(Buffer.from(transcriptText, 'utf-8'), { name: `${channel.name}-transcript.txt` });

    let transcriptChannel = guild.channels.cache.find(c => c.name === 'ticket-transcripts');
    if (!transcriptChannel) {
      transcriptChannel = await guild.channels.create({
        name: 'ticket-transcripts',
        type: ChannelType.GuildText,
        permissionOverwrites: [
          { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
          ...(staffRole ? [{ id: staffRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory] }] : [])
        ],
      });
    }

    const logEmbed = new EmbedBuilder()
      .setTitle('🔒 Ticket Closed')
      .setColor('#ff0000')
      .addFields(
        { name: 'Ticket', value: channel.name, inline: true },
        { name: 'Đóng bởi', value: closedByLabel, inline: true }
      )
      .setTimestamp();

    await transcriptChannel.send({ embeds: [logEmbed], files: [attachment] });
    await channel.delete();
  } catch (err) {
    console.error('Lỗi performTicketClose:', err);
  }
}

async function autoCloseTickets(client) {
  const guilds = client.guilds.cache.values();
  for (const guild of guilds) {
    const channels = guild.channels.cache.filter(c => c.name.startsWith('ticket-') || c.name.startsWith('hightest-') || c.name.startsWith('lowtest-'));
    for (const [id, channel] of channels) {
      if (!channel.isTextBased()) continue;
      try {
        const messages = await channel.messages.fetch({ limit: 1 });
        const lastMsg = messages.first();
        const now = Date.now();
        const lastTime = lastMsg ? lastMsg.createdTimestamp : channel.createdTimestamp;
        if (now - lastTime > 172800000) {
          await performTicketClose(channel, 'Auto Close (48h Inactivity)', guild);
        }
      } catch (e) {
        console.error('Lỗi auto close ticket', e);
      }
    }
  }
}

async function handleTicketClose(interaction) {
  if (interaction.customId !== 'ticket_close') return;

  const guild = interaction.guild;
  const channel = interaction.channel;
  const member = interaction.member;
  
  const staffRole = guild.roles.cache.find(r => r.name === 'Ticket Staff');
  const isStaff = staffRole && member.roles.cache.has(staffRole.id);
  const isCreator = channel.name.includes(interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g, ''));

  if (!isStaff && !isCreator && !member.permissions.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({ content: '❌ Bạn không có quyền đóng ticket này!', ephemeral: true });
  }

  await interaction.reply({ content: '🔒 Đang đóng ticket và lưu transcript...' });
  
  try {
    await performTicketClose(channel, `<@${interaction.user.id}>`, guild);
  } catch (err) {
    console.error('Lỗi đóng ticket:', err);
    await interaction.editReply({ content: '❌ Đã xảy ra lỗi khi đóng ticket.' });
  }
}

async function handleHighTestSelect(interaction) {
  const mode = interaction.values[0];
  const user = interaction.user;
  const guild = interaction.guild;

  await interaction.deferReply({ ephemeral: true });

  try {
    let staffRole = guild.roles.cache.find(r => r.name === 'Ticket Staff');
    if (!staffRole) {
      staffRole = await guild.roles.create({ name: 'Ticket Staff', color: '#ff0000' });
    }

    let category = guild.channels.cache.find(c => c.name === '⚔️ HIGH TEST' && c.type === ChannelType.GuildCategory);
    if (!category) {
      category = await guild.channels.create({ name: '⚔️ HIGH TEST', type: ChannelType.GuildCategory });
    }

    const channelName = `hightest-${mode.toLowerCase()}-${user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, '');
    const existingChannel = guild.channels.cache.find(c => c.name === channelName && c.parentId === category.id);

    if (existingChannel) {
      return interaction.editReply(`❌ Bạn đã mở một ticket High Test cho mode này rồi: <#${existingChannel.id}>`);
    }

    const specificTesterRoleId = testerRoles[mode];

    const permissionOverwrites = [
      { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
      { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
      { id: staffRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageChannels] }
    ];

    if (specificTesterRoleId && guild.roles.cache.has(specificTesterRoleId)) {
      permissionOverwrites.push({
        id: specificTesterRoleId,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
      });
    }

    const channel = await guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      parent: category.id,
      permissionOverwrites
    });

    const welcomeEmbed = new EmbedBuilder()
      .setTitle(`⚔️ High Test: ${mode}`)
      .setColor('#FF0000')
      .setDescription(`Xin chào <@${user.id}>!\nBạn đã yêu cầu High Test mode **${mode}**.\nCác <@&${specificTesterRoleId || staffRole.id}> sẽ phản hồi và test bạn sớm nhất có thể.`)
      .setFooter({ text: 'Nhấn nút bên dưới để đóng & lưu transcript' });

    const closeBtnRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_close').setLabel('Đóng Ticket').setEmoji('🔒').setStyle(ButtonStyle.Danger)
    );

    await channel.send({
      content: `<@${user.id}> | <@&${staffRole.id}> ${specificTesterRoleId ? `| <@&${specificTesterRoleId}>` : ''}`,
      embeds: [welcomeEmbed],
      components: [closeBtnRow]
    });

    return interaction.editReply(`✅ Đã tạo ticket High Test thành công tại <#${channel.id}>`);
  } catch (err) {
    console.error('Lỗi tạo ticket high test:', err);
    return interaction.editReply('❌ Đã xảy ra lỗi khi tạo kênh ticket.');
  }
}


async function handleTicketAdd(interaction) {
  const userToAdd = interaction.options.getUser('user');
  const channel = interaction.channel;
  
  if (!channel.name.includes('ticket-') && !channel.name.includes('hightest-') && !channel.name.includes('lowtest-')) {
    return interaction.reply({ content: 'Lệnh này chỉ được dùng trong kênh Ticket!', ephemeral: true });
  }
  
  try {
    await channel.permissionOverwrites.create(userToAdd.id, {
      ViewChannel: true,
      SendMessages: true,
      ReadMessageHistory: true,
      AttachFiles: true
    });
    return interaction.reply({ content: '✅ Đã thêm <@' + userToAdd.id + '> vào ticket này!' });
  } catch (err) {
    console.error('Lỗi add user vào ticket:', err);
    return interaction.reply({ content: '❌ Có lỗi xảy ra khi thêm người dùng.', ephemeral: true });
  }
}

module.exports = {
  createTicketPanel,
  handleTicketButton,
  handleTicketClose,
  handleHighTestSelect,
  autoCloseTickets,
  handleTicketAdd
};
