import { db } from '../../db.js'
const LINK_RE = /(chat\.whatsapp\.com|https?:\/\/\S+\.\S+)/i
export const antilink = {
  help: ['antilink'], tags: 'group', command: /^antilink$/i, use: 'antilink on/off',
  run: async (m, { sock }) => {
    if (!m.isGroup || !m.isAdmin) return m.reply('Khusus admin di group')
    const arg = m.args[0]?.toLowerCase()
    if (arg === 'on') { db.set('antilink_' + m.chat, true); m.reply('✅ Antilink ON, yang share link auto kick') }
    else if (arg === 'off') { db.set('antilink_' + m.chat, false); m.reply('✅ Antilink OFF') }
    else m.reply('Status: ' + (db.get('antilink_' + m.chat) ? 'ON' : 'OFF'))
  },
}
export const welcome = {
  help: ['welcome'], tags: 'group', command: /^welcome$/i, use: 'welcome on/off',
  run: async (m) => {
    if (!m.isGroup || !m.isAdmin) return m.reply('Khusus admin di group')
    const arg = m.args[0]?.toLowerCase()
    if (arg === 'on') { db.set('welcome_' + m.chat, true); m.reply('✅ Welcome ON') }
    else if (arg === 'off') { db.set('welcome_' + m.chat, false); m.reply('✅ Welcome OFF') }
    else m.reply('Status: ' + (db.get('welcome_' + m.chat) ? 'ON' : 'OFF'))
  },
}
export const groupInfo = {
  help: ['linkgc', 'revoke', 'group', 'setname', 'setdesc'], tags: 'group',
  command: /^(linkgc|revoke|group|setname|setdesc)$/i, use: 'lihat use di menu group',
  run: async (m, { sock }) => {
    if (!m.isGroup) return m.reply('Khusus group')
    if (['linkgc', 'revoke'].includes(m.command) && !m.isAdmin) return m.reply('Khusus admin')
    if (m.command === 'linkgc') { const code = await sock.groupInviteCode(m.chat); return m.reply(`https://chat.whatsapp.com/${code}`) }
    if (m.command === 'revoke') { await sock.groupRevokeInvite(m.chat); return m.reply('✅ Link group baru dibuat') }
    if (!m.isAdmin) return m.reply('Khusus admin')
    if (m.command === 'group') {
      const setting = m.args[0]?.toLowerCase()
      if (setting === 'open' || setting === 'close') { await sock.groupSettingUpdate(m.chat, setting === 'open' ? 'not_announcement' : 'announcement'); return m.reply('✅ Group di' + (setting === 'open' ? 'buka' : 'tutup')) }
      return m.reply('Contoh: .group open / .group close')
    }
    if (m.command === 'setname') { if (!m.text) return m.reply('Masukkan nama baru'); await sock.groupUpdateSubject(m.chat, m.text); return m.reply('✅ Nama group diganti') }
    if (m.command === 'setdesc') { if (!m.text) return m.reply('Masukkan deskripsi baru'); await sock.groupUpdateDescription(m.chat, m.text); return m.reply('✅ Deskripsi diganti') }
  },
}
export const poll = {
  help: ['poll'], tags: 'group', command: /^poll$/i, use: 'poll pertanyaan | opsi1 | opsi2',
  run: async (m, { sock }) => {
    const [title, ...opts] = m.text.split('|').map(v => v.trim())
    if (!title || opts.length < 2) return m.reply('Contoh: .poll Makan apa? | ayam | bakso')
    await sock.sendMessage(m.chat, { poll: { name: title, values: opts, selectableCount: 1 } }, { quoted: m.raw })
  },
}
