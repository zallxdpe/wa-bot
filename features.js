// ══ Fitur media & tools (semua pakai Liquid Glass UI) ══
import fs from 'fs'
import { InputFile } from 'grammy'
import { execFile } from 'child_process'
import { card, glassPanel, chip, OK, esc } from './ui.js'
import { hasYtDlp, probe, download, infoLines, ytSearch } from './dl.js'

const ff = (args, timeout = 120000) => new Promise((res, rej) =>
  execFile('ffmpeg', args, { timeout }, (e, so, se) => e ? rej(new Error(se?.split('\n').slice(-3).join(' ') || e.message)) : res(true)))
const hasFfmpeg = () => new Promise(res => execFile('ffmpeg', ['-version'], { timeout: 10000 }, e => res(!e)))

// ambil media yang di-reply lewat Bot API (limit Telegram: 20MB)
const getRepliedFile = async (ctx) => {
  const msg = ctx.message.reply_to_message
  const media = msg && (msg.video || msg.animation || msg.video_note || msg.audio || msg.voice || msg.document || msg.photo?.slice(-1)[0])
  if (!media) return null
  const file = await ctx.api.getFile(media.file_id)
  const res = await fetch(`https://api.telegram.org/file/bot${process.env.TG_TOKEN}/${file.file_path}`)
  if (!res.ok) throw new Error('Gagal ambil file dari Telegram')
  return { buf: Buffer.from(await res.arrayBuffer()), kind: msg.video || msg.animation || msg.video_note ? 'video' : 'audio', name: file.file_path.split('/').pop() }
}

// menu lengkap semua fitur, per kategori (dipakai /start, /menu, /features)
export const menuCard = (title = 'SEMUA FITUR') => card(title, [
  '<b>◈ DOWNLOADER</b> <i>(butuh yt-dlp)</i>',
  '▸ <code>/dl</code> url — unduh video (YT/TikTok/IG/FB/Twitter/dll)',
  '▸ <code>/dlaudio</code> url — unduh jadi MP3',
  '▸ <code>/yt</code> query — cari YouTube',
  '▸ <code>/info</code> url — metadata tanpa unduh',
  '',
  '<b>◈ CONVERTER</b> <i>(reply media di chat ini)</i>',
  '▸ <code>/toaudio</code> — video/voice → MP3',
  '▸ <code>/tosticker</code> — foto → sticker .webp',
  '',
  '<b>◈ TOOLS</b>',
  '▸ <code>/qr</code> teks · <code>/webshot</code> url · <code>/weather</code> kota',
  '▸ <code>/tr</code> lang teks · <code>/short</code> url · <code>/calc</code> expr',
  '▸ <code>/time</code> tz · <code>/net</code> — IP + speed test',
  '',
  '<b>◈ MONITOR</b>',
  '▸ <code>/status</code> — RAM · CPU · disk · uptime',
  '▸ <code>/ps</code> — proses teratas + watchlist',
  '▸ <code>/watch</code> proses — pantau, auto-alert mati/hidup',
  '▸ <code>/unwatch</code> proses · <code>/disk</code> · <code>/ping</code>',
  '▸ <code>/exec</code> cmd — jalankan command (owner)',
], { expandable: true, footer: 'v1 · liquid glass' })

