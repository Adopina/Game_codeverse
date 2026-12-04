import { create } from 'zustand';
import { soundManager } from '../utils/audio.ts';
import type { KingdomId } from '../../../shared/types/kingdom.ts';

export type ForestRegion = 'number-village' | 'variable-valley';

export interface LevelDefinition {
  id: string; // '1.1' through '2.5'
  number: number;
  title: string;
  region: ForestRegion;
  focus: string;
  storyCondition: string;
  learnText: string;
  exploreText: string;
  createText: string;
  restoreText: string;
  initialBlocks: Array<{ id: string; type: string; label: string; value?: any }>;
  availablePalette: Array<{ id: string; type: string; label: string; category: string; value?: any }>;
  validateSolution: (workspaceBlocks: any[]) => { valid: boolean; message: string; hint?: string };
}

export const LOGICAL_FOREST_LEVELS: Record<string, LevelDefinition> = {
  '1.1': {
    id: '1.1',
    number: 1,
    title: 'The Silent Number Gate',
    region: 'number-village',
    focus: 'Recognize numbers and quantities',
    storyCondition: 'The entrance gate lanterns are unlit. Its stone counter mechanism needs 5 energy stones.',
    learnText: 'Numbers represent countable quantities. Connect the numerical symbol 5 to the 5 energy stone receptors.',
    exploreText: 'Observe the 5 uncharged stone lanterns flanking the Number Gate.',
    createText: 'Arrange the count blocks: SET_QUANTITY(5) and ACTIVATE_LANTERNS().',
    restoreText: 'The ancient lanterns blaze to life with golden flame, dissolving the energy barrier!',
    initialBlocks: [],
    availablePalette: [
      { id: 'b_quant_5', type: 'number', label: 'Number: 5', category: 'numbers', value: 5 },
      { id: 'b_quant_3', type: 'number', label: 'Number: 3', category: 'numbers', value: 3 },
      { id: 'b_act_gate', type: 'action', label: 'ACTIVATE_LANTERNS()', category: 'actions' }
    ],
    validateSolution: (blocks) => {
      const hasFive = blocks.some((b) => b.value === 5);
      const hasAction = blocks.some((b) => b.type === 'action');
      if (hasFive && hasAction) {
        return { valid: true, message: 'Correct! 5 energy stones channeled. The Silent Number Gate is restored!' };
      }
      return {
        valid: false,
        message: 'The gate mechanism remained inactive.',
        hint: 'You must pair the Number: 5 block with the ACTIVATE_LANTERNS() block.'
      };
    }
  },

  '1.2': {
    id: '1.2',
    number: 2,
    title: 'The Counting Garden',
    region: 'number-village',
    focus: 'Counting and ordering numbers',
    storyCondition: 'The mystical garden beds have withered. Seeds must be sorted in ascending sequential order.',
    learnText: 'Sequential ordering places values from smallest to largest: 1, 2, 3, 4, 5.',
    exploreText: 'Inspect the garden plot: seedlings are labeled with numbers [4, 1, 3, 2, 5].',
    createText: 'Order the numbers into an ascending sequence [1, 2, 3, 4, 5].',
    restoreText: 'Sprouts shoot upward into lush emerald shrubs and vibrant golden flowers!',
    initialBlocks: [],
    availablePalette: [
      { id: 'b_seq_1', type: 'number', label: '1', category: 'order', value: 1 },
      { id: 'b_seq_2', type: 'number', label: '2', category: 'order', value: 2 },
      { id: 'b_seq_3', type: 'number', label: '3', category: 'order', value: 3 },
      { id: 'b_seq_4', type: 'number', label: '4', category: 'order', value: 4 },
      { id: 'b_seq_5', type: 'number', label: '5', category: 'order', value: 5 }
    ],
    validateSolution: (blocks) => {
      const values = blocks.map((b) => b.value);
      const isCorrect = values.length >= 5 && values.slice(0, 5).every((v, i) => v === i + 1);
      if (isCorrect) {
        return { valid: true, message: 'Sequence verified! The garden beds burst into radiant bloom!' };
      }
      return {
        valid: false,
        message: 'The seeds are out of sequence.',
        hint: 'Arrange numbers from smallest to largest: 1, then 2, 3, 4, and 5.'
      };
    }
  },

  '1.3': {
    id: '1.3',
    number: 3,
    title: 'The Odd-Even Bridge',
    region: 'number-village',
    focus: 'Odd and even numbers',
    storyCondition: 'The ancient stone bridge over Sequence River has collapsed. Its supports require balanced Even stones.',
    learnText: 'Even numbers can be split into equal pairs of 2 (2, 4, 6, 8...). Odd numbers always have one left over.',
    exploreText: 'Examine the fallen bridge pylons requiring a pair of EVEN keystone charges [4, 8].',
    createText: 'Select the EVEN number keystones [4, 8] and place them into the bridge foundation.',
    restoreText: 'The stone arches rise from the river, locking into a solid, glowing walkway!',
    initialBlocks: [],
    availablePalette: [
      { id: 'b_num_3', type: 'number', label: 'Stone: 3 (Odd)', category: 'odd-even', value: 3 },
      { id: 'b_num_4', type: 'number', label: 'Stone: 4 (Even)', category: 'odd-even', value: 4 },
      { id: 'b_num_7', type: 'number', label: 'Stone: 7 (Odd)', category: 'odd-even', value: 7 },
      { id: 'b_num_8', type: 'number', label: 'Stone: 8 (Even)', category: 'odd-even', value: 8 },
      { id: 'b_rebuild', type: 'action', label: 'LOCK_BRIDGE_KEYSTONES()', category: 'actions' }
    ],
    validateSolution: (blocks) => {
      const nums = blocks.filter((b) => b.type === 'number').map((b) => b.value);
      const allEven = nums.length >= 2 && nums.every((n) => n % 2 === 0);
      const hasAction = blocks.some((b) => b.id === 'b_rebuild');
      if (allEven && hasAction) {
        return { valid: true, message: 'Even keystones balanced! The Odd-Even Bridge is fully rebuilt!' };
      }
      return {
        valid: false,
        message: 'The bridge foundation is unstable.',
        hint: 'Only select Even stones (4 and 8), then attach LOCK_BRIDGE_KEYSTONES().'
      };
    }
  },

  '1.4': {
    id: '1.4',
    number: 4,
    title: 'The Greater-Lesser Market',
    region: 'number-village',
    focus: 'Comparing values using >, <, =',
    storyCondition: 'The marketplace balancing scales are jammed. Trade cant resume without accurate comparison logic.',
    learnText: 'Greater Than (>) means more. Less Than (<) means fewer. Equal (=) means identical quantities.',
    exploreText: 'Inspect the market scale: Left basket has 12 apples, Right basket has 8 apples. 12 is GREATER than 8.',
    createText: 'Construct comparison: 12 > 8 and BALANCE_MARKET_SCALES().',
    restoreText: 'The scales harmonize with a musical chime! Market stalls illuminate and banners unfold!',
    initialBlocks: [],
    availablePalette: [
      { id: 'b_val_12', type: 'number', label: '12', category: 'values', value: 12 },
      { id: 'b_op_gt', type: 'operator', label: '>', category: 'operators', value: '>' },
      { id: 'b_op_lt', type: 'operator', label: '<', category: 'operators', value: '<' },
      { id: 'b_val_8', type: 'number', label: '8', category: 'values', value: 8 },
      { id: 'b_balance', type: 'action', label: 'BALANCE_MARKET_SCALES()', category: 'actions' }
    ],
    validateSolution: (blocks) => {
      const has12 = blocks.some((b) => b.value === 12);
      const hasGt = blocks.some((b) => b.value === '>');
      const has8 = blocks.some((b) => b.value === 8);
      if (has12 && hasGt && has8) {
        return { valid: true, message: 'Market comparison verified: 12 > 8! Market stalls reopen!' };
      }
      return {
        valid: false,
        message: 'Comparison equation is incorrect or incomplete.',
        hint: 'Arrange: 12, then >, then 8, followed by BALANCE_MARKET_SCALES().'
      };
    }
  },

  '1.5': {
    id: '1.5',
    number: 5,
    title: 'The Village Heartstone',
    region: 'number-village',
    focus: 'Combined number recognition, ordering and comparison',
    storyCondition: 'The central Heartstone of Number Village is cracked and dark. Restore its composite matrix.',
    learnText: 'Solving complex problems requires combining counting, ordering, and comparison in harmony.',
    exploreText: 'The Heartstone plinth requires 3 ordered power gems: [3, 6, 9] where each is greater than the previous.',
    createText: 'Assemble: [3 < 6] and [6 < 9] then CHANNEL_HEARTSTONE().',
    restoreText: 'A brilliant green shockwave pulses across the village! Grass turns vibrant emerald, trees glow, and the path to Variable Valley opens!',
    initialBlocks: [],
    availablePalette: [
      { id: 'b_v_3', type: 'number', label: 'Gem: 3', category: 'gems', value: 3 },
      { id: 'b_lt_1', type: 'operator', label: '<', category: 'operators', value: '<' },
      { id: 'b_v_6', type: 'number', label: 'Gem: 6', category: 'gems', value: 6 },
      { id: 'b_lt_2', type: 'operator', label: '<', category: 'operators', value: '<' },
      { id: 'b_v_9', type: 'number', label: 'Gem: 9', category: 'gems', value: 9 },
      { id: 'b_heart', type: 'action', label: 'CHANNEL_HEARTSTONE()', category: 'actions' }
    ],
    validateSolution: (blocks) => {
      const vals = blocks.map((b) => b.value);
      const validSeq = vals.includes(3) && vals.includes(6) && vals.includes(9) && vals.includes('<');
      const hasAction = blocks.some((b) => b.id === 'b_heart');
      if (validSeq && hasAction) {
        return { valid: true, message: 'Heartstone matrix restored! Number Village is fully saved! Number Master badge awarded!' };
      }
      return {
        valid: false,
        message: 'The Heartstone energy did not align.',
        hint: 'Order the gems with < operators: Gem: 3 < Gem: 6 < Gem: 9, then CHANNEL_HEARTSTONE().'
      };
    }
  },

  // -------------------------------------------------------------------------
  // REGION 2: VARIABLE VALLEY (Levels 2.1 to 2.5)
  // -------------------------------------------------------------------------
  '2.1': {
    id: '2.1',
    number: 6,
    title: 'The Empty Storage Chest',
    region: 'variable-valley',
    focus: 'Understand data and stored values',
    storyCondition: 'The storage chests have lost their contents and labels. Restore campsite resource data.',
    learnText: 'Data represents meaningful information: a player name ("Leo"), a wood count (25), or campfire status (true).',
    exploreText: 'Inspect the empty campsite chest waiting to store wood supply data.',
    createText: 'Store data value: SET_DATA(wood_supply, 25).',
    restoreText: 'The chest snaps shut and glows, its brass label displaying wood_supply: 25!',
    initialBlocks: [],
    availablePalette: [
      { id: 'b_var_wood', type: 'data_key', label: 'wood_supply', category: 'variables' },
      { id: 'b_val_25', type: 'value', label: '25', category: 'values', value: 25 },
      { id: 'b_store', type: 'action', label: 'STORE_IN_CHEST()', category: 'actions' }
    ],
    validateSolution: (blocks) => {
      const hasKey = blocks.some((b) => b.label === 'wood_supply');
      const hasVal = blocks.some((b) => b.value === 25);
      const hasStore = blocks.some((b) => b.id === 'b_store');
      if (hasKey && hasVal && hasStore) {
        return { valid: true, message: 'Data stored! The campsite chest is restored with active resource data!' };
      }
      return {
        valid: false,
        message: 'The chest is still empty or mislabeled.',
        hint: 'Combine wood_supply with value 25 and STORE_IN_CHEST().'
      };
    }
  },

  '2.2': {
    id: '2.2',
    number: 7,
    title: "The Namekeeper's Workshop",
    region: 'variable-valley',
    focus: 'Understand variables as named containers',
    storyCondition: 'The workshop sorting shelves have nameless unlabeled jars. Label the variable containers.',
    learnText: 'A variable is a labeled container that holds a value. Good variable names are clear: playerCoins, playerHealth, gameScore.',
    exploreText: 'Three glowing jars must be labeled for the adventuring party.',
    createText: 'Create containers: CREATE_VARIABLE("playerCoins") and CREATE_VARIABLE("playerHealth").',
    restoreText: 'Engraved golden nameplates appear on the shelves, sorting the workshop inventory!',
    initialBlocks: [],
    availablePalette: [
      { id: 'b_var_coins', type: 'variable', label: 'Variable: playerCoins', category: 'variables' },
      { id: 'b_var_hp', type: 'variable', label: 'Variable: playerHealth', category: 'variables' },
      { id: 'b_create_cont', type: 'action', label: 'REGISTER_CONTAINERS()', category: 'actions' }
    ],
    validateSolution: (blocks) => {
      const hasCoins = blocks.some((b) => b.label.includes('playerCoins'));
      const hasHp = blocks.some((b) => b.label.includes('playerHealth'));
      const hasReg = blocks.some((b) => b.id === 'b_create_cont');
      if (hasCoins && hasHp && hasReg) {
        return { valid: true, message: 'Variables named and registered! Workshop shelves reconnected!' };
      }
      return {
        valid: false,
        message: 'Containers missing or not registered.',
        hint: 'Place both playerCoins and playerHealth, then attach REGISTER_CONTAINERS().'
      };
    }
  },

  '2.3': {
    id: '2.3',
    number: 8,
    title: 'The Value Crystal',
    region: 'variable-valley',
    focus: 'Assign a value to a variable',
    storyCondition: 'The energy crystal cavern has run dry. Assign energy charge values to the mana crystal.',
    learnText: 'Assignment uses the equals sign (=) to place a value inside a variable: manaCrystal = 100.',
    exploreText: 'The central cyan crystal reservoir is empty (manaCrystal = 0). It requires 100 energy units.',
    createText: 'Assign: manaCrystal = 100 and ACTIVATE_CRYSTAL_STREAM().',
    restoreText: 'The crystal reservoir fills with dazzling cyan light, cascading into the crystal river!',
    initialBlocks: [],
    availablePalette: [
      { id: 'b_var_mana', type: 'variable', label: 'manaCrystal', category: 'variables' },
      { id: 'b_assign', type: 'operator', label: '=', category: 'operators', value: '=' },
      { id: 'b_val_100', type: 'number', label: '100', category: 'values', value: 100 },
      { id: 'b_stream', type: 'action', label: 'ACTIVATE_CRYSTAL_STREAM()', category: 'actions' }
    ],
    validateSolution: (blocks) => {
      const hasMana = blocks.some((b) => b.label === 'manaCrystal');
      const hasEqual = blocks.some((b) => b.value === '=');
      const has100 = blocks.some((b) => b.value === 100);
      if (hasMana && hasEqual && has100) {
        return { valid: true, message: 'Assignment verified: manaCrystal = 100! Crystal stream restored!' };
      }
      return {
        valid: false,
        message: 'Assignment failed.',
        hint: 'Arrange: manaCrystal, then =, then 100, followed by ACTIVATE_CRYSTAL_STREAM().'
      };
    }
  },

  '2.4': {
    id: '2.4',
    number: 9,
    title: 'The Changing Inventory',
    region: 'variable-valley',
    focus: 'Update values and track changes',
    storyCondition: 'The inventory hall supply ledger is frozen. A trade transaction must update the coins variable.',
    learnText: 'Variables change when values are added: coins = coins + 50 updates the stored total.',
    exploreText: 'Current inventory has coins = 50. The Restorer sells 2 mana crystals worth 50 coins.',
    createText: 'Update: coins = coins + 50 and COMMIT_TRANSACTION().',
    restoreText: 'The ledger flashes green as coins updates to 100! Supply carts start rolling again!',
    initialBlocks: [],
    availablePalette: [
      { id: 'b_inv_coins', type: 'variable', label: 'coins', category: 'variables' },
      { id: 'b_op_assign', type: 'operator', label: '=', category: 'operators', value: '=' },
      { id: 'b_inv_coins2', type: 'variable', label: 'coins', category: 'variables' },
      { id: 'b_op_plus', type: 'operator', label: '+', category: 'operators', value: '+' },
      { id: 'b_val_50', type: 'number', label: '50', category: 'values', value: 50 },
      { id: 'b_commit', type: 'action', label: 'COMMIT_TRANSACTION()', category: 'actions' }
    ],
    validateSolution: (blocks) => {
      const hasCoins = blocks.filter((b) => b.label === 'coins').length >= 1;
      const hasPlus = blocks.some((b) => b.value === '+');
      const has50 = blocks.some((b) => b.value === 50);
      if (hasCoins && hasPlus && has50) {
        return { valid: true, message: 'Variable update verified: coins = coins + 50! Inventory hall restored!' };
      }
      return {
        valid: false,
        message: 'Transaction formula invalid.',
        hint: 'Use the update pattern: coins = coins + 50, then COMMIT_TRANSACTION().'
      };
    }
  },

  '2.5': {
    id: '2.5',
    number: 10,
    title: 'The Memory Tree',
    region: 'variable-valley',
    focus: 'Combine naming, assignment and updating',
    storyCondition: 'The ancient Memory Tree is in stasis. Its multi-variable root system must be rekindled.',
    learnText: 'Programs manage complex systems using multiple variables working together.',
    exploreText: 'The Memory Tree roots need three variables: vitality = 100, branches = 8, and blooms = 24.',
    createText: 'Construct root program: vitality = 100, branches = 8, blooms = 24, AWAKEN_MEMORY_TREE().',
    restoreText: 'The Memory Tree erupts into brilliant violet and emerald blossoms! The entire Logical Forest is restored!',
    initialBlocks: [],
    availablePalette: [
      { id: 'b_root_vit', type: 'variable', label: 'vitality = 100', category: 'state' },
      { id: 'b_root_bra', type: 'variable', label: 'branches = 8', category: 'state' },
      { id: 'b_root_blo', type: 'variable', label: 'blooms = 24', category: 'state' },
      { id: 'b_awaken', type: 'action', label: 'AWAKEN_MEMORY_TREE()', category: 'actions' }
    ],
    validateSolution: (blocks) => {
      const hasVit = blocks.some((b) => b.label.includes('vitality'));
      const hasBra = blocks.some((b) => b.label.includes('branches'));
      const hasBlo = blocks.some((b) => b.label.includes('blooms'));
      const hasAwaken = blocks.some((b) => b.id === 'b_awaken');
      if (hasVit && hasBra && hasBlo && hasAwaken) {
        return { valid: true, message: 'Grand Memory Tree awakened! Logical Forest is completely restored! Variable Keeper badge awarded!' };
      }
      return {
        valid: false,
        message: 'The Memory Tree roots remain in stasis.',
        hint: 'Include all 3 root states (vitality = 100, branches = 8, blooms = 24) and AWAKEN_MEMORY_TREE().'
      };
    }
  }
};

