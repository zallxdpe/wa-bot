// ===== Zall Bot - Bot WhatsApp Baileys, ringan & hemat RAM =====
import makeWASocket, { useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason, makeCacheableSignalKeyStore } from 'baileys'
import { Boom } from '@hapi/boom'
import fs from 'fs'
import pino from 'pino'
import qrcode from 'qrcode-terminal'
import config from './config.js'
import { buildCommands, runMessage } from './handler.js'

const logger = pino({ level: 'silent' }) // diam biar hemat RAM
const start = async () => {
  const { state, saveCreds } = await useMultiFileAuthState('./sessions')
  const { version } = await fetchLatestBaileysVersion()
  const sock = makeWASocket({
    version,
    logger,
    printQRInTerminal: false,
    browser: ['Ubuntu', 'Chrome', '20.0.04'],
    auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) },
    markOnlineOnConnect: false, // hemat resource
    syncFullHistory: false,
    connectTimeoutMs: 30000,
  })

  const commands = await buildCommands()
  console.log(`✔ ${commands.length} command termuat`)

  let pairingRequested = false
  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr && config.pairingCode && config.phoneNumber && !pairingRequested) {
      pairingRequested = true
      console.log(`→ meminta pairing code untuk ${config.phoneNumber}...`)
      sock.requestPairingCode(config.phoneNumber).then(code => console.log(`\n>> PAIRING CODE: ${code}\nBuka WhatsApp > Settings > Linked Devices > Link with phone number, masukkan code di atas.\n`))
    } else if (qr && !config.pairingCode) {
      qrcode.generate(qr, { small: true })
      console.log('Scan QR di atas (WhatsApp > Linked Devices)')
    }
    if (connection === 'open') console.log('✓ Bot terhubung ke WhatsApp!')
    if (connection === 'close') {
      const code = new Boom(lastDisconnect?.error)?.output?.statusCode
      if (code === DisconnectReason.loggedOut) {
        console.log('✗ Sesi logout. Hapus folder sessions/ lalu start ulang.')
        process.exit(1)
      }
      console.log('Koneksi terputus, reconnect 5 detik...')
      setTimeout(start, 5000)
    }
  })

  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('messages.upsert', async ({ type, messages }) => {
    if (type !== 'notify') return
    // heartbeat buat telegram-monitor (file terpisah, cuma buat monitoring)
    try { fs.writeFileSync(new URL('./heartbeat.json', import.meta.url), JSON.stringify({ waLastSeen: Date.now(), uptime: process.uptime() })) } catch {}
    await runMessage(sock, commands, { messages })
  })
  return sock
}
start().catch(e => { console.error(e); process.exit(1) })
