import { hasYtDlp, ytdlpJson, ytdlpPick } from '../../lib/ytdlp.js'
import { fetchBuffer } from '../../lib/func.js'

// Instagram / Facebook / Twitter: backend yt-dlp kalau ada di server.
// Ini cara paling stabil tanpa API key (yt-dlp support semua platform).
const socialDl = (help, cmdRe, label) => ({
  help, tags: 'downloader', command: cmdRe, use: `${help[0]} <link>`,
  run: async (m, { sock }) => {
    if (!m.text) return m.reply(`Masukkan link ${label}`)
    if (!(await hasYtDlp())) return m.reply('⚠️ Fitur ini butuh *yt-dlp* terinstall di server.\nInstall: pip install yt-dlp\nLalu coba lagi.')
    const info = await ytdlpJson(m.text)
    const pick = ytdlpPick(info, 'video')
    const buf = await fetchBuffer(pick.url)
    await sock.sendMessage(m.chat, { video: buf, caption: `${info.title || label}` }, { quoted: m.raw })
  },
})
export const igdl = socialDl(['instagram', 'igdl', 'ig'], /^(instagram|igdl|ig)$/i, 'Instagram')
export const fbdl = socialDl(['facebook', 'fbdl', 'fb'], /^(facebook|fbdl|fb)$/i, 'Facebook')
export const twtdl = socialDl(['twitter', 'twtdl'], /^(twitter|twtdl)$/i, 'Twitter')
export const pinterest = socialDl(['pinterest', 'pin'], /^(pinterest|pin)$/i, 'Pinterest')
