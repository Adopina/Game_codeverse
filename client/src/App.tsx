import React, { useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useInputStore } from '@/stores/useInputStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useGameStore } from '@/stores/useGameStore';
import { useProgressionStore } from '@/stores/useProgressionStore';
import { CoreNexusScene } from '@/game/scenes/CoreNexusScene';
import { LogicalForestScene } from '@/game/scenes/LogicalForestScene';
import { KingdomRealmScene } from '@/game/scenes/KingdomRealmScene';
import { KINGDOMS } from '@shared/constants/kingdoms';
import { PlayerController } from '@/game/controllers/PlayerController';
import { ThirdPersonCamera } from '@/game/camera/ThirdPersonCamera';
import { ArrivalCamera } from '@/game/camera/ArrivalCamera';
import { GameHUD } from '@/components/hud/GameHUD';
import { DialogueOverlay } from '@/components/dialogue/DialogueOverlay';
import { MobileControls } from '@/components/hud/MobileControls';
import { IntroPage } from '@/components/intro/IntroPage';
import { StoryCinematic } from '@/components/cinematic/StoryCinematic';
import { CharacterSelectScene } from '@/components/character-select/CharacterSelectScene';
import { VisualCodingWorkspace } from '@/components/coding/VisualCodingWorkspace';
import { ForestRestorationCinematic } from '@/components/cinematic/ForestRestorationCinematic';
import { Sparkles, FastForward } from 'lucide-react';

