import { create } from 'zustand';
import type { CharacterId, PlayerProfile } from '../../../shared/types/player.ts';

export type MovementState = 'IDLE' | 'WALK' | 'RUN' | 'JUMP' | 'FALL';

interface PlayerState {
  // Identity
  selectedCharacter: CharacterId;
  profile: PlayerProfile;

  // Transform & Physics
  position: [number, number, number];
  rotationY: number;
  movementState: MovementState;
  isGrounded: boolean;
  speed: number;

  // Proximity & Interaction
  activeInteractable: {
    id: string;
    type: 'portal' | 'npc' | 'terminal';
    title: string;
    actionPrompt: string;
    data?: any;
  } | null;

  teleportTarget: [number, number, number] | null;

  // Actions
  setCharacter: (char: CharacterId) => void;
  updatePosition: (pos: [number, number, number], rotY: number, state: MovementState) => void;
  teleport: (pos: [number, number, number]) => void;
  clearTeleport: () => void;
  setGrounded: (grounded: boolean) => void;
  setInteractable: (interactable: PlayerState['activeInteractable']) => void;
  addXp: (amount: number) => void;
}

const getSavedCharacter = (): CharacterId => {
  if (typeof window === 'undefined') return 'leo';
  try {
    const saved = localStorage.getItem('codeverse_selected_character');
    if (saved === 'clara' || saved === 'leo') return saved;
  } catch {
    // fallback
  }
  return 'leo';
};

const initialChar = getSavedCharacter();

export const usePlayerStore = create<PlayerState>((set) => ({
  selectedCharacter: initialChar,
  profile: {
    id: 'trainee-001',
    username: 'Trainee One',
    selectedCharacter: initialChar,
    globalXp: 150,
    playerLevel: 1,
    rankTitle: 'Novice Restorer',
    activeKingdomId: 'core-nexus',
    activeRegionId: 'nexus-plaza',
    unlockedKingdoms: [
      'core-nexus',
      'logical-forest',
      'java-kingdom',
      'python-wilds',
      'webcity',
      'data-district',
      'cloud-skywalker',
      'cyber-fortress',
      'ai-laboratory'
    ],
    badges: ['First Connection'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },

  position: [0, 0.5, 9],
  rotationY: 0,
  movementState: 'IDLE',
  isGrounded: true,
  speed: 0,
  activeInteractable: null,
  teleportTarget: null,

  setCharacter: (character) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('codeverse_selected_character', character);
      } catch {
        // safe fallback
      }
    }
    set((state) => ({
      selectedCharacter: character,
      profile: { ...state.profile, selectedCharacter: character }
    }));
  },

  updatePosition: (pos, rotY, movementState) =>
    set({ position: pos, rotationY: rotY, movementState }),

  teleport: (pos) =>
    set({ position: pos, teleportTarget: pos }),

  clearTeleport: () =>
    set({ teleportTarget: null }),

  setGrounded: (isGrounded) => set({ isGrounded }),

  setInteractable: (interactable) => set({ activeInteractable: interactable }),

  addXp: (amount) =>
    set((state) => {
      const newXp = state.profile.globalXp + amount;
      const newLevel = Math.floor(newXp / 250) + 1;
      return {
        profile: {
          ...state.profile,
          globalXp: newXp,
          playerLevel: newLevel
        }
      };
    })
}));
