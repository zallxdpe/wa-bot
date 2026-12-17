export default {
  help: ['calc', 'hitung'], tags: 'tools', command: /^(calc|hitung)$/i,
  use: 'calc 12*(3+4)', run: async (m) => {
    if (!m.text) return m.reply('Masukkan angkanya')
    if (/[^0-9+\-*/().%\s^]/.test(m.text)) return m.reply('Cuma angka dan operator ya')
    // evaluasi aman: ganti ^ jadi pangkat, tanpa akses global
    const r = Function('"use strict"; return (' + m.text.replace(/\^/g, '**') + ')')()
    m.reply(`🧮 ${m.text} = ${r}`)
  },
}
