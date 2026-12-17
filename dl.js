// ══ Backend downloader universal (yt-dlp) ══
// yt-dlp = extractor paling awet buat YouTube/TikTok/IG/FB/Twitter. Install: pip install yt-dlp
import { execFile } from 'child_process'
import fs from 'fs'

export const hasYtDlp = () => new Promise(res => execFile('yt-dlp', ['--version'], { timeout: 10000 }, e => res(!e)))

export const probe = (url) => new Promise((res, rej) => {
  execFile('yt-dlp', ['-J', '--no-warnings', '--no-playlist', url], { timeout: 60000, maxBuffer: 50 * 1e6 },
    (e, so, se) => e ? rej(new Error((se || '').split('\n').filter(l => l.startsWith('ERROR')).pop()?.slice(0, 200) || e.message)) : res(JSON.parse(so)))
})

const escTitle = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const humanSize = (b) => b ? (b / 1e6).toFixed(1) + ' MB' : '?'
export const infoLines = (d) => [
  `▸ <b>${escTitle(d.title)}</b>`,
  `▸ channel: <i>${escTitle(d.uploader || d.channel || '?')}</i>`,
  `▸ durasi: <b>${d.duration ? Math.floor(d.duration / 60) + ':' + String(d.duration % 60).padStart(2, '0') : '?'}</b> · ukuran: <b>${humanSize(d.filesize || d.filesize_approx)}</b>`,
]

// unduh ke /tmp, yt-dlp yang milih format (video <=maxMb, atau audio -> mp3)
export const download = (url, { audio = false, maxMb = 45, dir = '/tmp' } = {}) => new Promise((res, rej) => {
  const out = `${dir}/tg-dl-${Date.now()}.%(ext)s`
  const args = ['-o', out, '--no-playlist', '--no-warnings', '--no-part',
    audio ? ['-f', 'bestaudio/best', '-x', '--audio-format', 'mp3', '--audio-quality', '5'] : ['-f', `best[filesize<${maxMb}M]/best[filesize_approx<${maxMb}M]/best`],
    url].flat()
  execFile('yt-dlp', args, { timeout: 240000, maxBuffer: 20 * 1e6 }, (e, so, se) => {
    if (e) return rej(new Error((se || '').split('\n').filter(l => l.startsWith('ERROR')).pop()?.slice(0, 200) || e.message))
    const file = fs.readdirSync(dir).map(f => `${dir}/${f}`).filter(f => f.includes('tg-dl-')).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0]
    if (!file) return rej(new Error('File hasil unduhan nggak ketemu'))
    const size = fs.statSync(file).size
    if (size > maxMb * 1e6) { fs.unlinkSync(file); return rej(new Error(`hasil unduhan ${humanSize(size)} > batas ${maxMb} MB (bot Telegram maks kirim 50 MB). Coba /dlaudio`)) }
    res({ file, size, ext: file.split('.').pop() })
  })
})

// YouTube search via Innertube (ringan, gak butuh yt-dlp — terverifikasi jalan dari datacenter IP)
export const ytSearch = async (query, limit = 5) => {
  const res = await fetch('https://www.youtube.com/youtubei/v1/search?key=AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ context: { client: { clientName: 'WEB', clientVersion: '2.20240201.00.00', hl: 'id', gl: 'ID' } }, query }),
  })
  const data = await res.json()
  const items = data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || []
  const out = []
  for (const s of items) for (const r of s.itemSectionRenderer?.contents || []) {
    const v = r.videoRenderer
    if (v) out.push({ videoId: v.videoId, title: v.title?.runs?.[0]?.text, author: v.ownerText?.runs?.[0]?.text, dur: v.lengthText?.simpleText })
  }
  return out.slice(0, limit)
}
