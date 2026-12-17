import { makeSticker } from '../../lib/sticker.js'
export const take = {
  help: ['take', 'steal'], tags: 'sticker', command: /^(take|steal)$/i,
  use: 'reply sticker | take <pack>|<author>', run: async (m, { sock, config }) => {
    const buf = await m.downloadQuoted()
    if (!buf) return m.reply('Reply sticker-nya!')
    const [pack, author] = m.text.split('|')
    const st = await makeSticker(buf, { pack: pack || config.packname, author: author || config.author })
    await sock.sendMessage(m.chat, { sticker: st }, { quoted: m.raw })
  },
}
