// Database JSON super ringan (tanpa dependensi), simpan per feature
import fs from 'fs'
import path from 'path'
const file = path.join(path.dirname(new URL(import.meta.url).pathname), 'database.json')
let data = {}
try { data = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { data = { settings: {}, welcome: {}, antilink: {}, prefix: null } }
const save = () => fs.writeFileSync(file, JSON.stringify(data, null, 2))
export const db = {
  get: (k, d = null) => data[k] ?? d,
  set: (k, v) => { data[k] = v; save() },
  del: k => { delete data[k]; save() },
  save,
}
