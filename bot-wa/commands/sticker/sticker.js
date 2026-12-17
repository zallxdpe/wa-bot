import { makeSticker } from '../../lib/sticker.js'

const doSticker = async (m, sock, config, type) => {
  const buf = await m.downloadQuoted().catch(() => null) || (m.raw.message?.imageMessage ? await m.download() : null)
  if (!buf) return m.reply('Reply gambar/video/gif-nya dulu, atau kirim gambar dengan caption .s')
  const st = await makeSticker(buf, { pack: config.packname, author: config.author, type })
  await sock.sendMessage(m.chat, { sticker: st }, { quoted: m.raw })
}
export default {
  help: ['sticker', 's', 'sgif'], tags: 'sticker',
  command: /^(s(ticker)?(gif)?)$/i,
  use: 'reply/kirim gambar|video (max 10s)',
  run: async (m, { sock, config }) => doSticker(m, sock, config, m.command.endsWith('gif') ? 'full' : 'crop'),
}
