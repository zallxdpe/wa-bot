// Helper umum, nol dependensi eksternal
import { exec } from 'child_process'

export const fetchJson = async (url, opts = {}) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; SM-A025F) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36', ...(opts.headers || {}) }, ...opts })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export const fetchBuffer = async (url, opts = {}) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10) Chrome/124', ...(opts.headers || {}) }, ...opts })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

export const runtime = sec => {
  sec = Math.floor(sec)
  const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60
  return `${d ? d + ' hari ' : ''}${h} jam ${m} menit ${s} detik`
}

export const sleep = ms => new Promise(r => setTimeout(r, ms))

// eksekusi ffmpeg/yt-dlp (harus terinstall di server: apt install ffmpeg; pip install yt-dlp)
export const execCmd = (cmd, timeoutMs = 120000) => new Promise((resolve, reject) => {
  exec(cmd, { timeout: timeoutMs, maxBuffer: 1024 * 1024 * 50 }, (err, stdout, stderr) => err ? reject(Object.assign(err, { stderr })) : resolve({ stdout, stderr }))
})

// parse text message dari berbagai tipe
export const getText = (m) => {
  const type = m.mtype
  if (type === 'conversation') return m.message.conversation
  if (type === 'extendedTextMessage') return m.message.extendedTextMessage.text
  if (type === 'imageMessage') return m.message.imageMessage.caption || ''
  if (type === 'videoMessage') return m.message.videoMessage.caption || ''
  if (type === 'documentMessage') return m.message.documentMessage.caption || ''
  if (type === 'buttonsResponseMessage') return m.message.buttonsResponseMessage.selectedButtonId || ''
  if (type === 'listResponseMessage') return m.message.listResponseMessage.singleSelectReply.selectedRowId || ''
  return ''
}

export const style = (text) => { // fancy text sederhana
  const map = { a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ꜰ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',m:'ᴍ',n:'ɴ',o:'ᴏ',p:'ᴘ',q:'ǫ',r:'ʀ',s:'s',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ' }
  return text.toLowerCase().split('').map(c => map[c] || c).join('')
}
