import { execCmd } from '../../lib/func.js'
import fs from 'fs'
import path from 'path'
import { spawnSync } from 'child_process'

const convertAudio = async (buf, chat, sock, quoted, m) => {
  if (spawnSync('ffmpeg', ['-version']).error) throw new Error('Butuh ffmpeg di server: apt install ffmpeg')
  const inF = path.join('/tmp', `in-${Date.now()}.mp4`)
  const outF = path.join('/tmp', `out-${Date.now()}.mp3`)
  fs.writeFileSync(inF, buf)
  await execCmd(`ffmpeg -y -i "${inF}" -vn -acodec libmp3lame -q:a 5 "${outF}"`, 120000)
  const out = fs.readFileSync(outF)
  fs.unlinkSync(inF); fs.unlinkSync(outF)
  await sock.sendMessage(chat, { document: out, fileName: 'audio.mp3', mimetype: 'audio/mpeg' }, { quoted })
}
export const tomp3 = {
  help: ['tomp3', 'toaudio'], tags: 'converter', command: /^(tomp3|toaudio)$/i,
  use: 'reply video yang mau dijadiin audio', run: async (m, { sock }) => {
    const buf = await m.downloadQuoted()
    if (!buf) return m.reply('Reply video/voice-nya dulu!')
    await convertAudio(buf, m.chat, sock, m.raw, m)
  },
}
export const toptt = {
  help: ['toptt'], tags: 'converter', command: /^toptt$/i,
  use: 'reply audio -> jadi voice note (ptt)', run: async (m, { sock }) => {
    const buf = await m.downloadQuoted()
    if (!buf) return m.reply('Reply audio-nya dulu!')
    await sock.sendMessage(m.chat, { audio: buf, mimetype: 'audio/mp4', ptt: true }, { quoted: m.raw })
  },
}
export const tomp4 = {
  help: ['tomp4'], tags: 'converter', command: /^tomp4$/i,
  use: 'reply sticker/gif -> jadi video mp4', run: async (m, { sock }) => {
    const buf = await m.downloadQuoted()
    if (!buf) return m.reply('Reply sticker/video-nya dulu!')
    if (spawnSync('ffmpeg', ['-version']).error) throw new Error('Butuh ffmpeg di server: apt install ffmpeg')
    const inF = `/tmp/in-${Date.now()}.webp`, outF = `/tmp/out-${Date.now()}.mp4`
    fs.writeFileSync(inF, buf)
    await execCmd(`ffmpeg -y -i "${inF}" -movflags faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" "${outF}"`, 120000)
    const out = fs.readFileSync(outF)
    fs.unlinkSync(inF); fs.unlinkSync(outF)
    await sock.sendMessage(m.chat, { video: out, caption: '✅ converted' }, { quoted: m.raw })
  },
}
export const toimg = {
  help: ['toimg'], tags: 'converter', command: /^toimg$/i,
  use: 'reply sticker -> jadi gambar biasa', run: async (m, { sock }) => {
    const buf = await m.downloadQuoted()
    if (!buf) return m.reply('Reply sticker-nya dulu!')
    await sock.sendMessage(m.chat, { image: buf, caption: '✅ ini gambarnya' }, { quoted: m.raw })
  },
}