interface ForestRestorationFlags {
  gateLanterns: boolean;
  countingGarden: boolean;
  oddEvenBridge: boolean;
  marketStalls: boolean;
  villageHeartstone: boolean;
  storageChest: boolean;
  namekeeperWorkshop: boolean;
  valueCrystals: boolean;
  changingInventory: boolean;
  memoryTree: boolean;
  isForestFullyRestored: boolean;
}

interface ProgressionState {
  currentKingdom: KingdomId;
  activeLevelId: string;
  completedLevelIds: string[];
  restorationFlags: ForestRestorationFlags;
  isCodingWorkspaceOpen: boolean;
  workspaceBlocks: any[];
  activeChallengeResult: { success: boolean; message: string; hint?: string } | null;
  earnedBadges: string[];
  discoveredArtifacts: string[];
  corruptedSignalRevealed: boolean;
  isRestorationCinematicPlaying: boolean;

  // Actions
  enterKingdom: (kingdom: KingdomId) => void;
  setActiveLevel: (levelId: string) => void;
  openCodingWorkspace: (levelId?: string) => void;
  closeCodingWorkspace: () => void;
  setWorkspaceBlocks: (blocks: any[]) => void;
  addBlockToWorkspace: (block: any) => void;
  removeBlockFromWorkspace: (blockIndex: number) => void;
  clearWorkspace: () => void;
  submitChallenge: () => { success: boolean; message: string; hint?: string };
  completeCurrentLevel: () => void;
  closeRestorationCinematic: () => void;
  resetForestProgress: () => void;
}

