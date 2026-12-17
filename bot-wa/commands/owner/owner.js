const guard = (m) => m.isOwner ? null : '❌ Khusus owner'
export const bc = {
  help: ['bc', 'broadcast'], tags: 'owner', command: /^(bc|broadcast)$/i, use: 'bc <teks>',
  run: async (m, { sock }) => {
    const err = guard(m); if (err) return m.reply(err)
    const chats = await sock.groupFetchAllParticipating()
    const ids = Object.keys(chats)
    m.reply(`📡 Broadcast ke ${ids.length} group...`)
    for (const id of ids) { await sock.sendMessage(id, { text: `📢 *Broadcast*\n\n${m.text}` }); await new Promise(r => setTimeout(r, 2000)) } // delay biar aman dari spam detection
    m.reply('✅ Selesai broadcast')
  },
}
export const join = {
  help: ['join'], tags: 'owner', command: /^join$/i, use: 'join <link group>',
  run: async (m, { sock }) => {
    const err = guard(m); if (err) return m.reply(err)
    const code = m.text.match(/chat\.whatsapp\.com\/invite\/([A-Za-z0-9]+)/)?.[1]
    if (!code) return m.reply('Masukkan link invite-nya')
    await sock.groupAcceptInvite(code)
    m.reply('✅ Bot udah join')
  },
}
export const leave = {
  help: ['leave', 'out'], tags: 'owner', command: /^(leave|out)$/i,
  run: async (m, { sock }) => {
    const err = guard(m); if (err) return m.reply(err)
    await sock.groupLeave(m.chat)
  },
}
export const block = {
  help: ['block', 'unblock'], tags: 'owner', command: /^(block|unblock)$/i, use: 'block @user',
  run: async (m, { sock }) => {
    const err = guard(m); if (err) return m.reply(err)
    const t = m.mentions[0] || m.quoted?.sender
    if (!t) return m.reply('Tag/reply orangnya')
    await sock.updateBlockStatus(t, m.command === 'block' ? 'block' : 'unblock')
    m.reply('✅ done')
  },
}
export const selfpublic = {
  help: ['self', 'public'], tags: 'owner', command: /^(self|public)$/i,
  run: async (m, { db }) => {
    const err = guard(m); if (err) return m.reply(err)
    db.set('mode', m.command)
    m.reply(`✅ Mode: ${m.command} (bot ${m.command === 'self' ? 'cuma jawab owner' : 'jawab semua orang'})`)
  },
}
export const restart = {
  help: ['restart'], tags: 'owner', command: /^restart$/i,
  run: async (m) => {
    const err = guard(m); if (err) return m.reply(err)
    m.reply('♻️ Restarting...')
    setTimeout(() => process.exit(0), 2000) // pm2/systemd otomatis nyalain lagi
  },
}
