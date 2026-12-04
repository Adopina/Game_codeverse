import React, { useState, useEffect } from 'react';
import { useProgressionStore, LOGICAL_FOREST_LEVELS } from '@/stores/useProgressionStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { soundManager } from '@/utils/audio';
import {
  Code2,
  Play,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  X,
  Bot,
  Flame,
  RefreshCw,
  Check
} from 'lucide-react';

export const VisualCodingWorkspace: React.FC = () => {
  const isCodingWorkspaceOpen = useProgressionStore((s) => s.isCodingWorkspaceOpen);
  const activeLevelId = useProgressionStore((s) => s.activeLevelId);
  const closeCodingWorkspace = useProgressionStore((s) => s.closeCodingWorkspace);
  const completeCurrentLevel = useProgressionStore((s) => s.completeCurrentLevel);
  const addXp = usePlayerStore((s) => s.addXp);

  const [showHint, setShowHint] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [puzzleSuccess, setPuzzleSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Gamified Puzzle States
  // 1.1 Number Gate
  const [gateLanternCount, setGateLanternCount] = useState<number>(0);

  // 1.2 Counting Garden
  const [gardenSequence, setGardenSequence] = useState<number[]>([4, 1, 3, 2, 5]);

  // 1.3 Odd-Even Bridge
  const [selectedKeystones, setSelectedKeystones] = useState<number[]>([]);

  // 1.4 Market Scale
  const [selectedOperator, setSelectedOperator] = useState<string | null>(null);

  // 1.5 Village Heartstone
  const [heartstonePrism, setHeartstonePrism] = useState<number | null>(null);

  // 2.1 Variable Chests
  const [chestGold, setChestGold] = useState<any>(null);
  const [chestGem, setChestGem] = useState<any>(null);

  // 2.2 Type Foundry
  const [foundrySlots, setFoundrySlots] = useState<{ [key: string]: string }>({
    integer: '',
    float: '',
    string: '',
    boolean: ''
  });

  // 2.3 Scope Caverns
  const [scopeRouted, setScopeRouted] = useState<boolean>(false);

  // 2.4 Value Swap
  const [pedestalA, setPedestalA] = useState<number>(10);
  const [pedestalB, setPedestalB] = useState<number>(20);
  const [tempPedestal, setTempPedestal] = useState<number | null>(null);

  // 2.5 Memory Tree
  const [memoryRoots, setMemoryRoots] = useState<{ [key: string]: boolean }>({
    logic: false,
    numbers: false,
    types: false,
    state: false
  });

  const currentLevel = LOGICAL_FOREST_LEVELS[activeLevelId] || LOGICAL_FOREST_LEVELS['1.1'];

  // Reset state when active level changes
  useEffect(() => {
    setPuzzleSuccess(false);
    setErrorMessage(null);
    setShowHint(false);
    setIsRunning(false);

    // Initial values per level
    setGateLanternCount(0);
    setGardenSequence([4, 1, 3, 2, 5]);
    setSelectedKeystones([]);
    setSelectedOperator(null);
    setHeartstonePrism(null);
    setChestGold(null);
    setChestGem(null);
    setFoundrySlots({ integer: '', float: '', string: '', boolean: '' });
    setScopeRouted(false);
    setPedestalA(10);
    setPedestalB(20);
    setTempPedestal(null);
    setMemoryRoots({ logic: false, numbers: false, types: false, state: false });
  }, [activeLevelId]);

  if (!isCodingWorkspaceOpen) return null;

  // Verification and completion runner
  const handleSolve = () => {
    setIsRunning(true);
    setErrorMessage(null);

    setTimeout(() => {
      let isCorrect = false;
      let error = '';

      switch (activeLevelId) {
        case '1.1':
          if (gateLanternCount === 5) isCorrect = true;
          else error = `Charged ${gateLanternCount}/5 lanterns. You must charge exactly 5 lanterns to unlock the gate!`;
          break;

        case '1.2':
          if (gardenSequence.every((val, idx) => val === idx + 1)) isCorrect = true;
          else error = 'The seedlings are out of order. Sequence them from smallest to largest: 1, 2, 3, 4, 5!';
          break;

        case '1.3':
          const evens = selectedKeystones.filter((n) => n % 2 === 0);
          if (selectedKeystones.length === 2 && evens.length === 2) isCorrect = true;
          else error = 'Bridge foundation unbalanced! You must select only EVEN keystones (4 and 8) to lock the arches.';
          break;

        case '1.4':
          if (selectedOperator === '>') isCorrect = true;
          else error = 'Incorrect comparison! 12 apples is GREATER THAN (>) 8 berries.';
          break;

        case '1.5':
          if (heartstonePrism === 5) isCorrect = true;
          else error = 'Energy deficit! Base input is 3. Select the +5 amplifier prism to achieve the required 8 units.';
          break;

        case '2.1':
          if (chestGold === 100 && chestGem === 'Ruby') isCorrect = true;
          else error = 'Assign 100 gold coins to chest_gold and "Ruby" to chest_gem!';
          break;

        case '2.2':
          if (
            foundrySlots.integer === '42' &&
            foundrySlots.float === '3.14' &&
            foundrySlots.string === "'CODEVERSE'" &&
            foundrySlots.boolean === 'true'
          ) {
            isCorrect = true;
          } else {
            error = 'Data type mismatch! Align integers (42), floats (3.14), strings ("CODEVERSE"), and booleans (true).';
          }
          break;

        case '2.3':
          if (scopeRouted) isCorrect = true;
          else error = 'Connect the global energy channel to reach the external altar!';
          break;

        case '2.4':
          if (pedestalA === 20 && pedestalB === 10) isCorrect = true;
          else error = 'Swap incomplete! Pedestal A must hold 20 and Pedestal B must hold 10 using the temp holder.';
          break;

        case '2.5':
          if (Object.values(memoryRoots).every(Boolean)) isCorrect = true;
          else error = 'All 4 Memory Tree root conduits must be activated to restore the forest!';
          break;

        default:
          isCorrect = true;
          break;
      }

      setIsRunning(false);

      if (isCorrect) {
        setPuzzleSuccess(true);
        soundManager.playCelestialChime();
        addXp(100);
        completeCurrentLevel();
      } else {
        setErrorMessage(error);
        soundManager.playNetworkCollapse();
      }
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-xl pointer-events-auto select-none animate-in fade-in duration-200">
      <div className="w-full max-w-5xl h-[92vh] max-h-[860px] rounded-3xl border-2 border-emerald-500/50 bg-slate-950/95 shadow-[0_0_60px_rgba(16,185,129,0.25)] flex flex-col overflow-hidden relative">
        {/* ------------------------------------------------------------- */}
        {/* HEADER BAR */}
        {/* ------------------------------------------------------------- */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-emerald-500/30 bg-slate-900/70">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg border border-white/20">
              <Code2 className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-300 font-mono">
                  {currentLevel.region === 'number-village' ? 'Number Village' : 'Variable Valley'}
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full font-mono">
                  Trial {currentLevel.id} of 10
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white">{currentLevel.title}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHint(!showHint)}
              className="px-3.5 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold flex items-center gap-2 transition-all shadow-md active:scale-95"
            >
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <span>{showHint ? 'Hide Hint' : 'Byte-7 Hint'}</span>
            </button>

            <button
              onClick={closeCodingWorkspace}
              className="p-2.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-all shadow"
              title="Close Trial"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* ------------------------------------------------------------- */}
        {/* MAIN PUZZLE WORKSPACE BODY */}
        {/* ------------------------------------------------------------- */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* LEFT: STORY BRIEF & BYTE-7 COMPANION GUIDE (Col span 4) */}
          <div className="md:col-span-4 border-r border-slate-800/80 bg-slate-950/70 p-5 flex flex-col justify-between overflow-y-auto">
            <div className="flex flex-col gap-4">
              {/* Mission Scenario Box */}
              <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 font-mono block mb-1">
                  Environmental Condition
                </span>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
                  {currentLevel.storyCondition}
                </p>
              </div>

              {/* Core Concept Rule */}
              <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/30">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400 font-mono block mb-1">
                  Computational Rule
                </span>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                  {currentLevel.learnText}
                </p>
              </div>

              {/* Byte-7 Companion Dynamic Hint */}
              {showHint && (
                <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/40 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Bot className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-amber-300">Byte-7's Neural Guidance</span>
                  </div>
                  <p className="text-xs text-amber-100/90 leading-relaxed font-sans">
                    {currentLevel.validateSolution([]).hint || currentLevel.createText}
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Byte-7 Status Card */}
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-400/50 flex items-center justify-center">
                <Bot className="w-5 h-5 text-cyan-300 animate-pulse" />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">Byte-7 Active</span>
                <span className="text-[10px] font-mono text-cyan-400">
                  {puzzleSuccess ? 'Circuit Stabilized! Ready to restore.' : 'Monitoring energy frequencies...'}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: INTERACTIVE GAMIFIED PUZZLE BOARD (Col span 8) */}
          <div className="md:col-span-8 bg-slate-900/40 p-5 sm:p-7 flex flex-col justify-between overflow-y-auto">
            {/* SUCCESS BANNER */}
            {puzzleSuccess ? (
              <div className="my-auto p-8 rounded-3xl bg-gradient-to-br from-emerald-950/80 to-slate-950 border-2 border-emerald-400 text-center flex flex-col items-center justify-center gap-4 animate-in zoom-in-95 duration-300 shadow-2xl">
                <div className="w-16 h-16 rounded-3xl bg-emerald-400 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white">Trial Completed!</h3>
                  <p className="text-sm text-emerald-300 mt-1 max-w-md mx-auto">
                    {currentLevel.restoreText}
                  </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-mono font-bold">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>+100 Restorer XP Awarded • World Synchronized</span>
                </div>
                <button
                  onClick={closeCodingWorkspace}
                  className="mt-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-sm uppercase tracking-wider hover:scale-105 active:scale-95 transition-all shadow-xl"
                >
                  Return to 3D World
                </button>
              </div>
            ) : (
              <>
                {/* ------------------------------------------------------------- */}
                {/* GAMIFIED LEVEL-SPECIFIC PUZZLE INTERACTION PANELS */}
                {/* ------------------------------------------------------------- */}
                <div className="flex-1 flex flex-col justify-center py-4">
                  {/* LEVEL 1.1: NUMBER GATE LANTERNS */}
                  {activeLevelId === '1.1' && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="text-center">
                        <span className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">
                          Stone Counter Mechanism
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">
                          Charge the 5 Entrance Lantern Sockets
                        </h4>
                      </div>

                      {/* Visual Lantern Array */}
                      <div className="flex items-center gap-4 sm:gap-6">
                        {[1, 2, 3, 4, 5].map((idx) => {
                          const isLit = idx <= gateLanternCount;
                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                soundManager.playSelectSound();
                                setGateLanternCount(idx);
                              }}
                              className={`w-14 h-24 rounded-2xl border-2 flex flex-col items-center justify-between p-2.5 transition-all hover:scale-105 ${
                                isLit
                                  ? 'bg-amber-950/60 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.4)]'
                                  : 'bg-slate-900 border-slate-700'
                              }`}
                            >
                              <Flame
                                className={`w-6 h-6 transition-all ${
                                  isLit ? 'text-amber-400 animate-bounce' : 'text-slate-600'
                                }`}
                              />
                              <span
                                className={`text-xs font-mono font-bold ${
                                  isLit ? 'text-amber-300' : 'text-slate-500'
                                }`}
                              >
                                #{idx}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Stepper Controls */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            soundManager.playSelectSound();
                            setGateLanternCount((c) => Math.max(0, c - 1));
                          }}
                          className="px-4 py-2 rounded-xl bg-slate-800 text-white font-bold text-sm hover:bg-slate-700"
                        >
                          - 1 Stone
                        </button>
                        <span className="text-sm font-mono font-bold text-cyan-300 px-4">
                          {gateLanternCount} / 5 Stones
                        </span>
                        <button
                          onClick={() => {
                            soundManager.playSelectSound();
                            setGateLanternCount((c) => Math.min(5, c + 1));
                          }}
                          className="px-4 py-2 rounded-xl bg-slate-800 text-white font-bold text-sm hover:bg-slate-700"
                        >
                          + 1 Stone
                        </button>
                      </div>
                    </div>
                  )}

                  {/* LEVEL 1.2: COUNTING GARDEN SEQUENCE */}
                  {activeLevelId === '1.2' && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="text-center">
                        <span className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">
                          Sequential Seed Planting
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">
                          Sort Seedlings into Ascending Order [1, 2, 3, 4, 5]
                        </h4>
                      </div>

                      {/* Pots Array */}
                      <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
                        {gardenSequence.map((val, idx) => (
                          <div
                            key={idx}
                            className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 w-24"
                          >
                            <span className="text-[10px] font-mono text-emerald-400">Pot {idx + 1}</span>
                            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-emerald-400/60 flex items-center justify-center font-black text-xl text-white shadow">
                              {val}
                            </div>
                            {/* Reorder Buttons */}
                            <div className="flex items-center gap-1">
                              {idx > 0 && (
                                <button
                                  onClick={() => {
                                    soundManager.playSelectSound();
                                    const next = [...gardenSequence];
                                    const temp = next[idx - 1];
                                    next[idx - 1] = next[idx];
                                    next[idx] = temp;
                                    setGardenSequence(next);
                                  }}
                                  className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 hover:text-white"
                                >
                                  ◀
                                </button>
                              )}
                              {idx < gardenSequence.length - 1 && (
                                <button
                                  onClick={() => {
                                    soundManager.playSelectSound();
                                    const next = [...gardenSequence];
                                    const temp = next[idx + 1];
                                    next[idx + 1] = next[idx];
                                    next[idx] = temp;
                                    setGardenSequence(next);
                                  }}
                                  className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 hover:text-white"
                                >
                                  ▶
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* LEVEL 1.3: ODD-EVEN BRIDGE KEYSTONES */}
                  {activeLevelId === '1.3' && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="text-center">
                        <span className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">
                          Balanced Keystone Foundations
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">
                          Select the Two EVEN Keystones to Balance the Arch
                        </h4>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[
                          { val: 3, type: 'Odd' },
                          { val: 4, type: 'Even' },
                          { val: 7, type: 'Odd' },
                          { val: 8, type: 'Even' }
                        ].map((k) => {
                          const isSelected = selectedKeystones.includes(k.val);
                          return (
                            <button
                              key={k.val}
                              onClick={() => {
                                soundManager.playSelectSound();
                                if (isSelected) {
                                  setSelectedKeystones(selectedKeystones.filter((n) => n !== k.val));
                                } else {
                                  if (selectedKeystones.length < 2) {
                                    setSelectedKeystones([...selectedKeystones, k.val]);
                                  }
                                }
                              }}
                              className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                                isSelected
                                  ? 'bg-cyan-950/60 border-cyan-400 shadow-lg shadow-cyan-500/25 scale-105'
                                  : 'bg-slate-900 border-slate-700 hover:border-slate-500'
                              }`}
                            >
                              <span className="text-2xl font-black text-white">{k.val}</span>
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                                  k.type === 'Even'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                    : 'bg-rose-950 text-rose-400 border border-rose-800'
                                }`}
                              >
                                {k.type}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <span className="text-xs font-mono text-slate-400">
                        Selected: {selectedKeystones.join(', ') || 'None'} (Requires 2 Even Keystones)
                      </span>
                    </div>
                  )}

                  {/* LEVEL 1.4: GREATER-LESSER MARKET BALANCE */}
                  {activeLevelId === '1.4' && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="text-center">
                        <span className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">
                          Market Balance Scale
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">
                          Select the Relational Operator: 12 [ ? ] 8
                        </h4>
                      </div>

                      {/* Scale Display */}
                      <div className="flex items-center gap-6 p-6 rounded-3xl bg-slate-950/80 border border-slate-800">
                        <div className="text-center p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40">
                          <span className="text-3xl font-black text-white block">12</span>
                          <span className="text-[10px] font-mono text-amber-300">Left Basket</span>
                        </div>

                        <div className="w-14 h-14 rounded-2xl bg-cyan-950 border-2 border-cyan-400 flex items-center justify-center text-3xl font-black text-cyan-300 shadow">
                          {selectedOperator || '?'}
                        </div>

                        <div className="text-center p-4 rounded-2xl bg-sky-950/40 border border-sky-500/40">
                          <span className="text-3xl font-black text-white block">8</span>
                          <span className="text-[10px] font-mono text-sky-300">Right Basket</span>
                        </div>
                      </div>

                      {/* Operator Runes */}
                      <div className="flex items-center gap-3">
                        {['>', '<', '='].map((op) => (
                          <button
                            key={op}
                            onClick={() => {
                              soundManager.playSelectSound();
                              setSelectedOperator(op);
                            }}
                            className={`w-14 h-14 rounded-2xl border font-black text-2xl transition-all ${
                              selectedOperator === op
                                ? 'bg-cyan-500 text-slate-950 border-white shadow-lg shadow-cyan-500/30 scale-105'
                                : 'bg-slate-900 border-slate-700 text-white hover:border-cyan-400'
                            }`}
                          >
                            {op}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* LEVEL 1.5: VILLAGE HEARTSTONE ARITHMETIC */}
                  {activeLevelId === '1.5' && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="text-center">
                        <span className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">
                          Heartstone Resonance Conduit
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">
                          Route 8 Energy Units (Base Input: 3 Units)
                        </h4>
                      </div>

                      <div className="flex items-center gap-4 p-5 rounded-3xl bg-slate-950/80 border border-slate-800">
                        <div className="px-4 py-2 rounded-xl bg-slate-900 text-white font-mono font-bold">
                          Input: 3
                        </div>
                        <span className="text-xl font-bold text-slate-400">+</span>
                        <div className="w-16 h-12 rounded-xl bg-emerald-950 border-2 border-emerald-400 flex items-center justify-center font-bold text-lg text-emerald-300">
                          {heartstonePrism !== null ? `+${heartstonePrism}` : '?'}
                        </div>
                        <span className="text-xl font-bold text-slate-400">=</span>
                        <div className="px-4 py-2 rounded-xl bg-emerald-900/60 text-emerald-200 font-mono font-bold border border-emerald-500/40">
                          Target: 8
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {[2, 5, 7].map((num) => (
                          <button
                            key={num}
                            onClick={() => {
                              soundManager.playSelectSound();
                              setHeartstonePrism(num);
                            }}
                            className={`px-5 py-3 rounded-2xl border font-bold text-sm transition-all ${
                              heartstonePrism === num
                                ? 'bg-emerald-400 text-slate-950 border-white shadow-lg shadow-emerald-500/30 scale-105'
                                : 'bg-slate-900 border-slate-700 text-white hover:border-emerald-400'
                            }`}
                          >
                            +{num} Prism
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* LEVEL 2.1: VARIABLE CHESTS */}
                  {activeLevelId === '2.1' && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="text-center">
                        <span className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">
                          Memory Variable Containers
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">
                          Assign 100 to chest_gold and "Ruby" to chest_gem
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-md">
                        <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/40 flex flex-col items-center gap-3">
                          <span className="text-xs font-mono font-bold text-amber-300">chest_gold</span>
                          <div className="w-full h-14 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-black text-lg text-white">
                            {chestGold !== null ? chestGold : 'Empty'}
                          </div>
                          <div className="flex gap-2">
                            {[100, 50].map((v) => (
                              <button
                                key={v}
                                onClick={() => setChestGold(v)}
                                className="px-3 py-1 rounded bg-slate-800 text-xs text-white hover:bg-slate-700"
                              >
                                Set {v}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/40 flex flex-col items-center gap-3">
                          <span className="text-xs font-mono font-bold text-rose-300">chest_gem</span>
                          <div className="w-full h-14 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-black text-lg text-white">
                            {chestGem !== null ? `"${chestGem}"` : 'Empty'}
                          </div>
                          <div className="flex gap-2">
                            {['Ruby', 'Glass'].map((v) => (
                              <button
                                key={v}
                                onClick={() => setChestGem(v)}
                                className="px-3 py-1 rounded bg-slate-800 text-xs text-white hover:bg-slate-700"
                              >
                                Set "{v}"
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* LEVEL 2.2: TYPE FOUNDRY */}
                  {activeLevelId === '2.2' && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="text-center">
                        <span className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">
                          Elemental Type Foundry
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">
                          Slot the 4 Raw Data Ingots into their Type Crucibles
                        </h4>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
                        {[
                          { key: 'integer', label: 'INTEGER', expect: '42' },
                          { key: 'float', label: 'FLOAT', expect: '3.14' },
                          { key: 'string', label: 'STRING', expect: "'CODEVERSE'" },
                          { key: 'boolean', label: 'BOOLEAN', expect: 'true' }
                        ].map((t) => (
                          <div
                            key={t.key}
                            className="p-3 rounded-2xl bg-slate-950 border border-slate-700 flex flex-col items-center gap-2"
                          >
                            <span className="text-[10px] font-mono text-cyan-400">{t.label}</span>
                            <div className="w-full h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-sm text-white">
                              {foundrySlots[t.key] || 'Empty'}
                            </div>
                            <button
                              onClick={() => {
                                soundManager.playSelectSound();
                                setFoundrySlots({ ...foundrySlots, [t.key]: t.expect });
                              }}
                              className="px-2 py-1 rounded bg-cyan-950 text-[10px] text-cyan-300 border border-cyan-800 hover:bg-cyan-900"
                            >
                              Insert {t.expect}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* LEVEL 2.3: SCOPE CAVERNS */}
                  {activeLevelId === '2.3' && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="text-center">
                        <span className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">
                          Variable Scope Conduits
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">
                          Route Global Variable to External Altar
                        </h4>
                      </div>

                      <div className="p-6 rounded-3xl bg-slate-950 border border-purple-500/40 flex flex-col items-center gap-4">
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-mono text-purple-300">global_energy = 100</span>
                          <button
                            onClick={() => {
                              soundManager.playSelectSound();
                              setScopeRouted(!scopeRouted);
                            }}
                            className={`px-4 py-2 rounded-xl font-bold text-xs uppercase ${
                              scopeRouted
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {scopeRouted ? 'Channel Connected' : 'Connect Global Scope'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* LEVEL 2.4: VALUE SWAP */}
                  {activeLevelId === '2.4' && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="text-center">
                        <span className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">
                          Three-Pedestal Variable Swap
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">
                          Swap Pedestal A (10) and Pedestal B (20) using temp
                        </h4>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-700 text-center w-28">
                          <span className="text-[10px] font-mono text-cyan-400 block mb-1">Pedestal A</span>
                          <span className="text-2xl font-black text-white">{pedestalA}</span>
                        </div>
                        <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-center w-28">
                          <span className="text-[10px] font-mono text-amber-300 block mb-1">temp</span>
                          <span className="text-2xl font-black text-amber-300">
                            {tempPedestal !== null ? tempPedestal : '--'}
                          </span>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-700 text-center w-28">
                          <span className="text-[10px] font-mono text-cyan-400 block mb-1">Pedestal B</span>
                          <span className="text-2xl font-black text-white">{pedestalB}</span>
                        </div>
                      </div>

                      {/* Swap Step Buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            soundManager.playSelectSound();
                            setTempPedestal(pedestalA);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-mono text-slate-200 hover:bg-slate-700"
                        >
                          1. temp = A
                        </button>
                        <button
                          onClick={() => {
                            soundManager.playSelectSound();
                            setPedestalA(pedestalB);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-mono text-slate-200 hover:bg-slate-700"
                        >
                          2. A = B
                        </button>
                        <button
                          onClick={() => {
                            soundManager.playSelectSound();
                            if (tempPedestal !== null) setPedestalB(tempPedestal);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-mono text-slate-200 hover:bg-slate-700"
                        >
                          3. B = temp
                        </button>
                      </div>
                    </div>
                  )}

                  {/* LEVEL 2.5: MEMORY TREE RESTORATION */}
                  {activeLevelId === '2.5' && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="text-center">
                        <span className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">
                          Ancient Memory Tree Restoration
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">
                          Energize all 4 Great Memory Root Conduits
                        </h4>
                      </div>

                      <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                        {[
                          { key: 'logic', name: 'Root of Logic' },
                          { key: 'numbers', name: 'Root of Numbers' },
                          { key: 'types', name: 'Root of Types' },
                          { key: 'state', name: 'Root of State' }
                        ].map((r) => {
                          const active = memoryRoots[r.key];
                          return (
                            <button
                              key={r.key}
                              onClick={() => {
                                soundManager.playSelectSound();
                                setMemoryRoots({ ...memoryRoots, [r.key]: !active });
                              }}
                              className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                                active
                                  ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200 shadow-lg'
                                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                              }`}
                            >
                              <span className="text-xs font-bold">{r.name}</span>
                              <div
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  active ? 'bg-emerald-400 border-white text-slate-950' : 'border-slate-600'
                                }`}
                              >
                                {active && <Check className="w-3 h-3" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* ERROR NOTIFICATION */}
                {errorMessage && (
                  <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2.5 animate-in fade-in duration-150 mb-3">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* BOTTOM ACTION BAR */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                  <div className="text-xs text-slate-500 font-mono">
                    Engage the physical components to satisfy computational conditions.
                  </div>

                  <button
                    onClick={handleSolve}
                    disabled={isRunning}
                    className="px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-emerald-500/25"
                  >
                    {isRunning ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                        <span>Verifying Circuit...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current text-slate-950" />
                        <span>Execute Solution</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualCodingWorkspace;
