import { test, describe } from 'node:test';
import assert from 'node:assert';

describe('CODEVERSE Core Game Systems & Progression Tests', () => {
  test('Canonical 8 Kingdoms and Nexus are properly registered', async () => {
    // Dynamic import of shared kingdoms constant
    const { KINGDOMS } = await import('../../shared/constants/kingdoms.ts');

    assert.ok(KINGDOMS['core-nexus'], 'Core Nexus must exist');
    assert.ok(KINGDOMS['logical-forest'], 'Logical Forest must exist');
    assert.ok(KINGDOMS['java-kingdom'], 'Java Kingdom must exist');
    assert.ok(KINGDOMS['python-wilds'], 'Python Wilds must exist');
    assert.ok(KINGDOMS['webcity'], 'WebCity must exist');
    assert.ok(KINGDOMS['data-district'], 'Data District must exist');
    assert.ok(KINGDOMS['cloud-skywalker'], 'Cloud Skywalker must exist');
    assert.ok(KINGDOMS['cyber-fortress'], 'Cyber Fortress must exist');
    assert.ok(KINGDOMS['ai-laboratory'], 'AI Laboratory must exist');

    assert.strictEqual(Object.keys(KINGDOMS).length, 9, 'Must have exactly 8 kingdoms + Core Nexus');
  });

  test('MVP Scope validation: Core Nexus and Logical Forest are available in MVP', async () => {
    const { KINGDOMS } = await import('../../shared/constants/kingdoms.ts');

    assert.strictEqual(KINGDOMS['core-nexus'].isAvailableInMvp, true);
    assert.strictEqual(KINGDOMS['logical-forest'].isAvailableInMvp, true);
    assert.strictEqual(KINGDOMS['java-kingdom'].isAvailableInMvp, false);
    assert.strictEqual(KINGDOMS['python-wilds'].isAvailableInMvp, false);

    // Verify Logical Forest regions
    const forest = KINGDOMS['logical-forest'];
    assert.strictEqual(forest.regions.length, 2, 'Logical forest must have 2 regions in Phase 1');
    assert.strictEqual(forest.regions[0].id, 'number-village');
    assert.strictEqual(forest.regions[1].id, 'variable-valley');
    assert.strictEqual(forest.regions[0].missionCount, 5, 'Number Village has 5 levels');
    assert.strictEqual(forest.regions[1].missionCount, 5, 'Variable Valley has 5 levels');
  });

  test('Character Selection & Mechanical Parity', async () => {
    const { usePlayerStore } = await import('../src/stores/usePlayerStore.ts');

    // Initial state is Leo or Clara
    usePlayerStore.getState().setCharacter('leo');
    assert.strictEqual(usePlayerStore.getState().selectedCharacter, 'leo');

    // Switch to Clara
    usePlayerStore.getState().setCharacter('clara');
    assert.strictEqual(usePlayerStore.getState().selectedCharacter, 'clara');
    assert.strictEqual(usePlayerStore.getState().profile.selectedCharacter, 'clara');

    // Switch back to Leo
    usePlayerStore.getState().setCharacter('leo');
    assert.strictEqual(usePlayerStore.getState().selectedCharacter, 'leo');
  });

  test('XP Progression & Level Up calculation', async () => {
    const { usePlayerStore } = await import('../src/stores/usePlayerStore.ts');

    const initialXp = usePlayerStore.getState().profile.globalXp;

    // Add 200 XP
    usePlayerStore.getState().addXp(200);
    const newXp = usePlayerStore.getState().profile.globalXp;
    assert.strictEqual(newXp, initialXp + 200);

    // Threshold calculation: 250 XP per level
    const expectedLevel = Math.floor(newXp / 250) + 1;
    assert.strictEqual(usePlayerStore.getState().profile.playerLevel, expectedLevel);
  });

  test('Input State & Virtual Joystick Normalization', async () => {
    const { useInputStore } = await import('../src/stores/useInputStore.ts');

    // Test Key mapping
    useInputStore.getState().setKey('KeyW', true);
    assert.strictEqual(useInputStore.getState().forward, true);

    useInputStore.getState().setKey('KeyW', false);
    assert.strictEqual(useInputStore.getState().forward, false);

    // Test Virtual Joystick clamping (-1 to 1)
    useInputStore.getState().setJoystick(0.75, -0.5);
    assert.strictEqual(useInputStore.getState().joystickX, 0.75);
    assert.strictEqual(useInputStore.getState().joystickY, -0.5);

    // Reset
    useInputStore.getState().resetAll();
    assert.strictEqual(useInputStore.getState().joystickX, 0);
    assert.strictEqual(useInputStore.getState().joystickY, 0);
    assert.strictEqual(useInputStore.getState().forward, false);
  });

  test('Dialogue State Machine with Multi-Speaker Support', async () => {
    const { useGameStore } = await import('../src/stores/useGameStore.ts');

    let completed = false;
    useGameStore.getState().openDialogue({
      speaker: 'Professor Byte',
      role: 'Architect',
      avatar: 'byte',
      lines: ['Intro line', 'Companion line'],
      lineItems: [
        { speaker: 'Professor Byte', role: 'Architect', avatar: 'byte', text: 'Intro line' },
        { speaker: 'Byte-7', role: 'Companion', avatar: 'drone', text: 'Beep! Adventure protocol activated!' }
      ],
      onComplete: () => {
        completed = true;
      }
    });

    const dialog = useGameStore.getState().activeDialogue;
    assert.ok(dialog);
    assert.strictEqual(dialog.currentLineIndex, 0);
    assert.strictEqual(dialog.lineItems[0].speaker, 'Professor Byte');

    // Advance to line 2 (Byte-7 line)
    useGameStore.getState().advanceDialogue();
    assert.strictEqual(useGameStore.getState().activeDialogue.currentLineIndex, 1);
    assert.strictEqual(useGameStore.getState().activeDialogue.lineItems[1].speaker, 'Byte-7');

    // Advance beyond last line triggers completion & closes modal
    useGameStore.getState().advanceDialogue();
    assert.strictEqual(useGameStore.getState().activeDialogue, null);
    assert.strictEqual(completed, true, 'onComplete callback must be invoked');
  });

  test('Complete 5-Scene Story Cinematic Progression', async () => {
    const { useGameStore } = await import('../src/stores/useGameStore.ts');

    // Start cinematic from title
    useGameStore.getState().startIntroCinematic();
    assert.strictEqual(useGameStore.getState().flowStage, 'CINEMATIC_SCENE_1');

    // Step through scenes 1 to 5
    useGameStore.getState().nextCinematicScene();
    assert.strictEqual(useGameStore.getState().flowStage, 'CINEMATIC_SCENE_2');

    useGameStore.getState().nextCinematicScene();
    assert.strictEqual(useGameStore.getState().flowStage, 'CINEMATIC_SCENE_3');

    useGameStore.getState().nextCinematicScene();
    assert.strictEqual(useGameStore.getState().flowStage, 'CINEMATIC_SCENE_4');

    useGameStore.getState().nextCinematicScene();
    assert.strictEqual(useGameStore.getState().flowStage, 'CINEMATIC_SCENE_5');

    // Next after scene 5 leads directly to Character Selection
    useGameStore.getState().nextCinematicScene();
    assert.strictEqual(useGameStore.getState().flowStage, 'CHARACTER_SELECTION');
  });

  test('Skip Cinematic & Character Selection to Core Nexus Handshake', async () => {
    const { useGameStore } = await import('../src/stores/useGameStore.ts');
    const { usePlayerStore } = await import('../src/stores/usePlayerStore.ts');

    // Test Skip functionality
    useGameStore.getState().startIntroCinematic();
    useGameStore.getState().skipCinematic();
    assert.strictEqual(useGameStore.getState().flowStage, 'CHARACTER_SELECTION');

    // Select Clara & Confirm
    usePlayerStore.getState().setCharacter('clara');
    useGameStore.getState().confirmCharacterSelection('clara');

    // Flow stage moves to Arrival Cinematic
    assert.strictEqual(useGameStore.getState().flowStage, 'ARRIVAL_CINEMATIC');
    assert.strictEqual(useGameStore.getState().hasCompletedIntro, true);

    // Camera arrival completes -> First Dialogue triggered
    useGameStore.getState().completeArrivalCinematic();
    assert.strictEqual(useGameStore.getState().flowStage, 'FIRST_DIALOGUE');

    // Complete First Dialogue -> Enters Playable state
    useGameStore.getState().completeArrivalDialogue();
    assert.strictEqual(useGameStore.getState().flowStage, 'PLAYING');
    assert.strictEqual(useGameStore.getState().hasSeenArrivalDialogue, true);
  });

  test('Returning Player Flow & Replay Intro Functionality', async () => {
    const { useGameStore } = await import('../src/stores/useGameStore.ts');

    // Return to title screen
    useGameStore.getState().returnToTitle();
    assert.strictEqual(useGameStore.getState().flowStage, 'TITLE_SCREEN');

    // Returning player continues journey directly
    useGameStore.getState().continueSavedJourney();
    assert.strictEqual(useGameStore.getState().flowStage, 'PLAYING');

    // Replay Intro resets back to Scene 1
    useGameStore.getState().replayIntro();
    assert.strictEqual(useGameStore.getState().flowStage, 'CINEMATIC_SCENE_1');
  });

  test('All 10 Logical Forest Levels & Regions Registration', async () => {
    const { LOGICAL_FOREST_LEVELS } = await import('../src/stores/useProgressionStore.ts');

    const expectedLevels = ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1', '2.2', '2.3', '2.4', '2.5'];
    for (const lvlId of expectedLevels) {
      assert.ok(LOGICAL_FOREST_LEVELS[lvlId], `Level ${lvlId} must be registered`);
    }

    // Check Number Village (1.1 - 1.5)
    for (let i = 1; i <= 5; i++) {
      const lvl = LOGICAL_FOREST_LEVELS[`1.${i}`];
      assert.strictEqual(lvl.region, 'number-village');
    }

    // Check Variable Valley (2.1 - 2.5)
    for (let i = 1; i <= 5; i++) {
      const lvl = LOGICAL_FOREST_LEVELS[`2.${i}`];
      assert.strictEqual(lvl.region, 'variable-valley');
    }
  });

  test('Logical Forest Level 1.1 - 1.5 Number Village Coding Validations', async () => {
    const { LOGICAL_FOREST_LEVELS } = await import('../src/stores/useProgressionStore.ts');

    // Level 1.1: Silent Number Gate
    const l11 = LOGICAL_FOREST_LEVELS['1.1'];
    const invalid11 = l11.validateSolution([{ type: 'number', value: 3 }]);
    assert.strictEqual(invalid11.valid, false);
    const valid11 = l11.validateSolution([
      { type: 'number', value: 5 },
      { type: 'action', id: 'b_act_gate' }
    ]);
    assert.strictEqual(valid11.valid, true);

    // Level 1.2: Counting Garden (Order 1, 2, 3, 4, 5)
    const l12 = LOGICAL_FOREST_LEVELS['1.2'];
    const invalid12 = l12.validateSolution([
      { value: 1 }, { value: 3 }, { value: 2 }, { value: 4 }, { value: 5 }
    ]);
    assert.strictEqual(invalid12.valid, false);
    const valid12 = l12.validateSolution([
      { value: 1 }, { value: 2 }, { value: 3 }, { value: 4 }, { value: 5 }
    ]);
    assert.strictEqual(valid12.valid, true);

    // Level 1.3: Odd-Even Bridge (Even stones 4 and 8)
    const l13 = LOGICAL_FOREST_LEVELS['1.3'];
    const invalid13 = l13.validateSolution([
      { type: 'number', value: 3 },
      { type: 'number', value: 4 },
      { type: 'action', id: 'b_rebuild' }
    ]);
    assert.strictEqual(invalid13.valid, false);
    const valid13 = l13.validateSolution([
      { type: 'number', value: 4 },
      { type: 'number', value: 8 },
      { type: 'action', id: 'b_rebuild' }
    ]);
    assert.strictEqual(valid13.valid, true);
  });

  test('Logical Forest Level 2.1 - 2.5 Variable Valley Validations', async () => {
    const { LOGICAL_FOREST_LEVELS } = await import('../src/stores/useProgressionStore.ts');

    // Level 2.1: Storage Chest
    const l21 = LOGICAL_FOREST_LEVELS['2.1'];
    const valid21 = l21.validateSolution([
      { label: 'wood_supply' },
      { value: 25 },
      { id: 'b_store' }
    ]);
    assert.strictEqual(valid21.valid, true);

    // Level 2.3: Value Crystal (manaCrystal = 100)
    const l23 = LOGICAL_FOREST_LEVELS['2.3'];
    const valid23 = l23.validateSolution([
      { label: 'manaCrystal' },
      { value: '=' },
      { value: 100 }
    ]);
    assert.strictEqual(valid23.valid, true);

    // Level 2.5: Grand Memory Tree Multi-Variable Program
    const l25 = LOGICAL_FOREST_LEVELS['2.5'];
    const valid25 = l25.validateSolution([
      { label: 'vitality = 100' },
      { label: 'branches = 8' },
      { label: 'blooms = 24' },
      { id: 'b_awaken' }
    ]);
    assert.strictEqual(valid25.valid, true);
  });

  test('Graphics Quality Presets (Low, Medium, High)', async () => {
    const { useQualityStore } = await import('../src/stores/useQualityStore.ts');

    // Low Quality
    useQualityStore.getState().setPreset('low');
    assert.strictEqual(useQualityStore.getState().preset, 'low');
    assert.strictEqual(useQualityStore.getState().shadowResolution, 512);
    assert.strictEqual(useQualityStore.getState().enableShadows, false);

    // High Quality
    useQualityStore.getState().setPreset('high');
    assert.strictEqual(useQualityStore.getState().preset, 'high');
    assert.strictEqual(useQualityStore.getState().shadowResolution, 2048);
    assert.strictEqual(useQualityStore.getState().enableShadows, true);

    // Reset to Medium
    useQualityStore.getState().setPreset('medium');
    assert.strictEqual(useQualityStore.getState().preset, 'medium');
  });

  test('Dimensional Travel State Machine between Core Nexus & Logical Forest', async () => {
    const { useProgressionStore } = await import('../src/stores/useProgressionStore.ts');

    // Initial state is core-nexus
    useProgressionStore.getState().enterKingdom('core-nexus');
    assert.strictEqual(useProgressionStore.getState().currentKingdom, 'core-nexus');

    // Warp to logical-forest
    useProgressionStore.getState().enterKingdom('logical-forest');
    assert.strictEqual(useProgressionStore.getState().currentKingdom, 'logical-forest');

    // Return to core-nexus
    useProgressionStore.getState().enterKingdom('core-nexus');
    assert.strictEqual(useProgressionStore.getState().currentKingdom, 'core-nexus');
  });
});
