# Glass Monitor — Telegram Server Monitor + Downloader

Bot Telegram all-in-one (grammy): pantau VPS dari HP (RAM/CPU/disk/watchlist), downloader video/audio multi-platform, konverter media, dan tools harian. Semua pesan pakai tema **liquid glass** — header ◈, garis frosted, konten di bubble glass (blockquote), panel kaca untuk output monospace, emoji minim warna dingin.

> Repo ini fokus ke bot Telegram saja — bot WhatsApp (Baileys) sudah dihapus dari repo (masih bisa dilihat di release arsip [v1.0.0](https://github.com/zallxdpe/wa-bot/releases/tag/v1.0.0)). Versi terkini: **v1**.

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

### Downloader (butuh yt-dlp: `pip install yt-dlp`)

| Perintah | Fungsi |
|---|---|
| `/dl <url>` | Unduh video dari YouTube · TikTok · Instagram · Facebook · Twitter · dst (yt-dlp pilih format terbaik ≤ batas), kirim langsung ke chat |
| `/dlaudio <url>` | Unduh → convert ke MP3 langsung |
| `/yt <query>` | Cari YouTube (Innertube) → hasil + siap `/dl <url>` |
| `/info <url>` | Probe metadata tanpa unduh |

### Converter (reply media di chat ini)

| Perintah | Fungsi |
|---|---|
| `/toaudio` | Reply video/voice → kirim MP3 |
| `/tosticker` | Reply foto → sticker .webp |

### Tools

| Perintah | Fungsi |
|---|---|
| `/qr <text>` | Generator QR code |
| `/webshot <url>` | Screenshot halaman web |
| `/weather <kota>` | Cuaca (wttr.in) |
| `/tr <lang> <teks>` | Terjemahan (Google Translate) |
| `/short <url>` | Shortlink (tinyurl) |
| `/calc <expr>` | Kalkulator |
| `/time <tz>` | Jam per timezone |
| `/net` | Public IP + tes kecepatan unduh |

Watchlist & state tersimpan di `state.json` (lokal, otomatis). Batas upload Bot API: **50 MB** (`/dl`), ambil file user maks **20 MB** (converter) — diatur via `MAX_DL_MB`.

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

**Terverifikasi jalan (dites live):**
- ✅ Pipeline yt-dlp end-to-end (probe metadata → pilih format → unduh → convert audio): dites penuh, OK
- ✅ YouTube search `/yt` via Innertube (live, 5 hasil)
- ✅ Tools: `/weather` `/tr` `/short` `/qr` `/webshot` `/net` (semua endpoint hidup)
- ✅ Konverter ffmpeg (video→mp3, gambar→webp): pipeline dites, OK
- ✅ Render semua komponen liquid glass + escaping HTML

**Belum terverifikasi live:**
- ⚠️ `/dl` ke platform asli (YouTube/TikTok/IG/FB): kodenya jalan, tapi IP datacenter build env kena bot-check YouTube/TikTok/IG — di VPS residensial umumnya jalan. Kalau kena bot-check coba `yt-dlp --cookies-from-browser ...` atau cookies.txt di server.
- ⚠️ Pengiriman file Telegram (sendVideo/sendAudio/sendSticker) & polling alert end-to-end: butuh token @BotFather — setup 2 menit, instruksi di atas

## Disclaimer

`/exec` menjalankan command di server kamu — bot hanya menerima perintah owner (chat id di `TG_OWNER`), tapi tetap: jangan pernah share token bot, dan kalau token bocor, revoke via @BotFather.

## Atribusi & License

- [grammy](https://grammy.dev) (MIT)
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) (Unlicense) — engine downloader
- Struktur, tema liquid glass, dan seluruh kode: orisinal
- MIT — lihat [LICENSE](LICENSE)
