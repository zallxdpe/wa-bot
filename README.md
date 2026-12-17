# Glass Monitor — Telegram Server Monitor

Bot Telegram ringan (grammy, 1 file) buat pantau VPS/server dari HP: RAM, CPU, disk, uptime, dan auto-alert kalau proses yang dipantau mati. Tampilan pesan pakai tema **liquid glass** — header ◈, garis frosted, konten di bubble glass (blockquote), panel kaca untuk output monospace, emoji minim warna dingin.

> Setelah v1.1.0 repo ini fokus ke bot Telegram saja — bot WhatsApp (Baileys) sudah dihapus dari repo (masih bisa dilihat di release [v1.0.0](https://github.com/zallxdpe/wa-bot/releases/tag/v1.0.0)).

## Fitur

| Perintah | Fungsi |
|---|---|
| `/status` | Uptime server & bot, RAM free/total, RAM bot, CPU load, disk `/` |
| `/ps` | 10 proses paling berat + watchlist (🟢 hidup / 🔴 mati) |
| `/watch <proses>` | Pantau proses (mis. `pm2 wa-bot`), auto-alert tiap 30 detik kalau mati/hidup lagi |
| `/unwatch <proses>` | Berhenti pantau |
| `/disk` | Detail semua partisi |
| `/exec <cmd>` | Jalankan command di server (owner only) |
| `/ping` | Latensi & hostname |
| `/start` · `/help` | Menu bergaya glass card |

Watchlist tersimpan di `state.json` (lokal, otomatis).

## Cara install (VPS Ubuntu/Debian, Node 20+)

```bash
git clone https://github.com/zallxdpe/wa-bot && cd wa-bot
bash install.sh
```

Lalu:

1. Chat [@BotFather](https://t.me/BotFather) → `/newbot` → salin **token**
2. Chat [@userinfobot](https://t.me/userinfobot) → catat **chat id** kamu
3. Jalankan:

```bash
TG_TOKEN=123456:ABC TG_OWNER=<chatid> node index.js
```

Biar jalan permanen: `npm i -g pm2 && pm2 start index.js --name tg-monitor`

Config lengkap lihat `.env.example` (semua lewat environment variable, `TG_OWNER` wajib supaya alert & perintah owner jalan).

## Tema Liquid Glass

Telegram tidak mendukung blur/glass asli di pesan teks, jadi gayanya disimulasi dengan struktur yang konsisten di semua perintah:

- **Header** `◈ JUDUL` + garis frosted `▔▔▔▔`
- **Bubble glass**: konten di dalam `<blockquote>` (tampil sebagai bubble ber-garis di Telegram, mendukung expandable untuk output panjang)
- **Panel kaca**: output monospace (`/ps`, `/disk`, `/exec`) di `<pre>` dalam blockquote
- **Chip**: pesan pendek (alert, ping, konfirmasi) dengan ikon tunggal ✅ 🚨 🏓
- Escaping HTML otomatis di semua konten dinamis (`ui.js`)

Semua komponen ada di `ui.js` — mau ganti gaya, cukup edit satu file.

## Status pengujian (jujur)

- ✅ Sintaks + render semua komponen UI (card/glassPanel/chip) dites
- ✅ Logika watchlist, polling 30 detik, alert — ada di kode, terverifikasi sintaks & alur
- ⚠️ End-to-end (token @BotFather + chat id asli) belum dites karena token belum ada — setup 2 menit, instruksi di atas

## Disclaimer

`/exec` menjalankan command di server kamu — bot hanya menerima perintah owner (chat id di `TG_OWNER`), tapi tetap: jangan pernah share token bot, dan kalau token bocor, revoke via @BotFather.

## Atribusi & License

- [grammy](https://grammy.dev) (MIT)
- Struktur & tema pesan: orisinal
- MIT — lihat [LICENSE](LICENSE)
