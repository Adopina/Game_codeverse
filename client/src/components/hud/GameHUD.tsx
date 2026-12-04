import React from 'react';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useGameStore } from '@/stores/useGameStore';
import { useProgressionStore, LOGICAL_FOREST_LEVELS } from '@/stores/useProgressionStore';
import { useQualityStore, QualityPreset } from '@/stores/useQualityStore';
import { soundManager } from '@/utils/audio';
import {
  Sparkles,
  HelpCircle,
  Compass,
  ArrowRight,
  Home,
  RotateCcw,
  Scroll,
  Globe,
  Package,
  Settings,
  CheckCircle2,
  Circle,
  Volume2,
  Sliders,
  X
} from 'lucide-react';
import type { CharacterId } from '@shared/types/player';
import { KINGDOMS } from '@shared/constants/kingdoms';
import { CelestialKingdomOrrery } from '@/components/kingdoms/CelestialKingdomOrrery';

export const GameHUD: React.FC = () => {
  const profile = usePlayerStore((s) => s.profile);
  const selectedCharacter = usePlayerStore((s) => s.selectedCharacter);
  const setCharacter = usePlayerStore((s) => s.setCharacter);
  const position = usePlayerStore((s) => s.position);
  const rotationY = usePlayerStore((s) => s.rotationY);
  const activeInteractable = usePlayerStore((s) => s.activeInteractable);
  const movementState = usePlayerStore((s) => s.movementState);

  // Kingdom & Progression State
  const currentKingdom = useProgressionStore((s) => s.currentKingdom);
  const enterKingdom = useProgressionStore((s) => s.enterKingdom);
  const activeLevelId = useProgressionStore((s) => s.activeLevelId);
  const completedLevelIds = useProgressionStore((s) => s.completedLevelIds);
  const openCodingWorkspace = useProgressionStore((s) => s.openCodingWorkspace);

  // Quality Preset State
  const qualityPreset = useQualityStore((s) => s.preset);
  const setQualityPreset = useQualityStore((s) => s.setPreset);

  // Game UI State
  const mainQuest = useGameStore((s) => s.mainQuest);
  const isQuestLogOpen = useGameStore((s) => s.isQuestLogOpen);
  const isKingdomsMapOpen = useGameStore((s) => s.isKingdomsMapOpen);
  const isInventoryOpen = useGameStore((s) => s.isInventoryOpen);
  const isSettingsOpen = useGameStore((s) => s.isSettingsOpen);
  const isControlsHelpOpen = useGameStore((s) => s.isControlsHelpOpen);

  const toggleQuestLog = useGameStore((s) => s.toggleQuestLog);
  const toggleKingdomsMap = useGameStore((s) => s.toggleKingdomsMap);
  const toggleInventory = useGameStore((s) => s.toggleInventory);
  const toggleSettings = useGameStore((s) => s.toggleSettings);
  const toggleControlsHelp = useGameStore((s) => s.toggleControlsHelp);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const replayIntro = useGameStore((s) => s.replayIntro);

  // XP progress calculation (250 XP per level)
  const xpInCurrentLevel = profile.globalXp % 250;
  const xpTarget = 250;
  const xpPercent = Math.min((xpInCurrentLevel / xpTarget) * 100, 100);

  const handleCharacterToggle = () => {
    const nextChar: CharacterId = selectedCharacter === 'leo' ? 'clara' : 'leo';
    setCharacter(nextChar);
    soundManager.playCelestialChime();
  };

  // Landmark relative positioning for Radar / Minimap
  const radarScale = 1.35; // px per meter
  const maxRadarRadius = 38; // px

  const landmarks =
    currentKingdom === 'logical-forest'
      ? [
        { name: 'Gateway to Nexus', color: '#38bdf8', pos: [0, 22] },
        { name: 'Number Gate', color: '#f59e0b', pos: [0, 14] },
        { name: 'Counting Garden', color: '#10b981', pos: [-14, 6] },
        { name: 'Odd-Even Bridge', color: '#10b981', pos: [0, -10] },
        { name: 'Village Heartstone', color: '#10b981', pos: [0, -2] },
        { name: 'Memory Tree', color: '#a855f7', pos: [0, -42] }
      ]
      : [
        { name: 'Sun-Crystal', color: '#00f0ff', pos: [0, 0] },
        { name: 'Professor Byte', color: '#3b82f6', pos: [0, -4.5] },
        { name: 'Logical Forest', color: '#10b981', pos: [0, -22] },
        { name: 'Java Kingdom', color: '#a855f7', pos: [15.5, -15.5] }
      ];

  // Current Region Location Title
  const locationTitle =
    currentKingdom === 'logical-forest'
      ? position[2] > -10
        ? 'Logical Forest • Number Village'
        : 'Logical Forest • Variable Valley'
      : 'Core Nexus • Grand Concourse';

  const currentLevelDef = LOGICAL_FOREST_LEVELS[activeLevelId] || LOGICAL_FOREST_LEVELS['1.1'];

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-4 md:p-6 select-none">
      {/* --------------------------------------------------------------------- */}
      {/* 1. TOP HEADER BAR */}
      {/* --------------------------------------------------------------------- */}
      <div className="flex items-start justify-between w-full">
        {/* TOP-LEFT: Restorer Avatar Card & Main Quest Tracker */}
        <div className="flex flex-col gap-3">
          {/* Restorer Profile Card */}
          <div className="pointer-events-auto flex items-center gap-3.5 glass-panel rounded-2xl p-2.5 pr-6 border border-cyan-500/30 shadow-2xl bg-slate-950/80 backdrop-blur-md">
            {/* Character Avatar Icon with Level Badge */}
            <div className="relative">
              <button
                onClick={handleCharacterToggle}
                title="Click to switch between Leo and Clara"
                className="w-13 h-13 rounded-2xl flex items-center justify-center font-black text-xl text-white shadow-lg transition-all hover:scale-105 active:scale-95 border-2 border-white/30"
                style={{
                  background:
                    selectedCharacter === 'leo'
                      ? 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)'
                      : 'linear-gradient(135deg, #9333ea 0%, #6b21a8 100%)'
                }}
              >
                {selectedCharacter === 'leo' ? 'L' : 'C'}
              </button>
              <div className="absolute -bottom-1.5 -right-1.5 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full border border-slate-900 shadow">
                Lv.{profile.playerLevel}
              </div>
            </div>

            {/* Restorer Information & XP Progress */}
            <div className="flex flex-col min-w-[140px] md:min-w-[190px]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm md:text-base text-white flex items-center gap-2 capitalize">
                  {selectedCharacter}
                  <span className="text-[10px] font-normal px-2 py-0.5 bg-cyan-950/90 text-cyan-300 rounded-full border border-cyan-500/40 font-mono">
                    {profile.rankTitle}
                  </span>
                </span>
              </div>

              {/* XP Progress Bar */}
              <div className="mt-1.5">
                <div className="w-full bg-slate-900/90 rounded-full h-2.5 overflow-hidden border border-slate-700/60 p-0.5">
                  <div
                    className="bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${xpPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-cyan-300/80 mt-1 font-mono font-medium">
                  <span>XP</span>
                  <span>{xpInCurrentLevel} / {xpTarget}</span>
                </div>
              </div>
            </div>
          </div>

          {/* LEFT-SIDE: Main Quest Tracker Widget (Matching Master Blueprint) */}
          <div className="pointer-events-auto glass-panel p-3.5 rounded-2xl border border-amber-400/30 shadow-2xl bg-slate-950/80 backdrop-blur-md max-w-xs transition-all hover:border-amber-400/60">
            {currentKingdom === 'core-nexus' ? (
              <>
                {/* Quest Header */}
                <div className="flex items-center gap-1.5 text-amber-300 font-extrabold text-xs uppercase tracking-wider mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{mainQuest.category}</span>
                </div>
                {/* Quest Title */}
                <h4 className="text-white font-bold text-sm mb-2">{mainQuest.title}</h4>

                {/* Objective Checklist */}
                <div className="flex flex-col gap-1.5 text-xs">
                  {mainQuest.objectives.map((obj) => (
                    <div
                      key={obj.id}
                      className={`flex items-center gap-2 transition-colors ${obj.completed ? 'text-emerald-300 line-through opacity-80' : 'text-slate-200'
                        }`}
                    >
                      {obj.completed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      )}
                      <span>{obj.text}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                {/* Logical Forest Quest Tracker */}
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 text-emerald-300 font-extrabold text-xs uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Logical Forest Trial</span>
                  </div>
                  <span className="text-[10px] text-emerald-300 font-mono px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/30">
                    {completedLevelIds.length} / 10
                  </span>
                </div>
                <h4 className="text-white font-bold text-sm mb-1">
                  {currentLevelDef.id}: {currentLevelDef.title}
                </h4>
                <p className="text-[11px] text-slate-300 mb-2 leading-tight">
                  {currentLevelDef.focus}
                </p>
                <button
                  onClick={() => openCodingWorkspace(activeLevelId)}
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <span>Open Coding Terminal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* TOP-CENTER: Location Breadcrumb */}
        <div className="hidden sm:flex items-center gap-2 glass-panel px-4 py-2 rounded-full border border-cyan-500/30 shadow-xl text-xs tracking-wider uppercase font-bold text-cyan-300 bg-slate-950/80 backdrop-blur-md">
          <Compass className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '24s' }} />
          <span>{locationTitle}</span>
        </div>

        {/* TOP-RIGHT: RPG Action Toolbar & Radar Minimap */}
        <div className="pointer-events-auto flex items-center gap-3">
          {/* 4 Clean RPG Tool Icons */}
          <div className="flex items-center gap-2 glass-panel p-1.5 rounded-2xl border border-slate-700/60 bg-slate-950/80 backdrop-blur-md shadow-2xl">
            {/* 1. Quests */}
            <button
              onClick={toggleQuestLog}
              className={`relative p-2.5 rounded-xl transition-all ${isQuestLogOpen
                  ? 'bg-amber-500 text-slate-950 shadow-lg'
                  : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                }`}
              title="Quest Journal"
            >
              <Scroll className="w-4 h-4" />
              {/* Notification Pill */}
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-bold text-[9px] flex items-center justify-center border border-slate-950">
                1
              </span>
            </button>

            {/* 2. Kingdoms */}
            <button
              onClick={toggleKingdomsMap}
              className={`p-2.5 rounded-xl transition-all ${isKingdomsMapOpen
                  ? 'bg-cyan-500 text-slate-950 shadow-lg'
                  : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                }`}
              title="Kingdoms Map"
            >
              <Globe className="w-4 h-4" />
            </button>

            {/* 3. Inventory */}
            <button
              onClick={toggleInventory}
              className={`p-2.5 rounded-xl transition-all ${isInventoryOpen
                  ? 'bg-emerald-500 text-slate-950 shadow-lg'
                  : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                }`}
              title="Inventory"
            >
              <Package className="w-4 h-4" />
            </button>

            {/* 4. Settings */}
            <button
              onClick={toggleSettings}
              className={`p-2.5 rounded-xl transition-all ${isSettingsOpen
                  ? 'bg-sky-500 text-slate-950 shadow-lg'
                  : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                }`}
              title="Game Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          {/* Circular Radar / Minimap */}
          <div
            className="relative w-20 h-20 rounded-full glass-panel border-2 border-cyan-400/50 shadow-2xl bg-slate-950/90 flex items-center justify-center overflow-hidden"
            title="Radar Minimap"
          >
            {/* Radar Grid Circles */}
            <div className="absolute inset-1 rounded-full border border-cyan-500/20" />
            <div className="absolute inset-3 rounded-full border border-cyan-500/10" />

            {/* North Indicator */}
            <span className="absolute top-0.5 text-[8px] font-black text-amber-400 tracking-tighter">N</span>

            {/* In-Radar Landmark Dots */}
            {landmarks.map((lm, i) => {
              const dx = (lm.pos[0] - position[0]) * radarScale;
              const dz = (lm.pos[1] - position[2]) * radarScale;
              const dist = Math.hypot(dx, dz);
              const angle = Math.atan2(dz, dx);
              const clampedDist = Math.min(dist, maxRadarRadius - 4);
              const px = Math.cos(angle) * clampedDist;
              const py = Math.sin(angle) * clampedDist;

              return (
                <div
                  key={i}
                  className="absolute w-2 h-2 rounded-full shadow"
                  style={{
                    backgroundColor: lm.color,
                    transform: `translate(${px}px, ${py}px)`
                  }}
                  title={lm.name}
                />
              );
            })}

            {/* Player Center Pointer (Rotates with Player) */}
            <div
              className="relative w-3.5 h-3.5 transition-transform duration-75"
              style={{
                transform: `rotate(${(-rotationY * 180) / Math.PI + 180}deg)`
              }}
            >
              {/* Directional Gold Arrow */}
              <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[8px] border-b-amber-400 mx-auto" />
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mx-auto mt-[-1px] shadow-[0_0_6px_#00f0ff]" />
            </div>
          </div>
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 2. FLOATING CENTER CONTEXTUAL INTERACTION PROMPT */}
      {/* --------------------------------------------------------------------- */}
      {activeInteractable && (
        <div className="pointer-events-auto self-center mb-12 animate-bounce">
          <div className="glass-panel px-6 py-3.5 rounded-2xl border-2 border-cyan-400 glow-cyan flex items-center gap-3 shadow-2xl bg-slate-950/95">
            <kbd className="px-2.5 py-1 bg-cyan-500 text-slate-950 font-black text-sm rounded-lg shadow-lg">
              E
            </kbd>
            <div className="flex flex-col">
              <span className="text-[11px] text-cyan-300 font-mono tracking-wide uppercase">
                {activeInteractable.type === 'portal' ? 'Dimensional Portal' : 'Restorer Mentor'}
              </span>
              <span className="text-sm font-extrabold text-white flex items-center gap-2">
                {activeInteractable.actionPrompt}
                <ArrowRight className="w-4 h-4 text-cyan-400" />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* 3. BOTTOM DIAGNOSTICS & QUICK SHORTCUTS */}
      {/* --------------------------------------------------------------------- */}
      <div className="flex items-end justify-between w-full">
        {/* Movement Diagnostic Badge */}
        <div className="glass-panel px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-400 bg-slate-950/80">
          State: <span className="text-emerald-400 font-bold">{movementState}</span>
        </div>

        {/* Controls Guide Button */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={toggleControlsHelp}
            className="glass-panel p-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:border-cyan-400 transition-all shadow-lg bg-slate-950/80"
            title="Controls Guide"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 4. INTERACTIVE RPG MODAL OVERLAYS */}
      {/* --------------------------------------------------------------------- */}

      {/* A. QUEST JOURNAL MODAL */}
      {isQuestLogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md pointer-events-auto animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-lg rounded-3xl p-6 border-2 border-amber-400/50 shadow-2xl bg-slate-950/95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-base">
                <Scroll className="w-5 h-5" />
                <span>Restorer Quest Journal</span>
              </div>
              <button onClick={toggleQuestLog} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="my-4">
              <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-xl mb-4">
                <span className="text-xs uppercase font-extrabold text-amber-300 tracking-wider">
                  Active Mission
                </span>
                <h3 className="text-lg font-black text-white mt-0.5">{mainQuest.title}</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  The Great Disconnection has broken the synchronization matrix. Speak with Professor Byte to receive your mission briefing, then step into the Logical Forest gateway.
                </p>
              </div>

              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Objectives</h4>
              <div className="flex flex-col gap-2">
                {mainQuest.objectives.map((obj) => (
                  <div
                    key={obj.id}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border ${obj.completed
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-900/60 border-slate-800 text-slate-200'
                      }`}
                  >
                    {obj.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-cyan-400 shrink-0" />
                    )}
                    <span className="text-sm font-medium">{obj.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                onClick={toggleQuestLog}
                className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs"
              >
                Close Journal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* B. KINGDOMS MAP MODAL */}
      {isKingdomsMapOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md pointer-events-auto animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-2xl rounded-3xl p-6 border-2 border-cyan-400/50 shadow-2xl bg-slate-950/95 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-cyan-300 font-bold text-base">
                <Globe className="w-5 h-5" />
                <span>The Eight Kingdoms of CODEVERSE</span>
              </div>
              <button onClick={toggleKingdomsMap} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4">
              {Object.values(KINGDOMS).map((k) => {
                const isCurrent = currentKingdom === k.id;
                return (
                  <div
                    key={k.id}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${isCurrent
                        ? 'bg-cyan-950/50 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                        : 'bg-slate-900/70 border-slate-700/80 hover:border-cyan-500/50 text-slate-300'
                      }`}
                  >
                    <div className="flex-1 pr-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full shadow-sm"
                          style={{ backgroundColor: k.themeColors.primary }}
                        />
                        <h4 className="font-bold text-sm text-white flex items-center gap-1.5">
                          {k.name}
                          {isCurrent ? (
                            <span className="text-[9px] bg-cyan-500/30 text-cyan-300 border border-cyan-400/40 px-2 py-0.5 rounded-full font-mono">
                              Current Realm
                            </span>
                          ) : (
                            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full font-mono">
                              Unlocked
                            </span>
                          )}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{k.topic}</p>
                    </div>
                    <button
                      disabled={isCurrent}
                      onClick={() => {
                        soundManager.playWarpEffect();
                        usePlayerStore.setState((s) => ({
                          profile: { ...s.profile, activeKingdomId: k.id },
                          position: k.id === 'core-nexus' ? [0, 0.5, 9] : [0, 0.5, 18]
                        }));
                        enterKingdom(k.id);
                        toggleKingdomsMap();
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${isCurrent
                          ? 'bg-slate-800 text-slate-500 cursor-default'
                          : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:brightness-110 active:scale-95 shadow-md shadow-cyan-900/30'
                        }`}
                    >
                      {isCurrent ? 'Here' : 'Fast Travel'}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                onClick={toggleKingdomsMap}
                className="px-5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs"
              >
                Close Map
              </button>
            </div>
          </div>
        </div>
      )}
      {/* B. 3D CELESTIAL KINGDOM ORRERY (SOLAR SYSTEM SCOPE SPECIFICATION) */}
      <CelestialKingdomOrrery />

      {/* C. INVENTORY MODAL */}
      {isInventoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md pointer-events-auto animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 border-2 border-emerald-400/50 shadow-2xl bg-slate-950/95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-base">
                <Package className="w-5 h-5" />
                <span>Restorer Inventory</span>
              </div>
              <button onClick={toggleInventory} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 my-4">
              {[
                { name: "Restorer Pouch", count: 1, icon: '🎒', rarity: 'Common' },
                { name: 'Mana Battery', count: 1, icon: '🔋', rarity: 'Rare' },
                { name: "Scholar's Journal", count: 1, icon: '📜', rarity: 'Uncommon' },
                { name: 'Empty Slot', count: 0, icon: '·', rarity: 'Empty' },
                { name: 'Empty Slot', count: 0, icon: '·', rarity: 'Empty' },
                { name: 'Empty Slot', count: 0, icon: '·', rarity: 'Empty' }
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="glass-panel p-3 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center min-h-[90px]"
                >
                  <span className="text-2xl mb-1">{item.icon}</span>
                  <span className="text-[11px] font-semibold text-slate-200 leading-tight">
                    {item.name}
                  </span>
                  {item.count > 0 && (
                    <span className="text-[9px] text-cyan-400 font-mono mt-0.5">x{item.count}</span>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                onClick={toggleInventory}
                className="px-5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs"
              >
                Close Inventory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* D. GAME SETTINGS MODAL */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md pointer-events-auto animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-sm rounded-3xl p-6 border-2 border-sky-400/50 shadow-2xl bg-slate-950/95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-sky-300 font-bold text-base">
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </div>
              <button onClick={toggleSettings} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 my-4">
              {/* Sound Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-cyan-400" /> Audio Effects
                </span>
                <button
                  onClick={() => soundManager.toggleMute()}
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-slate-800 text-cyan-300 hover:bg-slate-700"
                >
                  Toggle Sound
                </button>
              </div>

              {/* Graphics Quality Preset Selector (Milestone B Performance Optimization) */}
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-emerald-400" /> Graphics Quality
                  </span>
                  <span className="text-[10px] font-mono text-emerald-300 uppercase px-1.5 py-0.5 bg-emerald-950 rounded border border-emerald-500/30">
                    {qualityPreset}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-xs">
                  {(['low', 'medium', 'high'] as QualityPreset[]).map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setQualityPreset(preset)}
                      className={`py-1.5 rounded-lg font-bold text-center capitalize transition-all ${qualityPreset === preset
                          ? 'bg-emerald-500 text-slate-950 shadow-md'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-500 mt-2 font-mono leading-tight">
                  {qualityPreset === 'low'
                    ? 'Low: Max performance for laptops (512 shadow, 30+ FPS)'
                    : qualityPreset === 'medium'
                      ? 'Medium: Balanced shadows & particles (1024 shadow, 60 FPS)'
                      : 'High: Maximum visual fidelity (2048 shadow, full particles)'}
                </p>
              </div>

              {/* Replay Cinematic */}
              <button
                onClick={() => {
                  toggleSettings();
                  replayIntro();
                }}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <span className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-cyan-400" /> Replay Introduction
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {/* Return to Title */}
              <button
                onClick={() => {
                  toggleSettings();
                  returnToTitle();
                }}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-amber-300 hover:bg-slate-800 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Home className="w-4 h-4 text-amber-400" /> Return to Title Screen
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>
            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                onClick={toggleSettings}
                className="px-5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* E. CONTROLS GUIDE MODAL */}
      {isControlsHelpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md pointer-events-auto animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-sm rounded-3xl p-6 border-2 border-cyan-400/50 shadow-2xl bg-slate-950/95 text-xs">
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800">
              <span className="font-bold text-slate-100 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-400" /> Exploration Controls
              </span>
              <button onClick={toggleControlsHelp} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-slate-300 my-3">
              <div><kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-cyan-300">W, A, S, D</kbd> Move</div>
              <div><kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-cyan-300">Shift</kbd> Sprint</div>
              <div><kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-cyan-300">Space</kbd> Jump</div>
              <div><kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-cyan-300">E</kbd> Interact</div>
              <div className="col-span-2 pt-1 text-slate-400">
                <span className="text-cyan-400 font-medium">Mouse / Touch Drag</span>: Orbit Camera | <span className="text-cyan-400 font-medium">Scroll</span>: Zoom
              </div>
            </div>
            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                onClick={toggleControlsHelp}
                className="px-5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default GameHUD;