# ⚔️ DS DUNGEON — Data Structures Adventure

[![Live Demo](https://img.shields.io/badge/Play_Now-Live_Game-00f2fe?style=for-the-badge&logo=google-chrome&logoColor=white)](https://ravimodi-98.github.io/Ds_Dungen/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![HTML5 Canvas](https://img.shields.io/badge/HTML5-Canvas_2D-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![Web Audio API](https://img.shields.io/badge/Web_Audio-Procedural_SFX-9333ea?style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

> **An interactive, retro-fantasy dungeon crawler where Computer Science data structures power the realm! Solve puzzles, cast operations at ancient altars, and conquer the Data Core.**

---

## 🎮 Play Online

Play the game instantly in your browser (no installation needed, mobile & desktop friendly):

🔗 **[https://ravimodi-98.github.io/Ds_Dungen/](https://ravimodi-98.github.io/Ds_Dungen/)**

---

## 📖 Story & Gameplay Overview

In **DS Dungeon**, you awaken as the **Code Knight** inside the Nexus Sanctuary. The ancient Data Core has fallen out of balance, locking the realm's chambers. To restore harmony, you must traverse six distinct dungeon chambers, operating real Data Structures in real-time to complete tasks, defeat corruptions, and unlock the final boss trial!

Each chamber features live, animated visual representations of fundamental computer science data structures.

---

## 🏰 Dungeon Chambers

| Chamber | Data Structure | Principle / Theme | Core Operations |
| :--- | :--- | :--- | :--- |
| **Level 1: Stack Monolith** | **Stack** | `LIFO` (Last-In, First-Out) | `PUSH`, `POP`, `PEEK` |
| **Level 2: Queue Energy Conduit** | **Queue** | `FIFO` (First-In, First-Out) | `ENQUEUE`, `DEQUEUE`, `FRONT` |
| **Level 3: Linked List Catacombs** | **Singly Linked List** | Dynamic Pointers & Nodes | `INSERT HEAD`, `INSERT TAIL`, `SEARCH`, `DELETE HEAD` |
| **Level 4: BST Runic Sanctuary** | **Binary Search Tree** | `Left < Root < Right` | `INSERT KEY`, `SEARCH KEY`, `IN-ORDER TRAVERSE` |
| **Level 5: Graph Portal Web** | **Graph (Adjacency Matrix)** | Vertices & Edges Network | `BFS WAVE (Queue)`, `DFS DIVE (Stack)`, `SHORTEST PATH` |
| **Level 6: The Data Core (Final Trial)** | **Unified Matrix** | Multi-Structure Mastery | Combined Trial across all DS operations! |

---

## ✨ Key Features

- **⚡ Live Data Structure Visualizer:** See elements push, pop, enqueue, branch, and traverse in real-time with fluid animations and glow effects.
- **🤖 BYTE — AI DS Companion Log:**
  - **Movable & Resizable:** Drag the header to place anywhere on screen; grab the bottom-right touch handle (`⤡`) to resize width & height to your preference.
  - **Fresh Level Briefings:** Automatically starts with a clean, dedicated briefing log whenever you enter any chamber.
  - **Structured Question & Output Breakdown:** Displays the **❓ Question Asked**, **📤 Real-time Output & State Produced**, **💡 CS Concept Theory**, and **💰 Rewards Earned**.
  - **Collapsible & Persistent:** Minimize (`−` / `+`) with unread badges, reset (`🔄`), and remembers custom position/size across rooms via `localStorage`.
- **🔢 Custom Value Insertion System:**
  - Press **`[C]`** or tap **`[C] CUSTOM`** at any altar to insert custom numbers of your choice into Binary Search Tree, Stack, Queue, or Linked List.
  - Features an on-screen **Mobile Numpad**, incremental steppers, and quick preset chips (`10`, `25`, `42`, `50`, `75`, `99`).
- **🌳 Step-by-Step Dynamic BST:** Level 4 starts completely empty (`[ EMPTY BST ]`) and dynamically renders the balanced tree node-by-node as values are inserted.
- **🔒 Dynamic Level-Gated Return Portals:** Return-to-Hub portals lock upon entering each level and unlock with a dramatic multi-phase animation (celestial light pillar, shockwaves, and fanfare) upon finishing all chamber missions.
- **📱 Dual Responsive Controls:**
  - **Mobile Touch Controls:** Discrete on-screen D-Pad arrow buttons with generous tap hitboxes + 5 dedicated context-sensitive action buttons (`[P]`, `[C]`, `[O]`, `[K]`, `[J]`, `[E]`).
  - **Desktop Keyboard Controls:** Full WASD / Arrow key movement and single-key shortcuts.
- **🔊 Zero-Dependency Web Audio Synthesizer:** Procedurally generated sound effects for footsteps, altars, portal hums, coin rewards, and victory fanfares.
- **🗺️ Interactive Dungeon Map:** In-game fast travel map modal with room completion stars and chamber previews.
- **💾 Persistent Progression:** Automatic local storage tracking for player XP, Level Ups, Coins, Gems, unlocked rooms, and 3-star chamber ratings.
- **🎆 Victory & Intro Cutscenes:** Animated particle fireworks, confetti, and story dialogue.

---

## 🕹️ Controls Guide

### Keyboard Controls
- **Movement:** `W` `A` `S` `D` or `Arrow Keys`
- **Interact / Enter Portal:** `E` or `Space` or `Enter`
- **Chamber Action 1 (Push / Enqueue / Insert Head / BST Insert):** `P`
- **Custom Value Insertion (Insert Any Value):** `C`
- **Chamber Action 2 (Pop / Dequeue / Insert Tail / BST Search / DFS):** `O`
- **Chamber Action 3 (Peek / Front / Linked Search / BST Sorted / Graph Path):** `K`
- **Chamber Action 4 (Delete Head / Graph BFS / Final Trial BFS):** `J`
- **Toggle Dungeon Map:** `M`
- **Toggle Fullscreen:** `F`

### Touch / Mobile Controls
- **D-Pad:** Tap the directional arrows (`▲`, `▼`, `◀`, `▶`) on the bottom-left corner.
- **Action Buttons:** Tap the glowing action buttons on the bottom-right corner (`[P]`, `[C] CUSTOM`, `[O]`, `[K]`, `[J] BFS`, `[E] ACT`).
- **ChatBot Companion:** Drag the top header to move; drag the bottom-right corner `⤡` to resize.
- **World Interaction:** Direct tap/click on portals, altars, and treasure chests.

---

## 🛠️ Tech Stack & Architecture

- **Engine:** Pure TypeScript + HTML5 2D Canvas (No heavy game frameworks)
- **Bundler:** Vite
- **Audio:** Web Audio API (Procedural sound synthesis)
- **Testing:** Vitest (100% unit tests covering Stack, Queue, LinkedList, BST, and Graph implementations)
- **Deployment:** GitHub Pages (Automated CI/CD via GitHub Actions)

```
ds/
├── src/
│   ├── core/           # Real DS implementations (Stack, Queue, LinkedList, BST, Graph)
│   ├── dungeon/        # Room definitions, DungeonMap logic, and torch/obstacle layouts
│   ├── engine/         # GameLoop, Camera, InputManager, ParticleSystem
│   ├── entities/       # Player, Altar, Chest, Portal
│   ├── missions/       # MissionGenerator, MissionTypes
│   ├── storage/        # SaveManager (LocalStorage persistence)
│   ├── systems/        # SoundFX (Web Audio Synthesizer), EventBus
│   ├── ui/             # DSVisualizer, HUD, ChatBotGuide, CustomValueDialog, MapModal, IntroAnimation, VictoryAnimation, TouchControls
│   └── main.ts         # Application entry point
├── tests/              # Vitest test suite for data structures
├── index.html          # Canvas root & responsive viewport configuration
└── package.json
```

---

## 💻 Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/Ravimodi-98/Data-Structure-Dungeon.git
cd Data-Structure-Dungeon
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run development server
```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### 4. Run tests
```bash
npm test
```

### 5. Build for production
```bash
npm run build
```

---

## 📜 License

Created with ❤️ for computer science students, developers, and retro game lovers. Open-source under the **MIT License**.