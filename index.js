// ══ Telegram Server Monitor — Liquid Glass Edition ══
// Setup: 1) bikin bot di @BotFather, ambil token. 2) TG_TOKEN=... TG_OWNER=<chatid> node index.js
// Perintah: monitor (/status /ps /watch /disk /exec), downloader (/dl /dlaudio /yt /info), converter (/toaudio /tosticker), tools (/qr /weather /tr /short /calc /time /net /webshot)
import { Bot } from 'grammy'
import os from 'os'
import fs from 'fs'
import { exec } from 'child_process'
import { card, glassPanel, chip, esc, OK, ALERT, WATCH, PING } from './ui.js'
import { registerFeatures, menuCard } from './features.js'

const TOKEN = process.env.TG_TOKEN
const OWNER = String(process.env.TG_OWNER || '')
if (!TOKEN) { console.error('✗ TG_TOKEN belum diset. Bikin bot di @BotFather dulu, lalu: TG_TOKEN=123:abc TG_OWNER=chatid node index.js'); process.exit(1) }
const bot = new Bot(TOKEN)
registerFeatures(bot)
const HTML = { parse_mode: 'HTML' }

const stateFile = process.env.STATE_FILE || './state.json'
let state = { watch: [] }
try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) } catch {}
const save = () => fs.writeFileSync(stateFile, JSON.stringify(state, null, 2))

const isOwner = (ctx) => OWNER && String(ctx.chat.id) === OWNER
const run = (cmd) => new Promise(res => exec(cmd, { timeout: 15000 }, (e, so, se) => res((so || '') + (se ? '\n' + se : ''))))
const kb = (rows) => ({ reply_markup: { keyboard: rows, resize_keyboard: true } })
const time = () => new Date().toLocaleString('id-ID', { hour12: false })

// ==== polling status watchlist tiap 30 detik ====
const statuses = new Map() // name -> alive(bool)
const exec_p = (cmd) => new Promise(res => exec(cmd, { timeout: 10000 }, (e, so, se) => res({ stdout: so || '', stderr: se || '' })))
setInterval(async () => {
  for (const name of state.watch) {
    const { stdout } = await exec_p(`pgrep -f "${name.replace(/"/g, '')}" | head -5`)
    const alive = stdout.trim().length > 0
    const prev = statuses.get(name)
    if (prev !== undefined && prev !== alive && OWNER) {
      const msg = alive
        ? chip(OK, 'PROSES HIDUP LAGI', `<b>${esc(name)}</b>\n<i>back online · ${time()}</i>`)
        : chip(ALERT, 'PROSES MATI', `<b>${esc(name)}</b>\n<i>down · ${time()}</i>`)
      bot.api.sendMessage(OWNER, msg, HTML).catch(() => {})
    }
    statuses.set(name, alive)
  }
}, 30000)

// ==== commands ====
bot.command('status', async (ctx) => {
  const total = os.totalmem(), free = os.freemem()
  const mem = process.memoryUsage()
  const disk = (await exec_p('df -h / | tail -1')).stdout.split(/\s+/)
  await ctx.reply(card('SERVER STATUS', [
    `⏱ Server up   <b>${Math.floor(os.uptime() / 3600)} jam</b>`,
    `🤖 Bot up      <b>${Math.floor(process.uptime() / 60)} menit</b>`,
    `💾 RAM         <b>${(free / 1e9).toFixed(2)}</b> / ${(total / 1e9).toFixed(2)} GB bebas`,
    `🧠 Bot         <b>${(mem.rss / 1e6).toFixed(1)} MB</b>`,
    `⚙️ CPU load    <b>${os.loadavg().map(v => v.toFixed(2)).join(' / ')}</b> · ${os.cpus().length} core`,
    `💿 Disk /      <b>${disk[2]}</b> dari ${disk[1]} (${disk[4]})`,
  ], { footer: 'liquid glass monitor' }), HTML)
})

bot.command('ps', async (ctx) => {
  const out = (await exec_p('ps aux --sort=-%mem | head -10')).stdout
  const watch = state.watch.map(n => `${statuses.get(n) === false ? '🔴' : '🟢'} <code>${esc(n)}</code>`).join('\n') || '<i>kosong — tambah pakai /watch</i>'
  await ctx.reply(
    card('WATCHLIST', [watch], { footer: '🟢 hidup · 🔴 mati' }) + '\n\n' + glassPanel('TOP PROCESSES', out), HTML)
})

bot.command('watch', async (ctx) => {
  if (!isOwner(ctx)) return ctx.reply(chip('🔒', 'KHUSUS OWNER', 'chat id kamu bukan owner'))
  const name = ctx.match?.trim()
  if (!name) return ctx.reply(card('WATCHLIST', [`contoh: <code>/watch pm2 wa-bot</code>`, '▸ pakai nama/nama proses yang unik'], {}), HTML)
  state.watch.push(name); save(); statuses.set(name, undefined)
  ctx.reply(card('WATCHING', [`▸ <code>${esc(name)}</code>`, '▸ alert otomatis kalau proses mati / hidup lagi'], { footer: 'dicek tiap 30 detik' }), HTML)
})
bot.command('unwatch', async (ctx) => {
  if (!isOwner(ctx)) return ctx.reply(chip('🔒', 'KHUSUS OWNER', 'chat id kamu bukan owner'))
  const name = ctx.match?.trim()
  state.watch = state.watch.filter(n => n !== name); save()
  ctx.reply(card('WATCHLIST UPDATED', [`▸ dihapus: <code>${esc(name)}</code>`], {}), HTML)
})
bot.command('disk', async (ctx) => ctx.reply(glassPanel('DISK USAGE', (await exec_p('df -h')).stdout), HTML))
bot.command('exec', async (ctx) => {
  if (!isOwner(ctx)) return ctx.reply(chip('🔒', 'KHUSUS OWNER', 'fitur ini cuma buat owner'))
  const cmd = ctx.match?.trim()
  if (!cmd) return ctx.reply(card('EXEC', [`contoh: <code>/exec pm2 list</code>`], {}), HTML)
  await ctx.reply(chip('⏳', 'MENJALANKAN', `<code>${esc(cmd)}</code>`), HTML)
  const out = (await exec_p(cmd)).stdout || '(kosong)'
  ctx.reply(glassPanel('OUTPUT', out.slice(0, 3500)), HTML)
})
bot.command('ping', async (ctx) => ctx.reply(chip(PING, 'PONG', `▸ latensi <b>${Date.now() - (ctx.message.date * 1000 + 1000)}ms</b>\n▸ host <code>${esc(os.hostname())}</code>`), HTML))
bot.command('help', (ctx) => ctx.reply(card('TELEGRAM MONITOR', [
  '▸ monitor: /status /ps /watch /disk /exec /ping',
  '▸ downloader: /dl /dlaudio /yt /info',
  '▸ converter: /toaudio /tosticker (reply media)',
  '▸ tools: /qr /webshot /weather /tr /short /calc /time /net',
  '▸ /features — daftar lengkap + contoh',
], { footer: 'v1 · liquid glass' }), { parse_mode: 'HTML', ...kb([['/status', '/features'], ['/help', '/ping']]) }))

// welcome saat /start
bot.command('start', (ctx) => ctx.reply(menuCard('GLASS MONITOR · WELCOME'), { parse_mode: 'HTML', ...kb([['/status', '/features'], ['/help', '/ping']]) }))
bot.command('menu', (ctx) => ctx.reply(menuCard('MENU'), HTML))

bot.start()
console.log('✓ Telegram monitor jalan (liquid glass edition, v1)')
