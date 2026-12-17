// Group admin tools
const need = (m, admin = true, botAdmin = true) => {
  if (!m.isGroup) return 'Khusus di dalam group'
  if (admin && !m.isAdmin) return 'Kamu bukan admin'
  if (botAdmin && !m.isBotAdmin) return 'Jadiin bot admin dulu'
  return null
}
const target = (m) => {
  if (m.mentions[0]) return m.mentions[0]
  if (m.quoted?.sender) return m.quoted.sender
  return null
}

export const kick = {
  help: ['kick'], tags: 'group', command: /^kick$/i, use: 'kick @user / reply',
  run: async (m, { sock }) => {
    const err = need(m); if (err) return m.reply(err)
    const t = target(m); if (!t) return m.reply('Tag atau reply orangnya')
    await sock.groupParticipantsUpdate(m.chat, [t], 'remove')
    m.reply('✅ sudah dikeluarin')
  },
}
export const add = {
  help: ['add'], tags: 'group', command: /^add$/i, use: 'add 62xxxx',
  run: async (m, { sock }) => {
    const err = need(m); if (err) return m.reply(err)
    const num = (m.args[0] || '').replace(/[^0-9]/g, '')
    if (!num) return m.reply('Masukkan nomornya, contoh: .add 6281234567890')
    await sock.groupParticipantsUpdate(m.chat, [num + '@s.whatsapp.net'], 'add')
    m.reply('✅ diinvite/add')
  },
}
export const promote = {
  help: ['promote'], tags: 'group', command: /^promote$/i, use: 'promote @user',
  run: async (m, { sock }) => { const err = need(m); if (err) return m.reply(err); const t = target(m); if (!t) return m.reply('Tag/reply orangnya'); await sock.groupParticipantsUpdate(m.chat, [t], 'promote'); m.reply('✅ jadi admin') },
}
export const demote = {
  help: ['demote'], tags: 'group', command: /^demote$/i, use: 'demote @user',
  run: async (m, { sock }) => { const err = need(m); if (err) return m.reply(err); const t = target(m); if (!t) return m.reply('Tag/reply orangnya'); await sock.groupParticipantsUpdate(m.chat, [t], 'demote'); m.reply('✅ adminnya dicabut') },
}
export const del = {
  help: ['delete', 'del'], tags: 'group', command: /^(delete|del)$/i, use: 'reply pesan bot',
  run: async (m, { sock }) => {
    if (!m.quoted?.message) return m.reply('Reply pesan yang mau dihapus')
    await sock.sendMessage(m.chat, { delete: { remoteJid: m.chat, fromMe: m.quoted.sender === sock.user?.id, id: m.raw.message.extendedTextMessage.contextInfo.stanzaId, participant: m.quoted.sender } })
  },
}
export const hidetag = {
  help: ['hidetag'], tags: 'group', command: /^hidetag$/i, use: 'hidetag <teks>',
  run: async (m, { sock }) => {
    const err = need(m, true, false); if (err) return m.reply(err)
    const meta = await sock.groupMetadata(m.chat)
    await sock.sendMessage(m.chat, { text: m.text || '', mentions: meta.participants.map(p => p.id) }, { quoted: m.raw })
  },
}
export const totag = {
  help: ['totag'], tags: 'group', command: /^totag$/i, use: 'reply pesan + totag',
  run: async (m, { sock }) => {
    const err = need(m, true, false); if (err) return m.reply(err)
    if (!m.quoted?.message) return m.reply('Reply pesan yang mau ditoag')
    const meta = await sock.groupMetadata(m.chat)
    const q = m.quoted.message
    await sock.sendMessage(m.chat, { ...q, mentions: meta.participants.map(p => p.id) }, { quoted: m.raw })
  },
}
