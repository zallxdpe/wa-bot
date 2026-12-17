import { fetchJson, fetchBuffer } from '../../lib/func.js'

// TikTok via api.tikwm.com (API publik gratis, versi no-watermark)
const tiktokResolve = async (url) => {
  const data = await fetchJson(`https://api.tikwm.com/?url=${encodeURIComponent(url)}&hd=1`)
  if (data.code !== 0) throw new Error(data.msg || 'Gagal resolve TikTok')
  return { video: data.data.hdplay || data.data.play, wm: data.data.wmplay, audio: data.data.music, title: data.data.title, author: data.data.author?.unique_id }
}

export const tiktok = {
  help: ['tiktok', 'tt', 'tiktokdl'], tags: 'downloader', command: /^(tiktok|tt|tiktokdl)$/i,
  use: 'tiktok <link>', run: async (m, { sock }) => {
    if (!/tiktok\.com/.test(m.text)) return m.reply('Masukkan link TikTok')
    const d = await tiktokResolve(m.text)
    m.reply(`⏬ @${d.author}\n${d.title || ''}\n\n(kirim video no-wm)`)
    const buf = await fetchBuffer(d.video)
    await sock.sendMessage(m.chat, { video: buf, caption: `${d.title || 'TikTok'}\n© @${d.author}` }, { quoted: m.raw })
    if (d.audio) { const a = await fetchBuffer(d.audio).catch(() => null); if (a) await sock.sendMessage(m.chat, { audio: a, mimetype: 'audio/mp4' }, { quoted: m.raw }) }
  },
}
export const tiktokmp3 = {
  help: ['tiktokmp3', 'ttaudio'], tags: 'downloader', command: /^(tiktokmp3|ttaudio)$/i,
  use: 'tiktokmp3 <link>', run: async (m, { sock }) => {
    const d = await tiktokResolve(m.text)
    const buf = await fetchBuffer(d.audio)
    await sock.sendMessage(m.chat, { audio: buf, mimetype: 'audio/mp4' }, { quoted: m.raw })
  },
}
