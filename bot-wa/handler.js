// Command dispatcher + builder objek m (message context)
import fs from 'fs'
import path from 'path'
import { downloadContentFromMessage, getContentType } from 'baileys'
import { getText, runtime } from './lib/func.js'
import config from './config.js'
import { db } from './db.js'

// load semua command otomatis dari folder commands/**
export const loadCommands = () => {
  const cmds = []
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (e.name.endsWith('.js')) cmds.push(import(p))
  })
  walk(path.join(path.dirname(new URL(import.meta.url).pathname), 'commands'))
  return Promise.all(cmds)
}

export const buildCommands = async () => {
  const mods = await loadCommands()
  const list = []
  for (const mod of mods) {
    for (const exp of Object.values(mod)) {
      if (exp?.command) list.push({ ...exp, command: exp.command instanceof RegExp ? exp.command : new RegExp(exp.command, 'i') })
    }
  }
  return list
}

export const downloadMedia = async (msg) => {
  const type = getContentType(msg)
  const stream = await downloadContentFromMessage(msg[type], type.replace(/message$/, '').toLowerCase())
  const chunks = []
  for await (const c of stream) chunks.push(c)
  return Buffer.concat(chunks)
}

export const runMessage = async (sock, commands, mRaw) => {
  const m = mRaw.messages[0]
  if (!m.message) return
  const chat = m.key.remoteJid
  if (chat.endsWith('broadcast') || chat.endsWith('@status@broadcast')) return
  const fromMe = m.key.fromMe
  const sender = m.key.participant || chat
  const isGroup = chat.endsWith('@g.us')

  const quotedMsg = m.message?.extendedTextMessage?.contextInfo?.quotedMessage || null
  const quotedSender = m.message?.extendedTextMessage?.contextInfo?.participant
  const content = m.message?.ephemeralMessage?.message || m.message
  const text = getText({ message: content, mtype: getContentType(content) })
  const prefix = config.prefix.find(p => text.startsWith(p))
  if (!prefix) return
  const body = text.slice(prefix.length).trim()
  if (!body) return
  // self mode filter (owner only)
  const { checkSelfMode } = await import('./commands/owner/self.js')
  if (!checkSelfMode(fromMe, sender, config.owner)) return
  const args = body.split(/\s+/)
  const command = args.shift().toLowerCase()
  const textArgs = body.slice(command.length).trim()

  const matched = commands.find(c => c.command.test(command) && c.help?.includes(command) || (c.help || []).includes(command)) || commands.find(c => c.command.test(command))
  if (!matched) return

  const ctxInfo = m.message?.extendedTextMessage?.contextInfo || {}
  const isAdmin = async () => {
    if (!isGroup) return false
    const meta = await sock.groupMetadata(chat)
    return meta.participants.find(p => p.id === sender)?.admin != null
  }
  const botIsAdmin = async () => {
    if (!isGroup) return false
    const meta = await sock.groupMetadata(chat)
    return meta.participants.find(p => p.id === sock.user.id.split(':')[0] + '@s.whatsapp.net')?.admin != null
  }

  const reply = (txt, opt = {}) => sock.sendMessage(chat, { text: typeof txt === 'string' ? txt : txt, ...opt }, { quoted: m })
  const mm = {
    raw: m, chat, sender, fromMe, isGroup, text: textArgs, args, command, prefix,
    quoted: quotedMsg ? { message: quotedMsg, sender: quotedSender, type: getContentType(quotedMsg) } : null,
    mentions: ctxInfo.mentionedJid || [],
    reply, react: emoji => sock.sendMessage(chat, { react: { text: emoji, key: m.key } }),
    isOwner: config.owner.includes(sender) || fromMe,
    isAdmin, isBotAdmin: botIsAdmin,
    download: () => downloadMedia(quotedMsg ? quotedMsg : content),
    downloadQuoted: async () => { if (!quotedMsg) return null; return downloadMedia(quotedMsg) },
  }
  mm.isAdmin = await isAdmin()
  mm.isBotAdmin = await botIsAdmin()
  // antilink auto-kick
  if (isGroup) {
    const { checkAntilink } = await import('./commands/group/events.js')
    const hit = await checkAntilink(sock, mm, chat, sender, body, mm.isBotAdmin, mm.isAdmin)
    if (hit) { await sock.sendMessage(chat, { delete: m.key }).catch(() => {}); return }
  }
  try {
    await matched.run(mm, { sock, config, db, chat, sender, command, commands })
    console.log(`[CMD] ${command} oleh ${sender.split('@')[0]} (${runtime(process.uptime())} uptime)`)
  } catch (e) {
    console.error('[ERR]', command, e.message)
    await reply(`⚠️ Error: ${e.message}`)
  }
}
