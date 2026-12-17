#!/bin/bash
# Setup Telegram Server Monitor di VPS (Ubuntu/Debian, Node 20+)
set -e
echo "1/2 Install dependensi..."
npm install --omit=dev
echo "2/2 Selesai!"
echo ""
echo "Cara jalanin:"
echo "  1) Chat @BotFather -> /newbot -> salin token"
echo "  2) Chat @userinfobot -> catat chat id kamu"
echo "  3) TG_TOKEN=<token> TG_OWNER=<chatid> node index.js"
echo ""
echo "Biar jalan permanen: npm i -g pm2 && pm2 start index.js --name tg-monitor"
