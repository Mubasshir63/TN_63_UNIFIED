import React from 'react';
import HandshakeIntro from './HandshakeIntro';
import Patrons from './Patrons';

// Clean light screen: the two hands join and shake, a Tamil Nadu outline draws behind them, then the name and words appear.
const SplashScreen: React.FC = () => (
  <div className="w-screen h-screen flex flex-col items-center justify-center relative overflow-hidden text-ink-900" style={{ background: 'radial-gradient(circle at 50% 42%, #FFFDF3 0%, #FFF3CF 70%, #FFE9A8 100%)' }}>
    <style>{`
      @keyframes spUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
      @keyframes spBar { 0% { transform: translateX(-100%); } 100% { transform: translateX(300%); } }
      .sp-name { opacity:0; animation: spUp .7s ease-out 3.0s forwards; }
      .sp-tag { opacity:0; animation: spUp .7s ease-out 3.4s forwards; }
      .sp-en { opacity:0; animation: spUp .7s ease-out 3.8s forwards; }
      .sp-ta { opacity:0; animation: spUp .7s ease-out 4.2s forwards; }
    `}</style>

    <Patrons size={56} delay="0.2s" />

    <div className="relative z-10"><HandshakeIntro size={250} tile={false} /></div>

    <h1 className="sp-name relative z-10 mt-12 text-5xl font-black tracking-tight text-crimson-700">Unified</h1>
    <p className="sp-tag relative z-10 mt-2 text-xs font-bold tracking-[0.22em] uppercase text-ink-500">Your voice. Your government.</p>

    <div className="absolute bottom-14 inset-x-0 text-center px-6">
      <p className="sp-en text-[11px] font-black tracking-[0.18em] uppercase text-crimson-800">Government of Tamil Nadu Initiative</p>
      <p className="sp-ta mt-1 text-sm font-bold text-crimson-800/80">தமிழ்நாடு அரசு முயற்சி</p>
    </div>
    <div className="sp-en absolute bottom-6 w-24 h-1 rounded-full bg-crimson-700/15 overflow-hidden">
      <div className="h-full w-1/3 rounded-full bg-crimson-600" style={{ animation: 'spBar 1.4s ease-in-out infinite' }} />
    </div>
  </div>
);

export default SplashScreen;
