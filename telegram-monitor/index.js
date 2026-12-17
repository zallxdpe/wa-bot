// ===== Telegram Server Monitor - ringan, nol config ribet =====
// Setup: 1) bikin bot di @BotFather, ambil token. 2) export TG_TOKEN=... TG_OWNER=<chatid kamu>
// Fitur: /status /watch /unwatch /ps /disk /exec /help, auto-notifikasi kalau proses mati/hidup lagi
import { Bot } from 'grammy'
import os from 'os'
import fs from 'fs'
import { exec } from 'child_process'

const TOKEN = process.env.TG_TOKEN
const OWNER = String(process.env.TG_OWNER || '')
if (!TOKEN) { console.error('✗ TG_TOKEN belum diset. Bikin bot di @BotFather dulu, lalu: TG_TOKEN=123:abc TG_OWNER=chatid node index.js'); process.exit(1) }
const bot = new Bot(TOKEN)

const stateFile = process.env.STATE_FILE || './state.json'
let state = { watch: [] }
try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) } catch {}
const save = () => fs.writeFileSync(stateFile, JSON.stringify(state, null, 2))

const isOwner = (ctx) => OWNER && String(ctx.chat.id) === OWNER
const run = (cmd) => new Promise(res => exec(cmd, { timeout: 15000 }, (e, so, se) => res((so || '') + (se ? '\n' + se : ''))))
const kb = (rows) => ({ reply_markup: { keyboard: rows, resize_keyboard: true } })

// ==== cek proses tiap 30 detik ====
const statuses = new Map() // name -> alive(bool)
setInterval(async () => {
  for (const name of state.watch) {
    const { stdout } = await exec_p(`pgrep -f "${name}" | head -5`)
    const alive = stdout.trim().length > 0
    const prev = statuses.get(name)
    if (prev !== undefined && prev !== alive) {
      const msg = alive ? `✅ *${name}* hidup lagi` : `🚨 *${name}* MATI!\nWaktu: ${new Date().toLocaleString('id-ID')}`
      if (OWNER) bot.api.sendMessage(OWNER, msg, { parse_mode: 'Markdown' }).catch(() => {})
    }
    statuses.set(name, alive)
  }
  // heartbeat WA bot (bot-wa nulis state.json tiap ada pesan masuk)
  try {
    const hb = JSON.parse(fs.readFileSync(process.env.HEARTBEAT_FILE || '../bot-wa/heartbeat.json', 'utf8'))
    const stale = Date.now() - hb.waLastSeen > 15 * 60 * 1000
    if (stale && !state.waAlerted && OWNER) {
      state.waAlerted = true; save()
      bot.api.sendMessage(OWNER, '🚨 Bot WA nggak kirim heartbeat 15 menit terakhir, cek server!').catch(() => {})
    } else if (!stale && state.waAlerted) {
      state.waAlerted = false; save()
      bot.api.sendMessage(OWNER, '✅ Bot WA heartbeat normal lagi').catch(() => {})
    }
  } catch {}
}, 30000)
const exec_p = (cmd) => new Promise(res => exec(cmd, { timeout: 10000 }, (e, so, se) => res({ stdout: so || '', stderr: se || '' })))

// ==== commands ====
bot.command('status', async (ctx) => {
  const total = os.totalmem(), free = os.freemem()
  const mem = process.memoryUsage()
  const disk = (await exec_p('df -h / | tail -1')).stdout.split(/\s+/)
  await ctx.reply(
`📊 *STATUS SERVER*
⏱️ Uptime server: ${Math.floor(os.uptime() / 3600)} jam
🤖 Uptime bot: ${Math.floor(process.uptime() / 60)} menit
💾 RAM: ${(free / 1e9).toFixed(2)} GB free / ${(total / 1e9).toFixed(2)} GB (${(100 - free / total * 100).toFixed(0)}% dipakai)
🧠 RAM bot: ${(mem.rss / 1e6).toFixed(1)} MB
⚙️ CPU load: ${os.loadavg().map(v => v.toFixed(2)).join(' / ')} (${os.cpus().length} core)
💿 Disk /: ${disk[2]} dari ${disk[1]} terpakai (${disk[4]})`, { parse_mode: 'Markdown' })
})

bot.command('ps', async (ctx) => {
  const out = (await exec_p('ps aux --sort=-%mem | head -10')).stdout
  const watch = state.watch.map(n => `${statuses.get(n) === false ? '🔴' : '🟢'} ${n}`).join('\n') || '_(kosong, pakai /watch)_'
  await ctx.reply(`*Watchlist:*\n${watch}\n\n*Proses teratas:*\n\`\`\`\n${out}\n\`\`\``, { parse_mode: 'Markdown' })
})

bot.command('watch', async (ctx) => {
  if (!isOwner(ctx)) return
  const name = ctx.match?.trim()
  if (!name) return ctx.reply('Contoh: /watch node /home/vps/wa-bot/index.js')
  state.watch.push(name); save(); statuses.set(name, undefined)
  ctx.reply(`👀 Sekarang memantau: ${name}\nAku kabarin kalau prosesnya mati/hidup lagi.`)
})
bot.command('unwatch', async (ctx) => {
  if (!isOwner(ctx)) return
  const name = ctx.match?.trim()
  state.watch = state.watch.filter(n => n !== name); save()
  ctx.reply('✅ dihapus dari watchlist')
})
bot.command('disk', async (ctx) => ctx.reply(`\`\`\`\n${(await exec_p('df -h')).stdout}\n\`\`\``, { parse_mode: 'Markdown' }))
bot.command('exec', async (ctx) => {
  if (!isOwner(ctx)) return ctx.reply('❌ khusus owner')
  const cmd = ctx.match?.trim()
  if (!cmd) return ctx.reply('Contoh: /exec pm2 list')
  await ctx.reply('⏳...')
  ctx.reply(`\`\`\`\n${((await exec_p(cmd)).stdout || '(kosong)').slice(0, 3500)}\n\`\`\``, { parse_mode: 'Markdown' })
})
bot.command('ping', async (ctx) => ctx.reply(`🏓 Pong! ${Date.now() - (ctx.message.date * 1000 + 1000)}ms\nBot jalan di ${os.hostname()}`))
bot.command('help', (ctx) => ctx.reply(
`🛠️ *Telegram Server Monitor*
/status - RAM, CPU, disk, uptime
/ps - proses berat + watchlist
/watch <nama proses> - pantau, auto alert kalau mati
/unwatch <nama proses>
/disk - detail disk
/exec <cmd> - jalankan command di server (owner only)
/ping - cek latensi
/help - ini
⏰ Auto-notif kalau proses yang di-watch mati, dan kalau bot WA berhenti heartbeat.`, { parse_mode: 'Markdown', ...kb([['/status', '/ps'], ['/help', '/ping']]) }))

bot.start()
console.log('✓ Telegram monitor jalan')
