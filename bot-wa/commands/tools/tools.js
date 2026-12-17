import { fetchBuffer } from '../../lib/func.js'
export default {
  help: ['tomp3url', 'getaudio'], tags: 'tools', command: /^(tomp3url|getaudio)$/i,
  use: 'link mp3 langsung -> kirim sebagai audio', run: async (m, { sock }) => {
    const buf = await fetchBuffer(m.text)
    await sock.sendMessage(m.chat, { audio: buf, mimetype: 'audio/mpeg' }, { quoted: m.raw })
  },
}
