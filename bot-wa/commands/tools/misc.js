import { fetchBuffer } from '../../lib/func.js'

export const qrcode = {
  help: ['qrcode', 'qr'], tags: 'tools', command: /^(qrcode|qr)$/i,
  use: 'qr <teks/link>', run: async (m, { sock }) => {
    if (!m.text) return m.reply('Mau jadi QR apa?')
    const buf = await fetchBuffer(`https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(m.text)}`)
    await sock.sendMessage(m.chat, { image: buf, caption: '✅ QR-nya' }, { quoted: m.raw })
  },
}
export const shortlink = {
  help: ['shortlink', 'short'], tags: 'tools', command: /^(shortlink|short)$/i,
  use: 'short <link>', run: async (m) => {
    const res = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(m.text)}`)
    if (!res.ok) throw new Error('Gagal memperpendek link')
    m.reply(`🔗 ${await res.text()}`)
  },
}
export const ss = {
  help: ['ss', 'webshot'], tags: 'tools', command: /^(ss|webshot)$/i,
  use: 'ss <link website>', run: async (m, { sock }) => {
    if (!/^https?:\/\//.test(m.text)) return m.reply('Masukkan link website')
    const buf = await fetchBuffer(`https://image.thum.io/get/width/1280/crop/900/${m.text}`)
    await sock.sendMessage(m.chat, { image: buf, caption: '📸 Screenshot ' + m.text }, { quoted: m.raw })
  },
}
export const readmore = {
  help: ['readmore'], tags: 'tools', command: /^readmore$/i,
  use: 'readmore teks1|teks2', run: async (m) => {
    const [a, b = ''] = m.text.split('|')
    m.reply(`${a || ''}\n${'ૢ'.repeat(200)}\n${b}`)
  },
}
export const time = {
  help: ['time', 'jam'], tags: 'tools', command: /^(time|jam)$/i,
  use: 'time <zona, default Asia/Jakarta>', run: async (m) => {
    const tz = m.text || 'Asia/Jakarta'
    const t = new Date().toLocaleString('id-ID', { timeZone: tz, dateStyle: 'full', timeStyle: 'medium' })
    m.reply(`🕐 ${tz}: ${t}`)
  },
}
export const style = {
  help: ['style', 'font'], tags: 'tools', command: /^(style|font)$/i,
  use: 'style <teks>', run: async (m) => {
    const { style } = await import('../../lib/func.js')
    m.reply('✍️ ' + style(m.text))
  },
}
const QUOTES = ['Berhenti sebelum menyesal, jalan sebelum menyerang.', 'Cupu bukan alasan buat berhenti.', 'Skuy kerja dulu, gaya belakangan.', 'Yang penting jalan, santai aja.', 'Kegagalan itu data, bukan identitas.', 'Santuy tapi niat.']
export const quotes = {
  help: ['quotes', 'fakta'], tags: 'tools', command: /^(quotes|fakta)$/i,
  run: async (m) => m.reply('💬 ' + QUOTES[Math.floor(Math.random() * QUOTES.length)]),
}
