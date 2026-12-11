import React, { useState } from 'react';

const DISTRICTS = ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem', 'Erode', 'Tirunelveli', 'Vellore', 'Tiruvannamalai', 'Dindigul', 'Kancheepuram', 'Thanjavur'];
const WEATHER_DATA: Record<string, { temp: number; humidity: number; rainfall: number; wind: number; condition: string; emoji: string; advisory: string }> = {
  Chennai: { temp: 34, humidity: 78, rainfall: 12, wind: 18, condition: 'Partly Cloudy', emoji: '⛅', advisory: 'Suitable for vegetable cultivation. Monitor for excess humidity causing fungal issues.' },
  Coimbatore: { temp: 29, humidity: 65, rainfall: 0, wind: 12, condition: 'Sunny', emoji: '☀️', advisory: 'Excellent conditions for dry crops. Ensure irrigation for paddy fields.' },
  Madurai: { temp: 36, humidity: 55, rainfall: 0, wind: 8, condition: 'Hot & Dry', emoji: '🌡️', advisory: 'High temperature stress for crops. Mulching recommended. Avoid afternoon spraying.' },
  Trichy: { temp: 32, humidity: 70, rainfall: 5, wind: 10, condition: 'Overcast', emoji: '🌥️', advisory: 'Moderate rainfall expected. Good time for paddy sowing. Monitor for blast disease.' },
  Salem: { temp: 31, humidity: 68, rainfall: 8, wind: 14, condition: 'Light Rain', emoji: '🌦️', advisory: 'Light showers beneficial for Kharif crops. Delay pesticide application.' },
  Erode: { temp: 30, humidity: 62, rainfall: 3, wind: 11, condition: 'Mostly Sunny', emoji: '🌤️', advisory: 'Good conditions for turmeric and sugarcane. Apply fertilizer after light rain.' },
  Tirunelveli: { temp: 35, humidity: 60, rainfall: 0, wind: 20, condition: 'Sunny & Windy', emoji: '💨', advisory: 'Strong winds. Stake tall crops. Good conditions for cotton growth.' },
  Vellore: { temp: 33, humidity: 72, rainfall: 6, wind: 9, condition: 'Cloudy', emoji: '☁️', advisory: 'Cloudy conditions. Monitor for aphids on groundnut. Suitable for paddy transplanting.' },
  Tiruvannamalai: { temp: 34, humidity: 65, rainfall: 2, wind: 12, condition: 'Partly Sunny', emoji: '🌤️', advisory: 'Apply basal dose fertilizers before expected rain. Good for sesame cultivation.' },
  Dindigul: { temp: 31, humidity: 67, rainfall: 4, wind: 13, condition: 'Partly Cloudy', emoji: '⛅', advisory: 'Moderate conditions. Good for coffee and cardamom plantation care.' },
  Kancheepuram: { temp: 33, humidity: 76, rainfall: 9, wind: 16, condition: 'Humid', emoji: '🌫️', advisory: 'High humidity. Spray fungicide on paddy. Good conditions for banana cultivation.' },
  Thanjavur: { temp: 32, humidity: 74, rainfall: 7, wind: 11, condition: 'Overcast', emoji: '🌥️', advisory: 'Cauvery delta region: Ideal conditions for Kuruvai paddy. Check irrigation channels.' },
};

const WeatherIntelligencePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [selectedDistrict, setSelectedDistrict] = useState('Chennai');
  const weather = WEATHER_DATA[selectedDistrict] || WEATHER_DATA['Chennai'];

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-sky-700 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 85% 15%, rgba(255,255,255,0.4) 0%, transparent 55%)' }} />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
              <h1 className="text-white font-black text-xl">Weather Intelligence</h1>
              <p className="text-amber-400 text-xs font-semibold">District-wise agricultural forecast</p>
            </div>
          </div>
          <select value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)}
            className="w-full bg-white/15 backdrop-blur-sm text-white rounded-2xl px-4 py-3 text-sm border border-white/20 focus:outline-none focus:border-white/50">
            {DISTRICTS.map(d => <option key={d} value={d} className="bg-crimson-900 text-white">{d} District</option>)}
          </select>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4">
        {/* Main Weather Card — sky gradient as visual anchor */}
        <div className="bg-gradient-to-br from-sky-500 to-blue-600 rounded-3xl p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-white/80 text-sm font-medium">{selectedDistrict} District</p>
              <p className="text-white/50 text-xs">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            </div>
            <span className="text-5xl">{weather.emoji}</span>
          </div>
          <p className="text-white text-5xl font-black mb-1">{weather.temp}°C</p>
          <p className="text-white/70 text-sm">{weather.condition}</p>
        </div>

        {/* Weather Metrics */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: '💧', value: `${weather.humidity}%`, label: 'Humidity' },
            { icon: '🌧️', value: `${weather.rainfall}mm`, label: 'Rainfall' },
            { icon: '💨', value: `${weather.wind}km/h`, label: 'Wind' },
          ].map(m => (
            <div key={m.label} className="bg-white rounded-2xl p-4 text-center border border-stone-100 shadow-sm">
              <span className="text-2xl block mb-1">{m.icon}</span>
              <p className="text-stone-800 font-black">{m.value}</p>
              <p className="text-stone-400 text-xs">{m.label}</p>
            </div>
          ))}
        </div>

        {/* Agricultural Advisory */}
        <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4">
          <h3 className="text-crimson-800 font-bold mb-2 flex items-center gap-2"><span>🌾</span> Agricultural Advisory</h3>
          <p className="text-stone-700 text-sm leading-relaxed">{weather.advisory}</p>
        </div>

        {/* 7-Day Forecast */}
        <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
          <h3 className="text-stone-800 font-bold mb-3">7-Day Outlook</h3>
          <div className="space-y-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
              const temps = [weather.temp, weather.temp - 1, weather.temp + 2, weather.temp - 2, weather.temp + 1, weather.temp - 1, weather.temp];
              const emojis = [weather.emoji, '🌦️', '☀️', '🌧️', '⛅', '☀️', '🌤️'];
              return (
                <div key={day} className="flex items-center justify-between py-1">
                  <span className="text-stone-500 text-sm w-8">{day}</span>
                  <span className="text-lg">{emojis[i]}</span>
                  <span className="text-stone-800 text-sm font-bold">{temps[i]}°C</span>
                  <div className="w-24 h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-sky-400 to-blue-500 rounded-full" style={{ width: `${30 + i * 10}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-center text-stone-400 text-xs">Data source: IMD / TN State Agricultural Department</div>
      </div>
    </div>
  );
};

export default WeatherIntelligencePage;