export const App: React.FC = () => {
  const setKey = useInputStore((s) => s.setKey);
  const position = usePlayerStore((s) => s.position);
  const activeInteractable = usePlayerStore((s) => s.activeInteractable);
  const addXp = usePlayerStore((s) => s.addXp);

  const currentKingdom = useProgressionStore((s) => s.currentKingdom);
  const enterKingdom = useProgressionStore((s) => s.enterKingdom);
  const openCodingWorkspace = useProgressionStore((s) => s.openCodingWorkspace);

  const flowStage = useGameStore((s) => s.flowStage);
  const openDialogue = useGameStore((s) => s.openDialogue);
  const advanceDialogue = useGameStore((s) => s.advanceDialogue);
  const activeDialogue = useGameStore((s) => s.activeDialogue);
  const isTransitioning = useGameStore((s) => s.isTransitioning);
  const transitionMessage = useGameStore((s) => s.transitionMessage);
  const startTransition = useGameStore((s) => s.startTransition);
  const completeArrivalCinematic = useGameStore((s) => s.completeArrivalCinematic);
  const completeArrivalDialogue = useGameStore((s) => s.completeArrivalDialogue);
  const completeObjective = useGameStore((s) => s.completeObjective);
  const toggleKingdomsMap = useGameStore((s) => s.toggleKingdomsMap);

  // Trigger First-Arrival Dialogue when arriving in Core Nexus
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__progStore = useProgressionStore;
      (window as any).__gameStore = useGameStore;
      (window as any).__playerStore = usePlayerStore;
    }
  }, []);
  useEffect(() => {
    if (flowStage === 'FIRST_DIALOGUE') {
      openDialogue({
        speaker: 'Professor Byte',
        role: 'Architect of the Core Nexus',
        avatar: 'byte',
        lines: [
          'Welcome, young explorer. This is Core Nexus, the heart of our connected universe.',
          'Once, eight kingdoms shared knowledge, technology and energy. But the Great Disconnection changed everything.',
          'Your journey will take you across these kingdoms. Every challenge you solve brings us one step closer to restoring the connection.',
          'Beep! Adventure protocol activated!'
        ],
        lineItems: [
          {
            speaker: 'Professor Byte',
            role: 'Architect of the Core Nexus',
            avatar: 'byte',
            text: 'Welcome, young explorer. This is Core Nexus, the heart of our connected universe.'
          },
          {
            speaker: 'Professor Byte',
            role: 'Architect of the Core Nexus',
            avatar: 'byte',
            text: 'Once, eight kingdoms shared knowledge, technology and energy. But the Great Disconnection changed everything.'
          },
          {
            speaker: 'Professor Byte',
            role: 'Architect of the Core Nexus',
            avatar: 'byte',
            text: 'Your journey will take you across these kingdoms. Every challenge you solve brings us one step closer to restoring the connection.'
          },
          {
            speaker: 'Byte-7',
            role: 'Exploration Companion',
            avatar: 'drone',
            text: 'Beep! Adventure protocol activated!'
          }
        ],
        onComplete: () => {
          addXp(50);
          completeObjective('talk_byte');
          completeArrivalDialogue();
        }
      });
    }
  }, [flowStage, openDialogue, addXp, completeArrivalDialogue, completeObjective]);

  // Global Keyboard event listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture when typing in an input or not in playable states
      if (
        (e.target as HTMLElement).tagName === 'INPUT' ||
        (e.target as HTMLElement).tagName === 'TEXTAREA' ||
        (flowStage !== 'PLAYING' && flowStage !== 'FIRST_DIALOGUE')
      ) {
        return;
      }

      // Space or Enter advances active dialogue
      if (activeDialogue && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        advanceDialogue();
        return;
      }

      setKey(e.code, true);

      // Handle 'E' for interaction
      if (e.code === 'KeyE' && activeInteractable) {
        if (activeInteractable.type === 'npc') {
          openDialogue({
            speaker: 'Professor Byte',
            role: 'Architect of the Core Nexus',
            avatar: 'byte',
            lines: [
              'Greetings, Trainee. I am Professor Byte, Chief Architect of the Core Nexus.',
              'The Great Disconnection has fractured the synchronization matrices across all eight kingdoms.',
              'To restore the digital universe, we must begin at the foundation: The Logical Forest.',
              'Its Number Village and Variable Valley have fallen dark. The counting bridges are broken and the memory reservoirs are empty.',
              'I am assigning Byte-7 to accompany your journey. Proceed to the emerald portal directly ahead to begin your first trial.'
            ],
            onComplete: () => {
              addXp(50);
              completeObjective('talk_byte');
            }
          });
        } else if (activeInteractable.type === 'portal') {
          const targetKingdom =
            activeInteractable.data?.kingdomId ||
            (activeInteractable.id.startsWith('portal-')
              ? activeInteractable.id.replace('portal-', '')
              : 'logical-forest');

          if (currentKingdom === 'core-nexus') {
            if (targetKingdom === 'logical-forest') {
              completeObjective('enter_forest');
            }
            const kingdomName = KINGDOMS[targetKingdom]?.name || targetKingdom;
            startTransition(`Traversing Gateway into ${kingdomName}...`, () => {
              usePlayerStore.setState((s) => ({
                profile: { ...s.profile, activeKingdomId: targetKingdom },
                position: [0, 0.5, 18]
              }));
              enterKingdom(targetKingdom);
            });
          } else {
            startTransition('Returning through Gateway to Core Nexus...', () => {
              usePlayerStore.setState((s) => ({
                profile: { ...s.profile, activeKingdomId: 'core-nexus' },
                position: [0, 0.5, 9]
              }));
              enterKingdom('core-nexus');
            });
          }
        } else if (activeInteractable.type === 'terminal') {
          if (activeInteractable.id === 'celestial_orrery_terminal') {
            toggleKingdomsMap();
          } else {
            openCodingWorkspace(activeInteractable.data?.levelId);
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (flowStage === 'PLAYING') {
        setKey(e.code, false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    activeInteractable,
    activeDialogue,
    flowStage,
    currentKingdom,
    setKey,
    openDialogue,
    advanceDialogue,
    startTransition,
    addXp,
    completeObjective,
    enterKingdom,
    openCodingWorkspace
  ]);

  const isCinematicActive = flowStage.startsWith('CINEMATIC_SCENE_');
  const is3DSceneVisible =
    flowStage === 'ARRIVAL_CINEMATIC' ||
    flowStage === 'FIRST_DIALOGUE' ||
    flowStage === 'PLAYING';

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#38bdf8]">
      {/* 3D WebGL Canvas for Active Kingdom (mounted during Arrival, First Dialogue, and Playing) */}
      {is3DSceneVisible && (
        <Canvas
          shadows
          camera={{ position: [0, 5, 8], fov: 50, near: 0.1, far: 350 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false
          }}
          className="w-full h-full"
        >
          <color
            attach="background"
            args={[
              currentKingdom === 'logical-forest'
                ? '#064e3b'
                : currentKingdom === 'core-nexus'
                ? '#38bdf8'
                : KINGDOMS[currentKingdom]?.themeColors?.ambient || '#080e1a'
            ]}
          />
          <Suspense fallback={null}>
            {/* Dynamic Active Kingdom Scene */}
            {currentKingdom === 'logical-forest' ? (
              <LogicalForestScene />
            ) : currentKingdom === 'core-nexus' ? (
              <CoreNexusScene />
            ) : (
              <KingdomRealmScene kingdomId={currentKingdom} />
            )}

            {/* Third Person Player Avatar */}
            <PlayerController />

            {/* Camera Switcher: Arrival Camera vs Third Person Orbit Camera */}
            {flowStage === 'ARRIVAL_CINEMATIC' ? (
              <ArrivalCamera onComplete={completeArrivalCinematic} />
            ) : (
              <ThirdPersonCamera targetPosition={position} />
            )}
          </Suspense>
        </Canvas>
      )}

      {/* Arrival Cinematic Letterbox Overlay & Skip */}
      {flowStage === 'ARRIVAL_CINEMATIC' && (
        <div className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between p-6">
          <div className="flex items-center justify-between w-full">
            <div className="pointer-events-auto glass-panel px-4 py-2 rounded-2xl border border-cyan-400/30 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-widest">
                  Core Nexus • Grand Concourse
                </h4>
                <p className="text-[10px] text-cyan-300 font-mono">
                  Descending into Central Synchronization Hub...
                </p>
              </div>
            </div>

            <button
              onClick={completeArrivalCinematic}
              className="pointer-events-auto glass-panel px-4 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:border-cyan-400 flex items-center gap-2 text-xs font-semibold shadow-lg transition-all active:scale-95"
            >
              <span>Skip Descent</span>
              <FastForward className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 1: Title Screen */}
      {flowStage === 'TITLE_SCREEN' && <IntroPage />}

      {/* STAGE 2: 5-Scene Story Cinematic */}
      {isCinematicActive && <StoryCinematic />}

      {/* STAGE 3: Dedicated 3D Character Selection */}
      {flowStage === 'CHARACTER_SELECTION' && <CharacterSelectScene />}

      {/* STAGE 4: HUD Layer (Active during Playing) */}
      {flowStage === 'PLAYING' && <GameHUD />}

      {/* STAGE 5: Dialogue System Modal (Active during First Dialogue and Subsequent interactions) */}
      <DialogueOverlay />

      {/* STAGE 6: Visual Block Coding Workspace Modal */}
      <VisualCodingWorkspace />

      {/* STAGE 7: Final Kingdom Restoration Celebration Cinematic */}
      <ForestRestorationCinematic />

      {/* Responsive Virtual Touch Controls (Mobile/Tablet) */}
      {flowStage === 'PLAYING' && <MobileControls />}

      {/* Dimensional Transition Warp Overlay */}
      {isTransitioning && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="relative flex items-center justify-center mb-6">
            <div className="w-24 h-24 rounded-full border-4 border-emerald-500/30 border-t-emerald-400 animate-spin" />
            <Sparkles className="absolute w-10 h-10 text-emerald-400 animate-pulse" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-widest uppercase text-center px-4">
            {transitionMessage}
          </h2>
          <p className="text-xs text-emerald-400 font-mono mt-2 animate-pulse">
            Establishing quantum bridge to Number Village...
          </p>
        </div>
      )}
    </div>
  );
};
export default App;
