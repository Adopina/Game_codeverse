import { create } from 'zustand';
import type { KingdomId } from '../../../shared/types/kingdom.ts';
import type { CharacterId } from '../../../shared/types/player.ts';

export type GameFlowStage =
  | 'TITLE_SCREEN'
  | 'CINEMATIC_SCENE_1'
  | 'CINEMATIC_SCENE_2'
  | 'CINEMATIC_SCENE_3'
  | 'CINEMATIC_SCENE_4'
  | 'CINEMATIC_SCENE_5'
  | 'CHARACTER_SELECTION'
  | 'ARRIVAL_CINEMATIC'
  | 'FIRST_DIALOGUE'
  | 'PLAYING';

export interface DialogueLineItem {
  speaker: string;
  role: string;
  avatar: 'byte' | 'drone' | 'terminal';
  text: string;
}

export interface QuestObjective {
  id: string;
  text: string;
  completed: boolean;
}

export interface QuestData {
  id: string;
  title: string;
  category: 'Main Quest' | 'Side Quest';
  objectives: QuestObjective[];
}

export interface DialogueData {
  speaker: string;
  role: string;
  avatar: string;
  lines: string[];
  lineItems?: DialogueLineItem[];
  currentLineIndex: number;
  onComplete?: () => void;
}

interface GameUIState {
  currentKingdom: KingdomId;
  flowStage: GameFlowStage;
  hasCompletedIntro: boolean;
  hasSeenArrivalDialogue: boolean;
  activeDialogue: DialogueData | null;
  isSettingsOpen: boolean;
  isControlsHelpOpen: boolean;
  isQuestLogOpen: boolean;
  isKingdomsMapOpen: boolean;
  isInventoryOpen: boolean;
  isTransitioning: boolean;
  transitionMessage: string;

  // Quest State
  mainQuest: QuestData;

  // Actions
  setKingdom: (kingdom: KingdomId) => void;
  setFlowStage: (stage: GameFlowStage) => void;
  startIntroCinematic: () => void;
  nextCinematicScene: () => void;
  skipCinematic: () => void;
  confirmCharacterSelection: (char: CharacterId) => void;
  completeArrivalCinematic: () => void;
  completeArrivalDialogue: () => void;
  continueSavedJourney: () => void;
  replayIntro: () => void;
  returnToTitle: () => void;

  completeObjective: (objectiveId: string) => void;

  openDialogue: (data: Omit<DialogueData, 'currentLineIndex'>) => void;
  advanceDialogue: () => void;
  closeDialogue: () => void;
  toggleSettings: () => void;
  toggleControlsHelp: () => void;
  toggleQuestLog: () => void;
  toggleKingdomsMap: () => void;
  toggleInventory: () => void;
  startTransition: (message: string, callback: () => void) => void;
}

// Check localStorage for saved progress safely
const getInitialProgress = () => {
  if (typeof window === 'undefined') return { completed: false, dialogueSeen: false };
  try {
    const completed = localStorage.getItem('codeverse_intro_completed') === 'true';
    const dialogueSeen = localStorage.getItem('codeverse_arrival_dialogue_seen') === 'true';
    return { completed, dialogueSeen };
  } catch {
    return { completed: false, dialogueSeen: false };
  }
};

const initialProgress = getInitialProgress();

