// YouTube extractor: search + ambil link stream langsung via Innertube (tanpa API key)
// strategi: coba beberapa client (ANDROID -> IOS -> WEB), ambil yang berhasil
const CLIENTS = [
  { name: 'ANDROID', ctx: { clientName: 'ANDROID', clientVersion: '19.09.37', androidSdkVersion: 30, hl: 'id', gl: 'ID' }, key: 'AIzaSyA8eiZmM1FaDVjRy-df2KTyQ_vz_yYM39w' },
  { name: 'IOS', ctx: { clientName: 'IOS', clientVersion: '19.09.3', deviceModel: 'iPhone14,3', hl: 'id', gl: 'ID' }, key: 'AIzaSyB-63vPrdThhKuerbB2N_l7Kwwcxj6yUAc' },
  { name: 'WEB', ctx: { clientName: 'WEB', clientVersion: '2.20240201.00.00', hl: 'id', gl: 'ID' }, key: 'AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8' },
]

const callPlayer = async (videoId, c) => {
  const res = await fetch(`https://www.youtube.com/youtubei/v1/player?key=${c.key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': c.name === 'IOS' ? 'com.google.ios.youtube/19.09.3 (iPhone14,3; U; CPU iOS 17_2 like Mac OS X)' : 'com.google.android.youtube/19.09.37 (Linux; U; Android 11) gzip' },
    body: JSON.stringify({ context: { client: c.ctx }, videoId, contentCheckOk: true, racyCheckOk: true }),
  })
  if (!res.ok) throw new Error(`player ${c.name}: HTTP ${res.status}`)
  return res.json()
}

// fallback terakhir: yt-dlp (install: pip install yt-dlp) - paling tahan perubahan YouTube
const ytInfoViaYtdlp = async (videoId) => {
  const { hasYtDlp, ytdlpJson } = await import('./ytdlp.js')
  if (!(await hasYtDlp())) throw new Error('no ytdlp')
  const d = await ytdlpJson(`https://www.youtube.com/watch?v=${videoId}`)
  const fmts = d.formats || []
  const audio = fmts.filter(f => (f.acodec || '').startsWith('mp4a') && f.url).sort((a, b) => (b.abr || 0) - (a.abr || 0))[0]
  const video = fmts.filter(f => (f.vcodec || '').startsWith('avc') && f.url).sort((a, b) => (a.height || 0) - (b.height || 0))[0]
  return { id: videoId, title: d.title, author: d.uploader, duration: d.duration || 0, thumbnail: d.thumbnail, views: d.view_count || 0,
    video: video ? { baseUrl: video.url, height: video.height, bitrate: video.tbr } : null,
    audio: audio ? { baseUrl: audio.url, bitrate: audio.abr } : null, client: 'yt-dlp' }
}

export const ytInfo = async (videoId) => {
  for (const c of CLIENTS) {
    try {
      const data = await callPlayer(videoId, c)
      if (data?.playabilityStatus?.status !== 'OK' || !data?.streamingData) continue
      const vd = data.videoDetails
      const formats = data.streamingData.adaptiveFormats || []
      const pick = (type) => formats.filter(f => f.mimeType?.startsWith(type) && f.baseUrl).sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))
      return {
        id: videoId, title: vd?.title, author: vd?.author, duration: +vd?.lengthSeconds || 0,
        thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`, views: +vd?.viewCount || 0,
        video: pick('video/mp4').sort((a, b) => (a.height || 0) - (b.height || 0)).pop(), // resolusi paling kecil (hemat kuota)
        audio: pick('audio/mp4').sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0],
        client: c.name,
      }
    } catch { /* coba client berikutnya */ }
  }
  // semua client innertube gagal (biasanya kena bot-check di IP datacenter) -> yt-dlp
  try { return await ytInfoViaYtdlp(videoId) } catch {}
  throw new Error('Gagal ekstrak YouTube. Server ini kemungkinan kena bot-check YouTube. Solusi: install yt-dlp (pip install yt-dlp) atau pakai cookies. (bot di VPS rumahan biasanya aman)')
}

export const ytSearch = async (query) => {
  const res = await fetch('https://www.youtube.com/youtubei/v1/search?key=AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ context: { client: { clientName: 'WEB', clientVersion: '2.20240201.00.00', hl: 'id', gl: 'ID' } }, query }),
  })
  const data = await res.json()
  const items = data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || []
  const out = []
  for (const s of items) for (const r of s.itemSectionRenderer?.contents || []) {
    const v = r.videoRenderer
    if (v) out.push({ videoId: v.videoId, title: v.title?.runs?.[0]?.text, author: v.ownerText?.runs?.[0]?.text, duration: v.lengthText?.simpleText, views: v.shortViewCountText?.simpleText, thumbnail: v.thumbnail?.thumbnails?.[0]?.url })
  }
  return out.slice(0, 8)
}

export const extractId = (url) => (url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/) || [])[1] || null
