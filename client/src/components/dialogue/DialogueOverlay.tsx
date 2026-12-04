import React from 'react';
import { useGameStore } from '@/stores/useGameStore';
import { ChevronRight, Terminal, Bot } from 'lucide-react';

export const DialogueOverlay: React.FC = () => {
  const activeDialogue = useGameStore((s) => s.activeDialogue);
  const advanceDialogue = useGameStore((s) => s.advanceDialogue);
  const closeDialogue = useGameStore((s) => s.closeDialogue);

  if (!activeDialogue) return null;

  const currentLineItem = activeDialogue.lineItems?.[activeDialogue.currentLineIndex];
  const speaker = currentLineItem?.speaker || activeDialogue.speaker;
  const role = currentLineItem?.role || activeDialogue.role;
  const currentLine = currentLineItem?.text || activeDialogue.lines[activeDialogue.currentLineIndex];
  const isDrone = speaker.toLowerCase().includes('byte-7') || currentLineItem?.avatar === 'drone';

  const totalLines = activeDialogue.lineItems ? activeDialogue.lineItems.length : activeDialogue.lines.length;
  const isLastLine = activeDialogue.currentLineIndex === totalLines - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center pb-8 md:pb-12 px-4 bg-slate-950/40 backdrop-blur-sm pointer-events-auto">
      <div className="glass-panel w-full max-w-2xl rounded-3xl p-6 md:p-8 border-2 border-cyan-500/50 glow-cyan shadow-2xl relative animate-in fade-in slide-in-from-bottom-6 duration-200">
        {/* Speaker Badge */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg border ${
                isDrone
                  ? 'bg-gradient-to-br from-cyan-400 to-sky-600 border-white/30 text-slate-950'
                  : 'bg-gradient-to-br from-slate-900 to-cyan-950 border-cyan-500 text-cyan-300'
              }`}
            >
              {isDrone ? (
                <Bot className="w-6 h-6 text-white" />
              ) : (
                <Terminal className="w-6 h-6 text-cyan-400" />
              )}
            </div>
            <div>
              <h3 className="font-bold text-base md:text-lg text-white tracking-wide">{speaker}</h3>
              <p className="text-xs text-cyan-400 font-mono">{role}</p>
            </div>
          </div>

          <span className="text-xs font-mono text-slate-400">
            {activeDialogue.currentLineIndex + 1} / {totalLines}
          </span>
        </div>

        {/* Dialogue Speech Content */}
        <div className="text-slate-100 text-base md:text-lg leading-relaxed font-sans min-h-[70px] flex items-center">
          "{currentLine}"
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between mt-6 pt-3 border-t border-slate-800">
          <button
            onClick={closeDialogue}
            className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
          >
            Skip Dialogue
          </button>

          <button
            onClick={advanceDialogue}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-lg transition-all hover:scale-105 active:scale-95 text-sm"
          >
            <span>{isLastLine ? 'Start Exploration' : 'Continue'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
export default DialogueOverlay;
