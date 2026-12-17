export default {
  help: ['owner', 'script', 'donate'],
  tags: 'main',
  command: /^(owner|script|donate)$/i,
  run: async (m, { config }) => {
    if (m.command === 'owner') return m.reply(`☎️ Owner: wa.me/${config.owner[0].split('@')[0]}`)
    if (m.command === 'script') return m.reply('📜 Script: github.com/zallxdpe/wa-bot\nBase: @whiskeysockets/baileys (MIT)\nRingan, hemat RAM, jalan di Node 20-24')
    m.reply('☕ Donasi ke owner: wa.me/' + config.owner[0].split('@')[0])
  },
}
