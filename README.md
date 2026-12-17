# Zall Bot — WhatsApp + Telegram Monitor

Bot WhatsApp berbasis [Baileys v7](https://github.com/WhiskeySockets/Baileys) (ringan, hemat RAM, startup cepat) + bot Telegram buat monitoring server. Semua di Node.js 20–24, jalan di VPS/hosting — **bukan** di HP.

> **Jujur soal jumlah fitur:** total **90 perintah (termasuk alias)** di 7 kategori. Gak ada 1000 fitur — klaim begitu di script sebar hanyalah menu yang digandakan. Angka di README ini angka asli.

## Fitur

| Kategori | Isi |
|---|---|
| **Downloader** | `yts` `play` `yta/ytmp3` `ytv/ytmp4` `tiktok` `tiktokmp3` `instagram` `facebook` `twitter` `pinterest` `mediafire` `gitclone` |
| **Converter** | `tomp3` (video→audio mp3) `toptt` (audio→voice note) `tomp4` (sticker/gif→mp4) `toimg` (sticker→gambar) |
| **Sticker** | `s/sticker/sgif` (gambar/video→sticker) `take/steal` (ganti watermark) `smeme` (bikin meme sticker, teks digambar lokal pakai ffmpeg) |
| **Group** | `kick` `add` `promote` `demote` `hidetag` `totag` `delete` `poll` `antilink` (auto-kick) `welcome` `linkgc` `revoke` `group open/close` `setname` `setdesc` |
| **Tools** | `weather/cuaca` `translate/tr` `calc` `qrcode` `shortlink` `ss` (screenshot web) `readmore` `style/font` `time` `quotes/fakta` `tomp3url` |
| **Owner** | `bc` (broadcast) `join` `leave` `block/unblock` `self/public` `restart` |
| **Main** | `menu [kategori]` `ping/runtime` `owner` `script` `donate` |

## Status pengujian (jujur, bukan klaim)

**Terverifikasi jalan (dites langsung):**
- ✅ Handler + semua command termuat & dijalankan (dites dengan mock)
- ✅ `menu`, `ping`, `calc`, `quotes`, `style`, `time`, `yts` (YouTube search live)
- ✅ Sticker maker: gambar → webp sticker
- ✅ `tomp3` (video→mp3 via ffmpeg), `tomp4` (webp→mp4)
- ✅ `smeme` (komposisi teks lokal ffmpeg → sticker)
- ✅ `weather` (wttr.in), `translate` (Google Translate gtx), `shortlink` (tinyurl), `qrcode`, `ss` (thum.io), `gitclone`
- ✅ Telegram monitor: sintaks + boot check (butuh token buat tes end-to-end)

**Kode ada tapi BELUM bisa diverifikasi live di lingkungan build:**
- ⚠️ `ytv/yta/play` — ekstraksi Innertube OK kodenya, tapi YouTube memblokir IP datacenter dengan bot-check ("login untuk konfirmasi bukan bot"). Di VPS/hosting rumahan umumnya jalan. Kalau kena, install yt-dlp (bot otomatis pakai itu sebagai fallback) atau pakai cookies.
- ⚠️ `tiktok` — pakai api.tikwm.com (API publik, no-wm), endpoint-nya kena blokir juga di lingkungan build ini.
- ⚠️ `instagram/facebook/twitter/pinterest` — backend yt-dlp. Ini platform yang paling sering minta login/cookies; di VPS residensial kadang perlu cookies yt-dlp. Belum terverifikasi.
- ⚠️ `mediafire` — scraper HTML, belum terverifikasi live.
- ⚠️ Koneksi WhatsApp end-to-end butuh nomor WA beneran untuk pairing — belum dites di lingkungan build.

## Cara install (VPS Ubuntu/Debian, Node 20+)

```bash
git clone https://github.com/zallxdpe/wa-bot && cd wa-bot
bash install.sh   # install ffmpeg, yt-dlp, dan dependensi npm kedua folder
```

### 1. Jalankan bot WhatsApp

```bash
cd bot-wa
WA_OWNER=628xxxxxxxxxx WA_PHONE=628xxxxxxxxxx node index.js
```

- `WA_OWNER` = nomor kamu (format internasional tanpa +), `WA_PHONE` = nomor yang dipakai bot.
- Bot minta **pairing code** di terminal — buka WhatsApp > *Settings* > *Linked Devices* > *Link with phone number instead*, masukkan kodenya.
- Mau QR? Jalankan dengan `WA_PAIRING=false`.
- Prefix default `.`, ganti via `WA_PREFIX` (bisa beberapa: `WA_PREFIX=.,#`).
- Biar hidup permanen: `npm i -g pm2 && pm2 start index.js --name wa-bot`

### 2. Jalankan bot Telegram monitor

1. Chat [@BotFather](https://t.me/BotFather) → `/newbot` → ikuti langkahnya → salin **token**.
2. Chat [@userinfobot](https://t.me/userinfobot) → catat **chat id** kamu.
3. Jalankan:

```bash
cd telegram-monitor
TG_TOKEN=123456:ABC TG_OWNER=<chatid> node index.js
```

Perintah: `/status` (RAM/CPU/disk/uptime) · `/ps` · `/watch <proses>` (auto-alert kalau proses mati & hidup lagi) · `/disk` · `/exec <cmd>` (owner only) · `/ping` · `/help`. Bot WA juga kirim heartbeat, dan monitor otomatis alert kalau bot WA berhenti >15 menit.

### Config lengkap

Lihat `.env.example` — semua setting bisa lewat environment variable, nggak perlu edit file.

## Disclaimer

Bot ini pakai protokol tidak resmi (WhatsApp Web). Akun WhatsApp yang dipakai bot **bisa kena pembatasan atau banned** oleh Meta, apalagi kalau broadcast/spam. Gunakan dengan nomor sekunder dan tanggung sendiri risikonya. Downloader YouTube/TikTok/Instagram juga melanggar ToS platform masing-masing — untuk penggunaan pribadi.

## Atribusi

- [@whiskeysockets/baileys / `baileys` v7](https://github.com/WhiskeySockets/Baileys) — protokol WhatsApp (MIT)
- [wa-sticker-formatter](https://github.com/sticker/open-wa-sticker-formatter) — sticker webp (MIT)
- Struktur command terinspirasi pola umum bot MD open-source (mis. mywabot-baileys, Nao-MD) — ditulis ulang dari nol, bukan copy.
- Downloader TikTok: [tikwm](https://tikwm.com) API publik · tools: wttr.in, thum.io, tinyurl, memegen-free (lokal)

## License

MIT — lihat [LICENSE](LICENSE)
