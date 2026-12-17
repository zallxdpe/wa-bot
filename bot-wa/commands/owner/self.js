// Self-mode filter dipasang di index utama
import { db } from '../../db.js'
export const checkSelfMode = (fromMe, sender, owner) => {
  if (db.get('mode') === 'self') return fromMe || owner.includes(sender)
  return true
}