const getInitialProgress = () => {
  if (typeof window === 'undefined') {
    return {
      activeLevelId: '1.1',
      completedLevelIds: [],
      restorationFlags: {
        gateLanterns: false,
        countingGarden: false,
        oddEvenBridge: false,
        marketStalls: false,
        villageHeartstone: false,
        storageChest: false,
        namekeeperWorkshop: false,
        valueCrystals: false,
        changingInventory: false,
        memoryTree: false,
        isForestFullyRestored: false
      },
      earnedBadges: ['First Connection'],
      corruptedSignalRevealed: false
    };
  }
  try {
    const saved = localStorage.getItem('codeverse_forest_progression');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // fallback
  }
  return {
    activeLevelId: '1.1',
    completedLevelIds: [],
    restorationFlags: {
      gateLanterns: false,
      countingGarden: false,
      oddEvenBridge: false,
      marketStalls: false,
      villageHeartstone: false,
      storageChest: false,
      namekeeperWorkshop: false,
      valueCrystals: false,
      changingInventory: false,
      memoryTree: false,
      isForestFullyRestored: false
    },
    earnedBadges: ['First Connection'],
    corruptedSignalRevealed: false
  };
};

const savedState = getInitialProgress();

export const useProgressionStore = create<ProgressionState>((set, get) => ({
  currentKingdom: 'core-nexus',
  activeLevelId: savedState.activeLevelId || '1.1',
  completedLevelIds: savedState.completedLevelIds || [],
  restorationFlags: savedState.restorationFlags,
  isCodingWorkspaceOpen: false,
  workspaceBlocks: [],
  activeChallengeResult: null,
  earnedBadges: savedState.earnedBadges || ['First Connection'],
  discoveredArtifacts: [],
  corruptedSignalRevealed: savedState.corruptedSignalRevealed || false,
  isRestorationCinematicPlaying: false,

  enterKingdom: (kingdom) => {
    soundManager.playWarpEffect();
    set({ currentKingdom: kingdom });
  },

  setActiveLevel: (levelId) => set({ activeLevelId: levelId }),

  openCodingWorkspace: (levelId) => {
    const lvlId = levelId || get().activeLevelId;
    const def = LOGICAL_FOREST_LEVELS[lvlId];
    soundManager.playCelestialChime();
    set({
      activeLevelId: lvlId,
      isCodingWorkspaceOpen: true,
      workspaceBlocks: def ? [...def.initialBlocks] : [],
      activeChallengeResult: null
    });
  },

  closeCodingWorkspace: () => set({ isCodingWorkspaceOpen: false }),

  setWorkspaceBlocks: (blocks) => set({ workspaceBlocks: blocks }),

  addBlockToWorkspace: (block) => {
    soundManager.playCelestialChime();
    set((state) => ({
      workspaceBlocks: [...state.workspaceBlocks, { ...block, instanceId: `${block.id}_${Date.now()}` }]
    }));
  },

  removeBlockFromWorkspace: (blockIndex) => {
    set((state) => ({
      workspaceBlocks: state.workspaceBlocks.filter((_, i) => i !== blockIndex)
    }));
  },

  clearWorkspace: () => set({ workspaceBlocks: [] }),

  submitChallenge: () => {
    const activeLevel = LOGICAL_FOREST_LEVELS[get().activeLevelId];
    if (!activeLevel) {
      return { success: false, message: 'Invalid level definition.' };
    }

    const result = activeLevel.validateSolution(get().workspaceBlocks);
    if (result.valid) {
      soundManager.playCelestialChime();
      const res = { success: true, message: result.message };
      set({ activeChallengeResult: res });
      // Complete level and trigger world restoration
      get().completeCurrentLevel();
      return res;
    } else {
      const res = { success: false, message: result.message, hint: result.hint };
      set({ activeChallengeResult: res });
      return res;
    }
  },

  completeCurrentLevel: () => {
    const currentLvlId = get().activeLevelId;
    const completedList = get().completedLevelIds.includes(currentLvlId)
      ? get().completedLevelIds
      : [...get().completedLevelIds, currentLvlId];

    const flags = { ...get().restorationFlags };
    if (currentLvlId === '1.1') flags.gateLanterns = true;
    if (currentLvlId === '1.2') flags.countingGarden = true;
    if (currentLvlId === '1.3') flags.oddEvenBridge = true;
    if (currentLvlId === '1.4') flags.marketStalls = true;
    if (currentLvlId === '1.5') flags.villageHeartstone = true;
    if (currentLvlId === '2.1') flags.storageChest = true;
    if (currentLvlId === '2.2') flags.namekeeperWorkshop = true;
    if (currentLvlId === '2.3') flags.valueCrystals = true;
    if (currentLvlId === '2.4') flags.changingInventory = true;
    if (currentLvlId === '2.5') {
      flags.memoryTree = true;
      flags.isForestFullyRestored = true;
    }

    const badges = [...get().earnedBadges];
    if (currentLvlId === '1.5' && !badges.includes('Number Master')) {
      badges.push('Number Master');
    }
    if (currentLvlId === '2.5' && !badges.includes('Variable Keeper')) {
      badges.push('Variable Keeper');
    }

    // Determine next sequential level
    const levelOrder = ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1', '2.2', '2.3', '2.4', '2.5'];
    const currIdx = levelOrder.indexOf(currentLvlId);
    const nextLvlId = currIdx < levelOrder.length - 1 ? levelOrder[currIdx + 1] : currentLvlId;

    const isFinalLevel = currentLvlId === '2.5';

    // Save to localStorage
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(
          'codeverse_forest_progression',
          JSON.stringify({
            activeLevelId: nextLvlId,
            completedLevelIds: completedList,
            restorationFlags: flags,
            earnedBadges: badges,
            corruptedSignalRevealed: isFinalLevel
          })
        );
      } catch {
        // safe fallback
      }
    }

    set({
      completedLevelIds: completedList,
      activeLevelId: nextLvlId,
      restorationFlags: flags,
      earnedBadges: badges,
      corruptedSignalRevealed: isFinalLevel || get().corruptedSignalRevealed,
      isRestorationCinematicPlaying: isFinalLevel
    });
  },

  closeRestorationCinematic: () => set({ isRestorationCinematicPlaying: false }),

  resetForestProgress: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('codeverse_forest_progression');
    }
    set({
      activeLevelId: '1.1',
      completedLevelIds: [],
      restorationFlags: {
        gateLanterns: false,
        countingGarden: false,
        oddEvenBridge: false,
        marketStalls: false,
        villageHeartstone: false,
        storageChest: false,
        namekeeperWorkshop: false,
        valueCrystals: false,
        changingInventory: false,
        memoryTree: false,
        isForestFullyRestored: false
      },
      corruptedSignalRevealed: false,
      isRestorationCinematicPlaying: false
    });
  }
}));
