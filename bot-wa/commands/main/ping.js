export default {
  help: ['ping', 'runtime'],
  tags: 'main',
  command: /^(ping|p|runtime)$/i,
  run: async (m) => {
    const t = Date.now()
    await m.reply('⏳...')
    const os = await import('os')
    const used = process.memoryUsage()
    m.reply(`🏓 Latensi: ${Date.now() - t} ms\n⏱️ Uptime: ${Math.floor(process.uptime() / 60)} menit\n💾 RAM bot: ${(used.rss / 1024 / 1024).toFixed(1)} MB / ${(os.default.totalmem() / 1024 / 1024 / 1024).toFixed(1)} GB total\n⚙️ Node ${process.version}`)
  },
}