export const useGameStore = create<GameUIState>((set, get) => ({
  currentKingdom: 'core-nexus',
  flowStage: 'TITLE_SCREEN',
  hasCompletedIntro: initialProgress.completed,
  hasSeenArrivalDialogue: initialProgress.dialogueSeen,
  activeDialogue: null,
  isSettingsOpen: false,
  isControlsHelpOpen: false,
  isQuestLogOpen: false,
  isKingdomsMapOpen: false,
  isInventoryOpen: false,
  isTransitioning: false,
  transitionMessage: '',

  mainQuest: {
    id: 'begin_journey',
    title: 'Begin Your Journey',
    category: 'Main Quest',
    objectives: [
      { id: 'talk_byte', text: 'Talk to Professor Byte', completed: initialProgress.dialogueSeen },
      { id: 'enter_forest', text: 'Enter Logical Forest', completed: false }
    ]
  },

  setKingdom: (kingdom) => set({ currentKingdom: kingdom }),

  setFlowStage: (stage) => set({ flowStage: stage }),

  startIntroCinematic: () => {
    set({ flowStage: 'CINEMATIC_SCENE_1' });
  },

  nextCinematicScene: () => {
    const current = get().flowStage;
    switch (current) {
      case 'CINEMATIC_SCENE_1':
        set({ flowStage: 'CINEMATIC_SCENE_2' });
        break;
      case 'CINEMATIC_SCENE_2':
        set({ flowStage: 'CINEMATIC_SCENE_3' });
        break;
      case 'CINEMATIC_SCENE_3':
        set({ flowStage: 'CINEMATIC_SCENE_4' });
        break;
      case 'CINEMATIC_SCENE_4':
        set({ flowStage: 'CINEMATIC_SCENE_5' });
        break;
      case 'CINEMATIC_SCENE_5':
        set({ flowStage: 'CHARACTER_SELECTION' });
        break;
      default:
        break;
    }
  },

  skipCinematic: () => {
    // If player already completed intro once, can jump to playing or character selection
    set({ flowStage: 'CHARACTER_SELECTION' });
  },

  confirmCharacterSelection: (_char: CharacterId) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('codeverse_intro_completed', 'true');
        localStorage.setItem('codeverse_selected_character', _char);
      } catch {
        // safe fallback
      }
    }
    set({
      hasCompletedIntro: true,
      flowStage: 'ARRIVAL_CINEMATIC'
    });
  },

  completeArrivalCinematic: () => {
    const hasSeenDialogue = get().hasSeenArrivalDialogue;
    if (!hasSeenDialogue) {
      set({ flowStage: 'FIRST_DIALOGUE' });
    } else {
      set({ flowStage: 'PLAYING' });
    }
  },

  completeArrivalDialogue: () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('codeverse_arrival_dialogue_seen', 'true');
      } catch {
        // safe fallback
      }
    }
    set({
      hasSeenArrivalDialogue: true,
      flowStage: 'PLAYING',
      activeDialogue: null
    });
  },

  continueSavedJourney: () => {
    set({
      flowStage: 'PLAYING'
    });
  },

  replayIntro: () => {
    set({
      flowStage: 'CINEMATIC_SCENE_1',
      activeDialogue: null
    });
  },

  returnToTitle: () => {
    set({
      flowStage: 'TITLE_SCREEN',
      activeDialogue: null
    });
  },

  openDialogue: (data) =>
    set({
      activeDialogue: { ...data, currentLineIndex: 0 }
    }),

  advanceDialogue: () => {
    const dialog = get().activeDialogue;
    if (!dialog) return;

    if (dialog.currentLineIndex < dialog.lines.length - 1) {
      set({
        activeDialogue: {
          ...dialog,
          currentLineIndex: dialog.currentLineIndex + 1
        }
      });
    } else {
      if (dialog.onComplete) dialog.onComplete();
      set({ activeDialogue: null });
      if (get().flowStage === 'FIRST_DIALOGUE') {
        get().completeArrivalDialogue();
      }
    }
  },

  closeDialogue: () => {
    const dialog = get().activeDialogue;
    if (dialog?.onComplete) dialog.onComplete();
    set({ activeDialogue: null });
    if (get().flowStage === 'FIRST_DIALOGUE') {
      get().completeArrivalDialogue();
    }
  },

  completeObjective: (objectiveId: string) => {
    set((state) => ({
      mainQuest: {
        ...state.mainQuest,
        objectives: state.mainQuest.objectives.map((obj) =>
          obj.id === objectiveId ? { ...obj, completed: true } : obj
        )
      }
    }));
  },

  toggleSettings: () =>
    set((state) => ({
      isSettingsOpen: !state.isSettingsOpen,
      isQuestLogOpen: false,
      isKingdomsMapOpen: false,
      isInventoryOpen: false
    })),

  toggleControlsHelp: () =>
    set((state) => ({ isControlsHelpOpen: !state.isControlsHelpOpen })),

  toggleQuestLog: () =>
    set((state) => ({
      isQuestLogOpen: !state.isQuestLogOpen,
      isSettingsOpen: false,
      isKingdomsMapOpen: false,
      isInventoryOpen: false
    })),

  toggleKingdomsMap: () =>
    set((state) => ({
      isKingdomsMapOpen: !state.isKingdomsMapOpen,
      isSettingsOpen: false,
      isQuestLogOpen: false,
      isInventoryOpen: false
    })),

  toggleInventory: () =>
    set((state) => ({
      isInventoryOpen: !state.isInventoryOpen,
      isSettingsOpen: false,
      isQuestLogOpen: false,
      isKingdomsMapOpen: false
    })),

  startTransition: (message, callback) => {
    set({ isTransitioning: true, transitionMessage: message });
    setTimeout(() => {
      callback();
      setTimeout(() => {
        set({ isTransitioning: false, transitionMessage: '' });
      }, 600);
    }, 800);
  }
}));
