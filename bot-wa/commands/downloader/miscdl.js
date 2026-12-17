import { fetchBuffer } from '../../lib/func.js'

export const mediafire = {
  help: ['mediafire', 'mf'], tags: 'downloader', command: /^(mediafire|mf)$/i,
  use: 'mediafire <link>', run: async (m, { sock }) => {
    if (!/mediafire\.com/.test(m.text)) return m.reply('Masukkan link mediafire')
    // scrap direct link dari halaman (tanpa API, cuma fetch HTML)
    const res = await fetch(m.text.split('?')[0], { headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10) Chrome/124' } })
    const html = await res.text()
    const link = html.match(/https?:\/\/download\d+\.mediafire\.com\/[^"']+/)?.[0]
    if (!link) throw new Error('Link download nggak ketemu (file mungkin dihapus/private)')
    const name = decodeURIComponent(link.split('/').pop())
    m.reply(`⏬ ${name}\nSedang diunduh...`)
    const buf = await fetchBuffer(link)
    await sock.sendMessage(m.chat, { document: buf, fileName: name, mimetype: 'application/octet-stream' }, { quoted: m.raw })
  },
}
export const gitclone = {
  help: ['gitclone'], tags: 'downloader', command: /^gitclone$/i,
  use: 'gitclone <link repo>', run: async (m, { sock }) => {
    if (!/github\.com/.test(m.text)) return m.reply('Masukkan link repo GitHub')
    const base = m.text.replace(/\.git$/, '')
    const buf = await fetchBuffer(base + '/archive/refs/heads/main.zip').catch(() => fetchBuffer(base + '/archive/refs/heads/master.zip'))
    await sock.sendMessage(m.chat, { document: buf, fileName: base.split('/').pop() + '.zip', mimetype: 'application/zip' }, { quoted: m.raw })
  },
}
