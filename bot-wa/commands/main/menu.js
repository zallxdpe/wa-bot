export default {
  help: ['menu', 'help', '?'],
  tags: 'main',
  command: /^(menu|help|\?)$/i,
  use: 'menu <kategori> | kosong = semua',
  run: async (m, { commands, config }) => {
    const cats = {}
    for (const c of commands) (cats[c.tags] ||= []).push(...(c.help || []))
    const arg = (m.args[0] || '').toLowerCase()
    let txt = `*${config.botName}*\nTotal: ${commands.reduce((a, c) => a + (c.help || []).length, 0)} perintah\n`
    if (arg && cats[arg]) {
      txt += `\n*Kategori ${arg}:*\n`
      txt += cats[arg].map(v => `• ${m.prefix}${v}`).join('\n')
    } else {
      txt += '\nKategori: ' + Object.keys(cats).map(v => `_${v}_`).join(', ') + '\n\nKetik *' + m.prefix + 'menu <kategori>* buat lihat detail'
    }
    m.reply(txt)
  },
}
