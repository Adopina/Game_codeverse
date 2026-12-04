# CODEVERSE — 3D Educational Adventure RPG
> **Official Theme:** *Whimsical Futuristic 3D Adventure RPG (Enchanted Futuristic Adventure)*

CODEVERSE is a production-grade, single-player, browser-based 3D educational adventure RPG.
It teaches core computer science, software engineering, computational thinking, algorithms, and logical systems through exploration, missions, puzzles, and real-time visual code synthesis.

---

## 🌟 The Experience Architecture

### 1. The Opening Cinematic & Onboarding Flow
1. **Intro Title Screen:** Cinematic panoramic sky islands with audio controls and a glowing "Tap to Open" portal gate. Returning players can resume immediately with their saved progress.
2. **5-Scene Great Disconnection Story:** Full narrative arc recounting the harmonic network of the 8 kingdoms, the unknown signal, the catastrophic Great Disconnection, the calling of a new explorer, and the journey starting at Core Nexus.
3. **Dedicated 3D Character Selection:** Choose between **Leo** (Explorer & Technologist) and **Clara** (Architect & Ciphermage) with complete gameplay parity, detailed lore cards, stat badges, and 3D preview.
4. **Cinematic Core Nexus Arrival:** Descending flyover into the Grand Concourse, floating crystal spires, cascading waterfalls, portal shrines, and initial handshake with Professor Byte and Byte-7 companion drone.
5. **Dimensional Gateway to Kingdom 1:** Step through the emerald-vortex portal to embark into **Logical Forest**.

### 2. Kingdom 1: Logical Forest (Complete 10-Level Curriculum)
- **Region 1: Number Village**
  - **Level 1.1:** *The Silent Number Gate* — Quantities, counting 5 energy stones.
  - **Level 1.2:** *The Counting Garden* — Ascending numerical order `[1, 2, 3, 4, 5]`.
  - **Level 1.3:** *The Odd-Even Bridge* — Even keystone identification `[4, 8]` spanning Sequence River.
  - **Level 1.4:** *The Greater-Lesser Market* — Comparison logic `12 > 8`.
  - **Level 1.5:** *The Village Heartstone* — Double comparison ordering `3 < 6 < 9` *(Awards "Number Master" Badge)*.
- **Region 2: Variable Valley**
  - **Level 2.1:** *The Empty Storage Chest* — Storing named data `wood_supply = 25`.
  - **Level 2.2:** *The Namekeeper's Workshop* — Variable naming conventions `playerCoins` and `playerHealth`.
  - **Level 2.3:** *The Value Crystal* — Direct value assignment `manaCrystal = 100`.
  - **Level 2.4:** *The Changing Inventory* — State updating `coins = coins + 50`.
  - **Level 2.5:** *The Memory Tree* — Multi-variable synchronization (`vitality = 100`, `branches = 8`, `blooms = 24`) *(Awards "Variable Keeper" Badge and Heart Crystal)*.
- **Awakening & Clue Transmission:** Completing Level 2.5 triggers the full *Forest Awakening Celebration Modal*, revealing a corrupted signal transmission hinting at the mysteries awaiting in Java Kingdom.

### 3. Integrated Gameplay & UI Systems
- **Visual Coding Workspace:** Interactive block-palette coding tool with drag-and-drop slots, Lumi's pedagogical hint box, and deterministic execution sandbox.
- **Master Game HUD:** Dynamic kingdom breadcrumbs (`LOGICAL FOREST • NUMBER VILLAGE`), Main Quest tracker, circular radar minimap with POI markers, XP bar, inventory, and graphics switcher.
- **Adaptive Performance Quality Presets:** On-the-fly toggling between `Low`, `Medium`, and `High` presets (adjusting shadow resolution, draw distance, and pixel ratio) to ensure 60 FPS on any hardware.
- **Audio Synthesizer:** Fully procedural Web Audio API sound generator (chimes, warp effects, button clicks, portal ambience) requiring zero external asset downloads.

---

## 🚀 Quickstart & Development

### Prerequisites
- Node.js 18+ / 20+
- npm 9+

### Install Dependencies
```bash
cd client
npm install
```

### Run Local Development Server
```bash
cd client
npm run dev
```
The game will start on `http://localhost:5173/`.

### Run Test Suite
```bash
cd client
npm test
```
Executes all 14 core game system unit and integration tests (100% pass rate).

### Build for Production
```bash
cd client
npm run build
```
Generates minified, tree-shaken static assets in `client/dist/`.

### Preview Production Build
```bash
cd client
npm run preview -- --port 3000 --host
```

---

## 🌐 Deployment Instructions

CODEVERSE is completely client-side rendered with browser persistence (`localStorage`), requiring zero backend server execution to play the full game.

### Deployment Options:
- **Cloudflare Pages:** Connect Git repository, set build directory to `client/dist`, build command `npm run build`.
- **Vercel:** Root directory `client`, framework preset `Vite`, output directory `dist`.
- **Netlify:** Base directory `client`, build command `npm run build`, publish directory `client/dist`.
- **Static S3 / GitHub Pages:** Upload contents of `client/dist/` to any static web host or CDN bucket.

---

## 📐 Technology Stack
- **Rendering:** Three.js, React Three Fiber (`@react-three/fiber`), React Three Drei (`@react-three/drei`)
- **UI & Layout:** React 18, Tailwind CSS, Lucide Icons
- **State Management:** Zustand (reactive stores for player, game flow, progression, input, quality)
- **Audio:** Web Audio API procedural oscillator synthesis
- **Testing:** Node.js native test runner with TypeScript strip-types
