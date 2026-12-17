// ══ Liquid Glass UI kit ══
// Telegram gak punya blur asli di teks, jadi glassmorphism disimulasi pakai:
// header ◈ + garis frosted + blockquote (bubble glass) + pre block (panel kaca) + emoji minim warna dingin.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const DIVIDER = '▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔'

// kartu glass standar: judul ◈, garis frosted, isi di dalam bubble glass (blockquote)
const card = (title, lines, { expandable = false, footer } = {}) =>
  `<b>◈ ${esc(title)}</b>\n<i>${DIVIDER}</i>\n<blockquote${expandable ? ' expandable' : ''}>${lines.join('\n')}</blockquote>${footer ? `\n<i>❄️ ${footer}</i>` : ''}`

// panel kaca buat output monospace (ps, df, exec)
const glassPanel = (title, body, { expandable = true } = {}) =>
  `<b>◈ ${esc(title)}</b>\n<i>${DIVIDER}</i>\n<blockquote${expandable ? ' expandable' : ''}><pre>${esc(body)}</pre></blockquote>`

// pesan status/alert pendek
const chip = (icon, title, detail) => `<b>${icon} ${esc(title)}</b>${detail ? `\n<blockquote>${detail}</blockquote>` : ''}`

const OK = '✅', ALERT = '🚨', WATCH = '👀', PING = '🏓'

export { esc, card, glassPanel, chip, DIVIDER, OK, ALERT, WATCH, PING }
