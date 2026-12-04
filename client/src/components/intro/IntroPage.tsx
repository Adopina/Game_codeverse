import React, { useState, useEffect } from 'react';
import { useGameStore } from '@/stores/useGameStore';
import { soundManager } from '@/utils/audio';
import { Sparkles, Volume2, VolumeX, Play, Shield } from 'lucide-react';

export const IntroPage: React.FC = () => {
  const startIntroCinematic = useGameStore((s) => s.startIntroCinematic);
  const [isMuted, setIsMuted] = useState(soundManager.getMuted());
  const [isEntering, setIsEntering] = useState(false);

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundManager.playHoverSound();
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  const handleStartGame = () => {
    if (isEntering) return;
    setIsEntering(true);
    soundManager.playCelestialChime();

    setTimeout(() => {
      startIntroCinematic();
    }, 600);
  };

  // Keyboard support: Space or Enter immediately starts game
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleStartGame();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEntering]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none transition-all duration-700 bg-slate-950 ${
        isEntering ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Dynamic 3D Atmospheric Background */}
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <img
          src="/assets/codeverse_hero.jpg"
          alt="CODEVERSE Universe"
          className="w-full h-full object-cover object-center filter brightness-[0.92] contrast-[1.08] transform scale-105 transition-transform duration-[12s] ease-out hover:scale-110"
        />
        {/* Layered Cinematic Vignettes & Fog */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-slate-950/60" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_30%,_rgba(2,6,23,0.75)_100%)]" />
      </div>

      {/* Floating Ethereal Pollen / Energy Embers */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-cyan-300 shadow-[0_0_10px_#38bdf8] animate-float-slow"
            style={{
              width: `${(i % 3) * 2 + 3}px`,
              height: `${(i % 3) * 2 + 3}px`,
              top: `${(i * 17) % 90}%`,
              left: `${(i * 21) % 95}%`,
              opacity: 0.35 + (i % 6) * 0.1,
              animationDelay: `${i * 0.35}s`,
              animationDuration: `${4 + (i % 5)}s`
            }}
          />
        ))}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TOP BAR: Logo (Left) and Sound Toggle (Right) */}
      {/* ------------------------------------------------------------- */}
      <header className="flex items-center justify-between w-full px-8 py-7 md:px-16 z-10">
        {/* TOP LEFT: Logo + THE EIGHT KINGDOMS */}
        <div className="flex items-center gap-3.5 group cursor-default">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-cyan-400 to-blue-600 flex items-center justify-center shadow-xl shadow-cyan-950/50 border border-white/20 transform group-hover:rotate-6 transition-transform">
            <Sparkles className="w-5 h-5 text-slate-950" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-black tracking-widest text-white uppercase drop-shadow font-sans">
              CODEVERSE
            </span>
            <span className="text-[10px] font-mono tracking-widest text-cyan-300 uppercase font-semibold">
              THE EIGHT KINGDOMS
            </span>
          </div>
        </div>

        {/* TOP RIGHT: Sound Toggle */}
        <button
          onClick={handleToggleMute}
          onMouseEnter={() => soundManager.playHoverSound()}
          className="glass-panel px-4 py-2.5 rounded-2xl border border-white/10 hover:border-cyan-400/50 text-slate-200 hover:text-white transition-all flex items-center gap-2.5 text-xs font-semibold shadow-lg hover:shadow-cyan-950/40 active:scale-95"
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-rose-400" />
              <span className="hidden sm:inline text-rose-300">Sound: Muted</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span className="hidden sm:inline text-cyan-300">Sound: ON</span>
            </>
          )}
        </button>
      </header>

      {/* ------------------------------------------------------------- */}
      {/* CENTER: Title, Tagline & Narrative Introduction */}
      {/* ------------------------------------------------------------- */}
      <main className="flex flex-col items-center justify-center text-center px-6 max-w-4xl mx-auto my-auto z-10">
        {/* Subtitle Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-950/80 border border-cyan-400/40 shadow-2xl mb-5 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-xs font-bold tracking-widest uppercase text-cyan-300 font-mono">
            Enchanted Futuristic RPG
          </span>
        </div>

        {/* Grand Title */}
        <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight text-white drop-shadow-[0_12px_35px_rgba(0,0,0,0.9)] font-sans">
          <span className="bg-gradient-to-r from-amber-200 via-sky-200 to-emerald-300 bg-clip-text text-transparent">
            CODEVERSE
          </span>
        </h1>

        {/* Tagline */}
        <h2 className="text-lg sm:text-2xl md:text-3xl text-amber-300 font-bold tracking-wide mt-3 drop-shadow-[0_2px_12px_rgba(245,158,11,0.5)]">
          Restore the Connections. Rediscover the Knowledge.
        </h2>

        {/* Brief Narrative Introduction */}
        <p className="text-sm sm:text-base md:text-lg text-slate-200/90 font-normal tracking-normal mt-3 max-w-2xl leading-relaxed drop-shadow">
          Beyond the boundaries of the digital horizon, eight extraordinary technology realms were shattered by the Great Disconnection. Awaken the Core Nexus and forge the path forward.
        </p>

        {/* ------------------------------------------------------------- */}
        {/* BOTTOM CENTER: START GAME Button */}
        {/* ------------------------------------------------------------- */}
        <div className="mt-12 flex flex-col items-center gap-3">
          <div className="relative group cursor-pointer" onClick={handleStartGame}>
            {/* Outer Pulsing Radial Aura */}
            <div className="absolute -inset-3 rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 opacity-75 blur-xl group-hover:opacity-100 group-hover:blur-2xl transition duration-500 animate-pulse" />

            {/* Main START GAME Button */}
            <button
              onClick={handleStartGame}
              onMouseEnter={() => soundManager.playHoverSound()}
              disabled={isEntering}
              className="relative px-12 py-5 sm:px-16 sm:py-6 bg-gradient-to-r from-cyan-500 via-sky-600 to-emerald-500 text-slate-950 font-black text-xl sm:text-2xl md:text-3xl rounded-full shadow-2xl flex items-center gap-4 border-2 border-white/50 transform group-hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <Sparkles className="w-7 h-7 text-amber-200 animate-bounce" />
              <span className="tracking-widest uppercase font-extrabold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                {isEntering ? 'Awakening Universe...' : 'START GAME'}
              </span>
              <Play className="w-6 h-6 text-white fill-white ml-1 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Keyboard shortcut hint */}
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-200/80 drop-shadow mt-1">
            <span className="hidden sm:inline">Press</span>
            <kbd className="px-2 py-0.5 bg-slate-900/80 rounded border border-cyan-500/40 text-[11px] text-cyan-300 shadow">
              SPACE
            </kbd>
            <span className="hidden sm:inline">or</span>
            <kbd className="px-2 py-0.5 bg-slate-900/80 rounded border border-cyan-500/40 text-[11px] text-cyan-300 shadow">
              ENTER
            </kbd>
            <span>to begin</span>
          </div>
        </div>
      </main>

      {/* Footer Minimalist Ambient Bar */}
      <footer className="w-full px-8 py-5 md:px-16 border-t border-white/10 bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2 font-mono text-[11px] text-cyan-400/90">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span>Interactive 3D RPG • Educational Adventure</span>
          </div>
          <div className="font-mono text-[11px] text-slate-500">
            Powered by Three.js & Antigravity Game Engine
          </div>
        </div>
      </footer>
    </div>
  );
};
export default IntroPage;
