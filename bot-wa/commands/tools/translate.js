import { fetchJson } from '../../lib/func.js'
// Google Translate gratis via endpoint translate_a (tanpa key)
export default {
  help: ['translate', 'tr'], tags: 'tools', command: /^(translate|tr)$/i,
  use: 'tr <kode bahasa> <teks> | contoh: tr en aku jago', run: async (m) => {
    const lang = m.args[0], text = m.text.replace(m.args[0], '').trim()
    if (!lang || !text) return m.reply('Contoh: .tr en halo dunia')
    const d = await fetchJson(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(text)}`)
    m.reply(`🌐 ${d[0].map(v => v[0]).join('')}`)
  },
}
