#!/bin/bash
# Setup cepat bot WA + monitor Telegram di VPS (Ubuntu/Debian, Node 20+)
set -e
echo "1/4 Install dependensi sistem (ffmpeg, yt-dlp)..."
sudo apt update -qq && sudo apt install -y -qq ffmpeg
pip install -q yt-dlp || pip3 install -q yt-dlp || echo "⚠️ yt-dlp gagal, downloader IG/FB/Twitter nonaktif (YouTube/TikTok tetap jalan)"
echo "2/4 Install bot WA..."
cd bot-wa && npm install --omit=dev && cd ..
echo "3/4 Install telegram monitor..."
cd telegram-monitor && npm install --omit=dev && cd ..
echo "4/4 Selesai!"
echo ""
echo "Cara jalanin:"
echo "  cd bot-wa && WA_OWNER=628xxx node index.js"
echo "  cd telegram-monitor && TG_TOKEN=<dari BotFather> TG_OWNER=<chatid> node index.js"
echo ""
echo "Biar jalan permanen pakai pm2:  npm i -g pm2 && pm2 start index.js --name wa-bot"
