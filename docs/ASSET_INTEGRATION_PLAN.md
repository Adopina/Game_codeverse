# CODEVERSE — 3D Asset Integration Plan
*Prepared by Principal 3D Game Architect & Lead Gameplay Engineer*
*Date: 2026-11-24*

---

## 1. Integration Principles & Safety Constraints

To comply with `AGENTS.md` and project requirements:
1. **Preserve Working Game Systems:** Physics (`@react-three/rapier` or kinematic character controller), input systems, quest state machines, and visual coding terminals remain 100% intact.
2. **Preserve Original Asset Files:** All 2,052 original files in `client/public/models/` remain unaltered. We do not delete, rename, or overwrite any source `.blend`, `.fbx`, or `.obj` files.
3. **No Scene Disruptions During Planning:** Existing scene components continue running seamlessly until the owner approves specific asset integration phases.
4. **Prefer Web-Ready GLB/GLTF:** All assets rendered in WebGL must be `.glb` or `.gltf` with instanced draw calls and shared textures.

---

## 2. Phased Integration Roadmap

```mermaid
flowchart TD
    A["Asset Library Audit Complete (2,052 files)"] --> B["Phase 1: Production Characters Integration"]
    B --> C["Phase 2: Complete Logical Forest World Integration"]
    C --> D["Phase 3: Core Nexus Grand Concourse Refinement"]
    
    subgraph "Phase 1: Characters"
        B1["leo.glb (21 Animations)"]
        B2["clara.glb (35 Animations + Phonemes)"]
        B3["byte7.glb (Hover Action & PBR)"]
        B4["professor_byte.glb (Unlit Stylized Shading)"]
    end
    
    subgraph "Phase 2: Logical Forest"
        C1["KayKit Instanced Foliage (Trees, Bushes, Rocks, Paths)"]
        C2["Number Village (Houses, Inn, Market Stands, Wells)"]
        C3["Level 1.3 Odd-Even Bridge & Ruins Piers"]
        C4["Variable Valley (Chest, Namekeeper Workshop, Memory Tree)"]
        C5["10 Puzzle Altar Ruins Plinths"]
    end
    
    subgraph "Phase 3: Core Nexus"
        D1["Sci-Fi Tech Colonnades & Hexagon Ground Inlays"]
        D2["8 Dimensional Portal Ruins Arches"]
        D3["Central Crystal Energy Conduits"]
    end
```

---

## 3. Phase 1 — Production Character Integration

All 4 character models are self-contained `.glb` files and passed in-engine WebGL loading tests:

### 3.1 Leo (`leo.glb` — 2.82 MB, 2,860 Tris)
- **Animation Mapping:**
  - `IDLE` State $\rightarrow$ `'idle'` animation (or `'idle_tired'` on low stamina).
  - `WALK` State $\rightarrow$ `'walk'` (with directional blend to `'walk_left'`, `'walk_right'`).
  - `RUN` State $\rightarrow$ `'run'`.
  - `JUMP` State $\rightarrow$ `'jumping'` (transitioning to `'air'`).
  - `FALL` State $\rightarrow$ `'falling'` (transitioning to `'landing'`).
- **Implementation Pattern:**
  ```tsx
  const { scene, animations } = useGLTF('/models/characters/leo.glb');
  const { actions } = useAnimations(animations, groupRef);
  
  useEffect(() => {
    const action = actions[movementState === 'RUN' ? 'run' : movementState === 'WALK' ? 'walk' : 'idle'];
    action?.reset().fadeIn(0.2).play();
    return () => action?.fadeOut(0.2);
  }, [movementState]);
  ```

### 3.2 Clara (`clara.glb` — 8.70 MB, 3,022 Tris)
- **Animation Mapping:**
  - `IDLE` State $\rightarrow$ `'idle'`, `'Idle 2'`, or `'Idle 3'`.
  - `WALK` State $\rightarrow$ `'walk'` or `'walk_fast'`.
  - `RUN` State $\rightarrow$ `'run'`.
  - `JUMP` State $\rightarrow$ `'jump_start'` $\rightarrow$ `'jump_loop'` $\rightarrow$ `'jump_falling'` $\rightarrow$ `'jump_end'`.
  - Dialogue Interactions $\rightarrow$ `'cycle_talking'`, `'expressions_blinking'`, and 8 lip-sync phonemes during NPC conversations.

### 3.3 Byte-7 (`byte7.glb` — 1.00 MB, 30,188 Tris)
- **Animation:** Plays `'sphere body|sphere bodyAction'` continuously.
- **Lighting:** Renders self-illuminated emissive thruster and cyan ocular lights (`eyes_light`, `thruster_light`).

### 3.4 Professor Byte (`professor_byte.glb` — 2.12 MB, 39,946 Tris)
- **Material:** Stylized cartoon mentor utilizing `KHR_materials_unlit` shading.
- **Placement:** Placed at Core Nexus Grand Concourse plinth `(0, 0, -4.5)` with idle floating hover effect.

---

## 4. Phase 2 — Logical Forest Best Asset Selections

### 4.1 Region 1: Number Village (Levels 1.1 – 1.5)

1. **Level 1.1: The Silent Number Gate**
   - **Gate Structure:** `Ultimate Modular Ruins Pack/OBJ/Arch_Gothic.obj` combined with `Modular Medieval Buildings/OBJ/WallEntranceBricks.obj`.
   - **Energy Receptors:** 5 `KayKit` stone plinths (`Rock_1_A_Color1.gltf`) bearing golden floating crystals.

