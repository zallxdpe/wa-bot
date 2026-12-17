// Bikin meme: teks atas/bawah digambar langsung pakai ffmpeg (tanpa API eksternal)
import { makeSticker } from '../../lib/sticker.js'
import { execCmd } from '../../lib/func.js'
import fs from 'fs'
import { spawnSync } from 'child_process'

const FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
export const smeme = {
  help: ['smeme'], tags: 'sticker', command: /^smeme$/i,
  use: 'reply gambar | smeme teks atas / teks bawah (kosongin salah satu = teks atas doang)',
  run: async (m, { sock, config }) => {
    const buf = await m.downloadQuoted()
    if (!buf) return m.reply('Reply gambar + tulis: smeme teks atas / teks bawah')
    if (spawnSync('ffmpeg', ['-version']).error) throw new Error('Butuh ffmpeg: apt install ffmpeg')
    const hasFont = fs.existsSync(FONT)
    const [top = '', bottom = ''] = m.text.split('/').map(v => v.trim())
    if (!top && !bottom) return m.reply('Tulis teksnya dong, contoh: smeme aku / kocak')
    const inF = `/tmp/smeme-${Date.now()}.png`, outF = `/tmp/smeme2-${Date.now()}.png`
    fs.writeFileSync(inF, buf)
    // scale ke lebar 512 biar standar sticker
    let vf = 'scale=512:-2'
    const esc = t => t.replace(/\\/g, '\\\\').replace(/:/g, '\\:').replace(/'/g, "\\\\'").replace(/%/g, '\\%')
    if (hasFont && top && bottom) {
      vf += `,drawtext=fontfile=${FONT}:text='${esc(top)}':fontcolor=white:borderw=3:bordercolor=black:fontsize=40:x=(w-text_w)/2:y=h*0.08,drawtext=fontfile=${FONT}:text='${esc(bottom)}':fontcolor=white:borderw=3:bordercolor=black:fontsize=40:x=(w-text_w)/2:y=h*0.85`
    } else if (hasFont && top) {
      vf += `,drawtext=fontfile=${FONT}:text='${esc(top)}':fontcolor=white:borderw=3:bordercolor=black:fontsize=40:x=(w-text_w)/2:y=h*0.08`
    } else if (hasFont && bottom) {
      vf += `,drawtext=fontfile=${FONT}:text='${esc(bottom)}':fontcolor=white:borderw=3:bordercolor=black:fontsize=40:x=(w-text_w)/2:y=h*0.85`
    }
    await execCmd(`ffmpeg -y -i "${inF}" -vf "${vf}" "${outF}"`, 60000)
    const st = await makeSticker(fs.readFileSync(outF), { pack: config.packname, author: config.author })
    fs.unlinkSync(inF); fs.unlinkSync(outF)
    await sock.sendMessage(m.chat, { sticker: st }, { quoted: m.raw })
  },
}
