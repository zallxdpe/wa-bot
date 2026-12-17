import { ytInfo, ytSearch, extractId } from '../../lib/youtube.js'
import { fetchBuffer } from '../../lib/func.js'

export const yts = {
  help: ['yts'], tags: 'downloader', command: /^(yts|ytsearch)$/i,
  use: 'yts <judul>', run: async (m) => {
    if (!m.text) return m.reply('Mau cari apa? Contoh: .yts lagu lama')
    const r = await ytSearch(m.text)
    if (!r.length) return m.reply('Nggak ketemu')
    m.reply(r.map((v, i) => `*${i + 1}. ${v.title}*\n${v.author} • ${v.duration} • ${v.views} views\nyoutu.be/${v.videoId}`).join('\n\n'))
  },
}

export const play = {
  help: ['play'], tags: 'downloader', command: /^play$/i,
  use: 'play <judul lagu>', run: async (m, { sock }) => {
    if (!m.text) return m.reply('Contoh: .play suara kartini')
    m.react('🔍')
    const s = await ytSearch(m.text)
    if (!s.length) return m.reply('Nggak ketemu')
    const v = s[0]
    m.reply(`🎵 *${v.title}*\n👤 ${v.author}\n⏱️ ${v.duration}\n\nSedang kirim audio...`)
    const info = await ytInfo(v.videoId)
    if (!info.audio) throw new Error('Link audio nggak tersedia, coba lagian')
    const buf = await fetchBuffer(info.audio.baseUrl)
    await sock.sendMessage(m.chat, { audio: buf, mimetype: 'audio/mp4', fileName: `${v.title}.m4a` }, { quoted: m.raw })
    m.react('✅')
  },
}

const dlAudio = {
  help: ['yta', 'ytmp3'], tags: 'downloader', command: /^(yta|ytmp3)$/i,
  use: 'yta <link yt>', run: async (m, { sock }) => {
    const id = extractId(m.text)
    if (!id) return m.reply('Masukkan link YouTube')
    const info = await ytInfo(id)
    const buf = await fetchBuffer(info.audio.baseUrl)
    await sock.sendMessage(m.chat, { audio: buf, mimetype: 'audio/mp4', fileName: `${info.title}.m4a` }, { quoted: m.raw })
  },
}
const dlVideo = {
  help: ['ytv', 'ytmp4'], tags: 'downloader', command: /^(ytv|ytmp4)$/i,
  use: 'ytv <link yt>', run: async (m, { sock }) => {
    const id = extractId(m.text)
    if (!id) return m.reply('Masukkan link YouTube')
    const info = await ytInfo(id)
    if (!info.video) throw new Error('Link video nggak tersedia')
    m.reply(`⏬ ${info.title} (${info.video.height || '720'}p)...`)
    const buf = await fetchBuffer(info.video.baseUrl)
    await sock.sendMessage(m.chat, { video: buf, caption: `*${info.title}*\n${info.author}` }, { quoted: m.raw })
  },
}
export { dlAudio, dlVideo }