2. **Level 1.2: The Counting Garden**
   - **Perimeter:** `Medieval Village Pack/Props/OBJ/Fence.obj` enclosing garden rows.
   - **Flora Beds:** 5 sequential flower plots using `KayKit_Forest_Nature_Pack/Assets/gltf/Flower_1_A_Color1.gltf` through `Flower_3_C`.

3. **Level 1.3: The Odd-Even Bridge**
   - **Bridge Deck:** `Modular Medieval Buildings/OBJ/Bridge.obj`.
     - *Broken State:* Submerged broken deck sections and `Ruins/OBJ/Bricks.obj` in Sequence River.
     - *Restored State:* Solid elevated deck spanning riverbanks with glowing keystone runes.
   - **Abutments & Piers:** `Ultimate Modular Ruins Pack/OBJ/Column_BridgeSupport.obj`.

4. **Level 1.4: The Greater-Lesser Market**
   - **Market Architecture:** `Medieval Village Pack/Props/OBJ/MarketStand_1.obj` and `MarketStand_2.obj`.
   - **Stock Goods:** `Crate.obj`, `Barrel.obj`, `Bags.obj` displaying comparison numbers `12 > 8`.

5. **Level 1.5: The Village Heartstone**
   - **Heartstone Base:** `Medieval Village Pack/Props/OBJ/Well.obj` surrounded by ancient stone paving.
   - **Central Core:** Floating octahedron crystal glowing with ordered double-comparison resonance `3 < 6 < 9`.
   - **Town Architecture:** Surrounding Number Village houses (`House_1.obj` through `House_4.obj`, `Inn.obj`).

---

### 4.2 Region 2: Variable Valley (Levels 2.1 – 2.5)

1. **Level 2.1: The Empty Storage Chest**
   - **Chest Model:** `Ultimate Modular Ruins Pack/OBJ/Chest.obj` and `Chest_Gold.obj`.
   - **Interactive State:** Chest opens upon assigning `wood_supply = 25`, releasing glowing particle embers.

2. **Level 2.2: The Namekeeper's Workshop**
   - **Workshop Building:** `Medieval Village Pack/Buildings/OBJ/Blacksmith.obj` with chimney smoke and holographic blueprint displays.
   - **Props:** Anvil, wooden barrels, tool racks for `playerCoins` and `playerHealth`.

3. **Level 2.3: The Value Crystal**
   - **Crystal Plinth:** `Ultimate Modular Ruins Pack/OBJ/Column_Round.obj` with rotating emissive crystal shards (`manaCrystal = 100`).

4. **Level 2.4: The Changing Inventory**
   - **Terminal Station:** `Medieval Village Pack/Props/OBJ/Cart.obj` and storage crates updating `coins = coins + 50`.

5. **Level 2.5: The Colossal Memory Tree**
   - **Tree Core:** Giant multi-tiered trunk using `Ultimate Stylized Nature` tree geometry enhanced with glowing violet/gold data roots and cascading leaves.
   - **Memory Pods:** 3 floating data crystals orbiting the branches representing `vitality`, `branches`, and `blooms`.

---

## 5. React Three Fiber Component Architecture

To maintain modularity and high performance, we propose the following component architecture:

```
client/src/game/
├── characters/
│   ├── LeoCharacter.tsx           // GLB loader with 21 animation mixer states
│   ├── ClaraCharacter.tsx         // GLB loader with 35 animation mixer states
│   ├── Byte7Companion.tsx         // High-detail PBR drone model with hover action
│   └── ProfessorByteNPC.tsx       // Stylized unlit mentor with dialogue triggers
├── environment/
│   ├── InstancedForestFoliage.tsx // GPU Instanced Trees, Bushes & Rocks
│   ├── VillageArchitecture.tsx    // Converted GLB houses, market stands, fences
│   ├── OddEvenBridgeMesh.tsx      // Dynamic broken/restored bridge model
│   └── MemoryTreeStructure.tsx    // Monumental Variable Valley landmark
```

### Instanced Foliage Pattern
```tsx
import { Instances, Instance, useGLTF } from '@react-three/drei';

export const InstancedForestTrees: React.FC<{ transforms: Array<[number, number, number]> }> = ({ transforms }) => {
  const { nodes, materials } = useGLTF('/models/KayKit_Forest_Nature_Pack/Assets/gltf/Tree_1_A_Color1.gltf');
  return (
    <Instances range={transforms.length} material={materials.forest} geometry={nodes.Tree.geometry}>
      {transforms.map((pos, i) => (
        <Instance key={i} position={pos} />
      ))}
    </Instances>
  );
};
```

---

## 6. Execution Milestones & Owner Approval Gates

- **Gate 1 (Owner Review):** Approve asset selection catalogue, performance audit, and this integration plan.
- **Milestone A:** Integrate `leo.glb`, `clara.glb`, `byte7.glb`, and `professor_byte.glb` into `CharacterModel.tsx`, `Byte7Drone.tsx`, and `NPCProfessorByte.tsx` while verifying animation transitions.
- **Milestone B:** Deploy `KayKit` instanced foliage across Number Village and Variable Valley (reducing foliage draw calls to <5).
- **Milestone C:** Deploy converted GLB village buildings, market stalls, and Odd-Even bridge into `LogicalForestScene.tsx`.
- **Milestone D:** Complete visual pass and browser benchmark verification.
