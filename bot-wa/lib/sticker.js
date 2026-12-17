// Sticker maker pakai wa-sticker-formatter (gambar/video/gif -> webp)
import { Sticker } from 'wa-sticker-formatter'
export const makeSticker = async (buffer, { pack, author, type = 'full', quality = 80 } = {}) => {
  const s = new Sticker(buffer, { pack: pack || 'Zall', author: author || 'bot', type, quality })
  return s.toBuffer()
}
