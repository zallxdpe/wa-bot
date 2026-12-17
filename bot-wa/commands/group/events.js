// Event handler welcome/goodbye + antilink auto-kick (dipasang di index utama)
import { db } from '../../db.js'
const LINK_RE = /https?:\/\/\S+\.\S+|chat\.whatsapp\.com/i
export const onGroupUpdate = async (sock, update) => {
  const { id, participants, action } = update
  if (!participants?.length) return
  if (action === 'add' && db.get('welcome_' + id)) {
    for (const p of participants) await sock.sendMessage(id, { text: `👋 Selamat datang @${p.split('@')[0]}!`, mentions: [p] })
  }
  if (action === 'remove' && db.get('welcome_' + id)) {
    for (const p of participants) await sock.sendMessage(id, { text: `🖐️ @${p.split('@')[0]} keluar group`, mentions: [p] })
  }
}
export const checkAntilink = async (sock, m, chat, sender, text, isBotAdmin, isAdmin) => {
  if (!db.get('antilink_' + chat)) return false
  if (isAdmin) return false
  if (LINK_RE.test(text)) {
    await sock.sendMessage(chat, { text: `🔗 Link terdeteksi, @${sender.split('@')[0]} auto kick!`, mentions: [sender] })
    await sock.groupParticipantsUpdate(chat, [sender], 'remove').catch(() => {})
    return true
  }
  return false
}
