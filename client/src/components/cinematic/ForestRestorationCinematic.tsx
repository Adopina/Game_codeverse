import React from 'react';
import { useProgressionStore } from '@/stores/useProgressionStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { soundManager } from '@/utils/audio';
import { Sparkles, Award, Radio, ArrowRight, ShieldCheck } from 'lucide-react';

export const ForestRestorationCinematic: React.FC = () => {
  const isPlaying = useProgressionStore((s) => s.isRestorationCinematicPlaying);
  const closeCinematic = useProgressionStore((s) => s.closeRestorationCinematic);
  const enterKingdom = useProgressionStore((s) => s.enterKingdom);
  const addXp = usePlayerStore((s) => s.addXp);

  if (!isPlaying) return null;

  const handleReturnToNexus = () => {
    addXp(500);
    soundManager.playCelestialChime();
    closeCinematic();
    enterKingdom('core-nexus');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-slate-950/90 backdrop-blur-xl pointer-events-auto select-none animate-in fade-in duration-500">
      <div className="w-full max-w-2xl rounded-3xl border-2 border-emerald-400 bg-gradient-to-b from-slate-900 to-slate-950 p-6 sm:p-8 shadow-[0_0_80px_rgba(16,185,129,0.35)] flex flex-col items-center text-center relative overflow-hidden">
        {/* Pulsing Luminous Backing Halo */}
        <div className="absolute -top-24 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none animate-pulse" />

        {/* Celebration Badge Icon */}
        <div className="relative mb-4">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-2xl border-2 border-white/40 animate-bounce">
            <Award className="w-10 h-10 text-slate-950" />
          </div>
          <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
        </div>

        {/* Title */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold uppercase tracking-widest mb-2">
          <ShieldCheck className="w-3.5 h-3.5" /> Kingdom Fully Restored
        </div>
        <h2 className="text-2xl sm:text-4xl font-black text-white tracking-wide">
          THE LOGICAL FOREST IS AWAKENED!
        </h2>

        {/* Story Narrative */}
        <p className="text-sm sm:text-base text-slate-300 max-w-lg mt-3 leading-relaxed">
          Through mastery of numerical sequences, logic comparisons, and variable memory streams, the ancient energy matrix has reconnected. Number Village and Variable Valley now thrum with living power!
        </p>

        {/* Mentor & Companion Reaction Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full my-6 text-left">
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/30">
            <span className="text-[10px] text-cyan-400 font-mono font-bold uppercase block">
              Professor Byte:
            </span>
            <p className="text-xs text-slate-200 mt-1 italic">
              "Magnificent, Restorer! The computational foundation is secure. You have proven the true power of structural reasoning."
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-amber-500/30">
            <span className="text-[10px] text-amber-400 font-mono font-bold uppercase block">
              Byte-7:
            </span>
            <p className="text-xs text-slate-200 mt-1 italic">
              "Beep-whirrr! Joy protocol maximum! Memory Tree bio-streams synchronized at 100%!"
            </p>
          </div>
        </div>

        {/* MYSTERIOUS SIGNAL CLUE BOX */}
        <div className="w-full p-4 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-left mb-6">
          <div className="flex items-center gap-2 text-rose-400 text-xs font-black uppercase tracking-wider mb-1">
            <Radio className="w-4 h-4 animate-pulse" />
            <span>Unidentified Resonance Detected</span>
          </div>
          <p className="text-xs text-slate-300 font-mono leading-relaxed">
            [TRANSMISSION]: "...01000100... The fracture was not an accident... What lies beyond the Java Kingdom gate is watching..."
          </p>
        </div>

        {/* Rewards Earned Bar */}
        <div className="flex items-center gap-4 text-xs font-mono text-emerald-300 mb-6 bg-slate-900/90 px-4 py-2 rounded-xl border border-emerald-500/20">
          <span>+500 Kingdom XP</span>
          <span>•</span>
          <span>Badge: Variable Keeper</span>
          <span>•</span>
          <span>Artifact: Heart Crystal</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <button
            onClick={closeCinematic}
            className="flex-1 sm:flex-initial px-6 py-3 rounded-2xl border border-slate-700 hover:bg-slate-800 text-slate-200 font-bold text-xs uppercase transition-colors"
          >
            Continue Exploring Forest
          </button>
          <button
            onClick={handleReturnToNexus}
            className="flex-1 sm:flex-initial px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-95"
          >
            <span>Return to Core Nexus</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
export default ForestRestorationCinematic;
