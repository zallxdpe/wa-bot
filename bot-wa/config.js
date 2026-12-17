// ==== KONFIGURASI UTAMA ====
// Semua bisa dioverride lewat environment variable (recommended buat VPS)
const owner = (process.env.WA_OWNER || '628xxxxxxxxxx') // nomor HP kamu, format internasional tanpa +/spasi
export default {
  owner: owner.split(',').map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net'),
  botName: process.env.WA_BOTNAME || 'Zall Bot',
  packname: process.env.WA_PACK || 'Zall Sticker',
  author: process.env.WA_AUTHOR || 'zallxdpe',
  prefix: (process.env.WA_PREFIX || '.').split(','), // bisa lebih dari 1, mis: .,#,!
  pairingCode: (process.env.WA_PAIRING || 'true') === 'true', // true = login pakai pairing code (bagus buat VPS tanpa screen)
  phoneNumber: process.env.WA_PHONE || '', // nomor HP buat pairing code, isi di .env kalau mau
  timezone: 'Asia/Jakarta',
  // heartbeat file yang dibaca telegram-monitor buat cek WA bot masih hidup
  heartbeatFile: process.env.HEARTBEAT_FILE || '../telegram-monitor/state.json',
}
