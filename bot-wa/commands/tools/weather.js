import { fetchJson } from '../../lib/func.js'
export default {
  help: ['weather', 'cuaca'], tags: 'tools', command: /^(weather|cuaca)$/i,
  use: 'weather <kota>', run: async (m) => {
    const city = m.text || 'Jakarta'
    const d = await fetchJson(`https://wttr.in/${encodeURIComponent(city)}?format=j1`)
    const c = d.current_condition[0]
    m.reply(`🌤️ *Cuaca ${city}*\n🌡️ Suhu: ${c.temp_C}°C (terasa ${c.FeelsLikeC}°C)\n☁️ ${c.weatherDesc[0].value}\n💧 Kelembapan: ${c.humidity}%\n💨 Angin: ${c.windspeedKmph} km/h\n👁️ Jarak pandang: ${c.visibility} km`)
  },
}