export const registerFeatures = (bot) => {
  const HTML = { parse_mode: 'HTML' }
  const ownerOnly = (ctx) => process.env.TG_OWNER && String(ctx.chat.id) === process.env.TG_OWNER
  const tmp = (buf, ext) => { const p = `/tmp/tgf-${Date.now()}.${ext}`; fs.writeFileSync(p, buf); return p }

  // ── DOWNLOADER ──
  const runDl = async (ctx, url) => {
    if (!url) return ctx.reply(card('DOWNLOADER', ['▸ contoh: <code>/dl https://...link video...</code>', '▸ dukungan: YouTube · TikTok · Instagram · Facebook · Twitter · dll (yt-dlp)'], {}), HTML)
    if (!(await hasYtDlp())) return ctx.reply(chip('⚠️', 'YT-DLP BELUM TERINSTALL', 'install dulu di server: <code>pip install yt-dlp</code>'), HTML)
    await ctx.reply(chip('⏳', 'PROSES', `▸ probe metadata\n<code>${esc(url)}</code>`), HTML)
    let d
    try { d = await probe(url) } catch (e) { return ctx.reply(chip('🚫', 'GAGAL PROBE', esc(e.message)), HTML) }
    const size = d.filesize || d.filesize_approx || 0
    const maxMb = +(process.env.MAX_DL_MB || 45)
    await ctx.reply(card('INFO', infoLines(d), { footer: `maks upload: ${maxMb} MB (limit Bot API)` }), HTML)
    if (size > maxMb * 1e6) return ctx.reply(chip('⚠️', 'FILE KEGEDEAN', `▸ ${humanSize(size)} > ${maxMb} MB\n▸ coba <code>/dlaudio</code> buat ambil audionya aja`), HTML)
    try {
      const { file, ext } = await download(url, { maxMb })
      await ctx.replyWithVideo(new InputFile(file), { caption: `◈ ${esc(d.title)}\n<i>via yt-dlp · ${ext}</i>`, parse_mode: 'HTML' })
    } catch (e) { ctx.reply(chip('🚫', 'GAGAL UNDUH', esc(e.message)), HTML) }
    finally { fs.readdirSync('/tmp').filter(f => f.startsWith('tg-dl-')).forEach(f => fs.unlinkSync('/tmp/' + f)) }
  }
  bot.command('dl', async (ctx) => runDl(ctx, ctx.match?.trim()))

  bot.command('dlaudio', async (ctx) => {
    const url = ctx.match?.trim()
    if (!url) return ctx.reply(card('VIDEO KE AUDIO', ['▸ contoh: <code>/dlaudio https://...link...</code>', '▸ hasil: mp3 langsung ke chat ini'], {}), HTML)
    if (!(await hasYtDlp())) return ctx.reply(chip('⚠️', 'YT-DLP BELUM TERINSTALL', 'install dulu: <code>pip install yt-dlp</code>'), HTML)
    if (!(await hasFfmpeg())) return ctx.reply(chip('⚠️', 'FFMPEG BELUM ADA', 'install: <code>apt install ffmpeg</code>'), HTML)
    await ctx.reply(chip('⏳', 'PROSES', '▸ unduh audio + convert ke mp3'), HTML)
    try {
      const d2 = await probe(url)
      const { file } = await download(url, { audio: true })
      await ctx.replyWithAudio(new InputFile(file), { title: (d2?.title || 'audio').slice(0, 60), performer: 'Glass Monitor', parse_mode: 'HTML' })
    } catch (e) { ctx.reply(chip('🚫', 'GAGAL', esc(e.message)), HTML) }
    finally { fs.readdirSync('/tmp').filter(f => f.startsWith('tg-dl-')).forEach(f => fs.unlinkSync('/tmp/' + f)) }
  })
  bot.use((ctx, next) => { d = null; return next() })
  bot.command('yt', async (ctx) => {
    const q = ctx.match?.trim()
    if (!q) return ctx.reply(card('YOUTUBE SEARCH', ['▸ contoh: <code>/yt nada caramel</code>', '▸ atau langsung link: <code>/yt https://youtu.be/...</code>'], {}), HTML)
    if (/https?:\/\//.test(q)) return runDl(ctx, q)
    await ctx.reply(chip('⏳', 'MENCARI', esc(q)), HTML)
    const items = await ytSearch(q)
    if (!items.length) return ctx.reply(chip('🚫', 'NGGAK KETEMU', 'coba kata kunci lain'), HTML)
    ctx.reply(card('YOUTUBE', items.map((v, i) =>
      `▸ <b>${esc(v.title)}</b>\n  ${v.author} · ${v.dur} · <code>/dl https://youtu.be/${v.videoId}</code>`), { expandable: true, footer: 'balas pakai /dl <url>' }), HTML)
  })

  bot.command('info', async (ctx) => {
    const url = ctx.match?.trim()
    if (!url || !(await hasYtDlp())) return ctx.reply(card('PROBE MEDIA', ['▸ contoh: <code>/info <link></code>', '▸ metadata doang, tanpa unduh (butuh yt-dlp)'], {}), HTML)
    try { const d2 = await probe(url); ctx.reply(card('INFO', infoLines(d2), {}), HTML) }
    catch (e) { ctx.reply(chip('🚫', 'GAGAL PROBE', esc(e.message)), HTML) }
  })

  // ── CONVERTER (reply media di chat ini) ──
  bot.command('toaudio', async (ctx) => {
    const got = await getRepliedFile(ctx)
    if (!got) return ctx.reply(card('VIDEO KE AUDIO', ['▸ reply video/voice di chat ini pakai', '▸ <code>/toaudio</code>'], { footer: 'limit Telegram: file ≤20 MB' }), HTML)
    if (!(await hasFfmpeg())) return ctx.reply(chip('⚠️', 'FFMPEG BELUM ADA', 'install: <code>apt install ffmpeg</code>'), HTML)
    await ctx.reply(chip('⏳', 'CONVERT', '▸ video → mp3'), HTML)
    try {
      const inF = tmp(got.buf, got.kind === 'video' ? 'mp4' : 'oga'), outF = `/tmp/tgf-${Date.now()}.mp3`
      await ff(['-y', '-i', inF, '-vn', '-acodec', 'libmp3lame', '-q:a', '5', outF])
      await ctx.replyWithAudio(new InputFile(outF), { performer: 'Glass Monitor' })
    } catch (e) { ctx.reply(chip('🚫', 'GAGAL CONVERT', esc(e.message)), HTML) }
    finally { fs.readdirSync('/tmp').filter(f => f.startsWith('tgf-')).forEach(f => fs.unlinkSync('/tmp/' + f)) }
  })

  bot.command('tosticker', async (ctx) => {
    const got = await getRepliedFile(ctx)
    if (!got) return ctx.reply(card('GAMBAR KE STICKER', ['▸ reply foto/gambar di chat ini pakai', '▸ <code>/tosticker</code>'], {}), HTML)
    if (!(await hasFfmpeg())) return ctx.reply(chip('⚠️', 'FFMPEG BELUM ADA', 'install: <code>apt install ffmpeg</code>'), HTML)
    try {
      const inF = tmp(got.buf, 'png'), outF = `/tmp/tgf-${Date.now()}.webp`
      await ff(['-y', '-i', inF, '-vf', 'scale=512:-2', outF])
      await ctx.replyWithSticker(new InputFile(outF))
    } catch (e) { ctx.reply(chip('🚫', 'GAGAL', esc(e.message)), HTML) }
    finally { fs.readdirSync('/tmp').filter(f => f.startsWith('tgf-')).forEach(f => fs.unlinkSync('/tmp/' + f)) }
  })

  // ── TOOLS ──
  bot.command('qr', async (ctx) => {
    const t = ctx.match?.trim()
    if (!t) return ctx.reply(card('QR GENERATOR', ['▸ contoh: <code>/qr halo dunia</code>'], {}), HTML)
    const res = await fetch(`https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(t)}`)
    if (!res.ok) return ctx.reply(chip('🚫', 'GAGAL', `HTTP ${res.status}`), HTML)
    ctx.replyWithPhoto(new InputFile(Buffer.from(await res.arrayBuffer())), { caption: `◈ QR siap` })
  })

  bot.command('webshot', async (ctx) => {
    const url = ctx.match?.trim()
    if (!url) return ctx.reply(card('WEBSHOT', ['▸ contoh: <code>/webshot github.com</code>'], {}), HTML)
    const res = await fetch(`https://image.thum.io/get/width/1280/crop/900/${url.startsWith('http') ? url : 'https://' + url}`)
    if (!res.ok) return ctx.reply(chip('🚫', 'GAGAL', `HTTP ${res.status}`), HTML)
    ctx.replyWithPhoto(new InputFile(Buffer.from(await res.arrayBuffer())), { caption: `◈ screenshot ${esc(url)}` })
  })

  bot.command('weather', async (ctx) => {
    const city = ctx.match?.trim() || 'Jakarta'
    const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=%l:+%c+%t+(feels+%f)+humidity+%h+wind+%w`)
    const txt = await res.text()
    if (!res.ok) return ctx.reply(chip('🚫', 'GAGAL', `HTTP ${res.status}`), HTML)
    ctx.reply(chip('⛅', 'CUACA', esc(txt.trim())), HTML)
  })

  bot.command('tr', async (ctx) => {
    const [lang, ...rest] = ctx.match?.trim().split(/\s+/) || []
    const text = rest.join(' ')
    if (!lang || !text) return ctx.reply(card('TRANSLATE', ['▸ contoh: <code>/tr en selamat pagi dunia</code>'], {}), HTML)
    const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(lang)}&dt=t&q=${encodeURIComponent(text)}`)
    const data = await res.json()
    if (!res.ok) return ctx.reply(chip('🚫', 'GAGAL', `HTTP ${res.status}`), HTML)
    ctx.reply(card('TRANSLATE', [`▸ ${esc(text)}`, `▸ <b>${esc(data[0].map(v => v[0]).join(''))}</b>`], { footer: `target: ${lang}` }), HTML)
  })

  bot.command('short', async (ctx) => {
    const url = ctx.match?.trim()
    if (!url) return ctx.reply(card('SHORTLINK', ['▸ contoh: <code>/short https://github.com/zallxdpe</code>'], {}), HTML)
    const res = await fetch('https://tinyurl.com/api-create.php?url=' + encodeURIComponent(url))
    const out = await res.text()
    if (!res.ok) return ctx.reply(chip('🚫', 'GAGAL', `HTTP ${res.status}`), HTML)
    ctx.reply(chip('🔗', 'LINK PENDEK', `<code>${esc(out)}</code>`), HTML)
  })

  bot.command('calc', async (ctx) => {
    const expr = ctx.match?.trim()
    if (!expr) return ctx.reply(card('CALCULATOR', ['▸ contoh: <code>/calc 12*(3+4)/2</code>'], {}), HTML)
    if (/[^0-9+\-*/().%\s]/.test(expr)) return ctx.reply(chip('🚫', 'DITOLAK', 'cuma angka dan operator ya'), HTML)
    try { const r = Function('"use strict"; return (' + expr.replace(/\^/g, '**') + ')')(); ctx.reply(chip('🧮', 'HASIL', `<b>${expr} = ${r}</b>`), HTML) }
    catch { ctx.reply(chip('🚫', 'ERROR', 'expression nggak valid'), HTML) }
  })

  bot.command('time', async (ctx) => {
    const tz = ctx.match?.trim() || 'Asia/Jakarta'
    try { const t = new Date().toLocaleString('id-ID', { timeZone: tz, hour12: false }); ctx.reply(chip('🕒', 'WAKTU', `<code>${esc(tz)}</code>\n<b>${esc(t)}</b>`), HTML) }
    catch { ctx.reply(chip('🚫', 'TIMEZONE SALAH', 'contoh: Asia/Jakarta, Asia/Tokyo'), HTML) }
  })

  bot.command('net', async (ctx) => {
    await ctx.reply(chip('⏳', 'CEK JARINGAN', '▸ public IP + kecepatan unduh'), HTML)
    let ip = '?', speed = '?'
    try { ip = await (await fetch('https://api.ipify.org')).text() } catch {}
    try {
      const { stdout } = await new Promise(res => execFile('curl', ['-so', '/dev/null', '-w', '%{speed_download}', '--max-time', '10', 'https://speed.cloudflare.com/__down?bytes=10000000'], (e, so) => res({ stdout: so || '0' })))
      speed = (+stdout / 1e6).toFixed(1) + ' MB/s'
    } catch {}
    ctx.reply(card('JARINGAN', [`▸ public IP: <code>${esc(ip)}</code>`, `▸ unduh test: <b>${speed}</b>`], {}), HTML)
  })

  bot.command('features', (ctx) => ctx.reply(menuCard(), HTML))
  bot.command('menu', (ctx) => ctx.reply(menuCard('MENU'), HTML))
}
const humanSize = (b) => b ? (b / 1e6).toFixed(1) + ' MB' : '?'
