// Backend universal pakai yt-dlp (kalau terinstall di server) untuk TikTok/IG/FB/Twitter dll.
// cari: apt/pip install yt-dlp. Kalau nggak ada, per-platform fallback tetap jalan.
import { execCmd } from './func.js'

export const hasYtDlp = async () => {
  try { await execCmd('yt-dlp --version', 10000); return true } catch { return false }
}

export const ytdlpJson = async (url) => {
  const { stdout } = await execCmd(`yt-dlp -J --no-warnings --no-playlist "${url}"`)
  return JSON.parse(stdout)
}

// ambil URL video/audio langsung dari yt-dlp (no watermark untuk TikTok: yt-dlp ambil versi asli)
export const ytdlpPick = (info, want = 'video') => {
  const fmts = (info.formats || []).filter(f => f.url && (want === 'audio' ? (f.acodec || '').startsWith('mp4a') || f.ext === 'm4a' || f.ext === 'mp3' : (f.vcodec || '').startsWith('avc')))
  const best = fmts.sort((a, b) => (b.filesize || b.tbr || 0) - (a.filesize || a.tbr || 0))[0] || (info.formats || []).filter(f => f.url).pop()
  if (!best) throw new Error('Format tidak tersedia')
  return { url: best.url, ext: best.ext || info.ext, title: info.title, thumbnail: info.thumbnail }
}
