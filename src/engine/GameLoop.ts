import { DungeonMap } from '../dungeon/DungeonMap';
import { Player } from '../entities/Player';
import { Camera } from './Camera';
import { InputManager } from './InputManager';
import { ParticleSystem } from './ParticleSystem';
import { SoundFX } from '../systems/SoundFX';
import { SaveManager } from '../storage/SaveManager';
import { DSVisualizer } from '../ui/DSVisualizer';
import { HUD } from '../ui/HUD';
import { TouchControls } from '../ui/TouchControls';
import { MapModal } from '../ui/MapModal';
import { IntroAnimation } from '../ui/IntroAnimation';
import { VictoryAnimation } from '../ui/VictoryAnimation';

export class GameLoop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dungeonMap: DungeonMap;
  private player: Player;
  private camera: Camera;
  private inputMgr: InputManager;
  private particles: ParticleSystem;
  private intro: IntroAnimation;
  private victory: VictoryAnimation;

  private lastTime = 0;
  private animTimer = 0;
  private isMapOpen = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.dungeonMap = new DungeonMap();
    this.player = new Player(500, 350);
    this.camera = new Camera(canvas.width, canvas.height);
    this.inputMgr = InputManager.getInstance();
    this.particles = new ParticleSystem();
    this.intro = new IntroAnimation();
    this.victory = new VictoryAnimation();

    this.loadPlayerData();
    this.setupTouchAndPointerListeners();
  }

  private loadPlayerData(): void {
    const data = SaveManager.load();
    this.player.name = data.name;
    this.player.level = data.level;
    this.player.xp = data.xp;
    this.player.xpToNext = data.xpToNextLevel;
    this.player.hp = data.hp;
    this.player.maxHp = data.maxHp;
    this.player.coins = data.coins;
    this.player.gems = data.gems;
    this.dungeonMap.refreshPortalLocks();
  }

  private getCanvasCoordinates(e: PointerEvent | MouseEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const rw = rect.width;
    const rh = rect.height;

    if (rw === 0 || rh === 0) return { x: 0, y: 0 };

    const canvasAspect = cw / ch;
    const elemAspect = rw / rh;

    let displayedWidth = rw;
    let displayedHeight = rh;
    let offsetX = 0;
    let offsetY = 0;

    if (elemAspect > canvasAspect) {
      // Element is wider than canvas -> black bars on left/right
      displayedHeight = rh;
      displayedWidth = rh * canvasAspect;
      offsetX = (rw - displayedWidth) / 2;
    } else {
      // Element is taller than canvas -> black bars on top/bottom
      displayedWidth = rw;
      displayedHeight = rw / canvasAspect;
      offsetY = (rh - displayedHeight) / 2;
    }

    const x = (e.clientX - rect.left - offsetX) * (cw / displayedWidth);
    const y = (e.clientY - rect.top - offsetY) * (ch / displayedHeight);

    return { x, y };
  }

  private setupTouchAndPointerListeners(): void {
    const handlePointerDown = (e: PointerEvent) => {
      const coords = this.getCanvasCoordinates(e);
      const clickX = coords.x;
      const clickY = coords.y;

      if (this.victory.isActive()) {
        this.victory.handleClick(
          clickX,
          clickY,
          this.canvas.width,
          this.canvas.height,
          () => {
            this.dungeonMap.switchRoom('hub');
            this.player.x = 500;
            this.player.y = 350;
          },
          () => {
            SaveManager.resetProgress();
            this.dungeonMap.refreshPortalLocks();
            this.dungeonMap.switchRoom('hub');
            this.player.x = 500;
            this.player.y = 350;
            this.loadPlayerData();
            this.intro.open();
          }
        );
        return;
      }

      if (this.intro.isActive()) {
        this.intro.handleClick(clickX, clickY);
        return;
      }

      if (this.isMapOpen) {
        MapModal.handleClick(
          clickX,
          clickY,
          this.canvas.width,
          this.canvas.height,
          this.dungeonMap,
          () => {
            this.isMapOpen = false;
          },
          () => {
            this.isMapOpen = false;
            this.intro.open();
          },
          () => {
            this.isMapOpen = false;
            this.loadPlayerData();
          }
        );
        return;
      }

      TouchControls.handleTouchStart(
        clickX,
        clickY,
        e.pointerId,
        this.canvas.width,
        this.canvas.height,
        this.inputMgr,
        this.dungeonMap.activeRoom,
        () => {
          this.isMapOpen = !this.isMapOpen;
        },
        () => {
          SoundFX.toggleMute();
        }
      );
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (this.victory.isActive() || this.intro.isActive()) return;
      const coords = this.getCanvasCoordinates(e);
      TouchControls.handleTouchMove(coords.x, coords.y, e.pointerId, this.canvas.height, this.inputMgr);
    };

    const handlePointerUp = (e: PointerEvent) => {
      TouchControls.handleTouchEnd(e.pointerId, this.inputMgr);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (this.victory.isActive()) {
        this.victory.handleKeyDown(e.code, () => {
          this.dungeonMap.switchRoom('hub');
          this.player.x = 500;
          this.player.y = 350;
        });
        return;
      }

      if (this.intro.isActive()) {
        this.intro.handleKeyDown(e.code);
      }
    };

    this.canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('keydown', handleKeyDown);
  }

  public start(): void {
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop.bind(this));
  }

  private loop(currentTime: number): void {
    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;
    this.animTimer += dt;

    this.update(dt);
    this.render();

    requestAnimationFrame(this.loop.bind(this));
  }

  private update(dt: number): void {
    if (this.victory.isActive()) {
      this.victory.update(dt);
      return;
    }

    if (this.intro.isActive()) {
      this.intro.update(dt, () => {
        this.camera.shake(0.3, 8);
        this.particles.emit(this.player.x, this.player.y, 40, '#a855f7', 150);
        this.dungeonMap.activeRoom.setFeedback('⚔️ Welcome, Code Knight! Master the Data Structures to conquer the Dungeon!', true, 4.5);
      });
      return;
    }

    this.inputMgr.update(dt);
    const input = this.inputMgr.getState();

    if (input.toggleMap) {
      this.isMapOpen = !this.isMapOpen;
      input.toggleMap = false;
    }

    if (this.isMapOpen) return;

    const room = this.dungeonMap.activeRoom;
    room.update(dt);

    // Update Player
    const bounds = { minX: 40, minY: 60, maxX: room.width - 40, maxY: room.height - 40 };
    this.player.update(dt, input.moveX, input.moveY, bounds, room.obstacles);

    // Camera follow player
    this.camera.setBounds(0, 0, room.width, room.height);
    this.camera.follow(this.player.x, this.player.y);
    this.camera.update(dt);

    // Torch ambient particles
    for (const torch of room.torches) {
      this.particles.emitTorch(torch.x, torch.y);
    }

    // Portal ambient particles
    for (const portal of room.portals) {
      if (!portal.isLocked) {
        this.particles.emitPortalSwirl(portal.x, portal.y, portal.color);
      }
    }

    this.particles.update(dt);

    // Handle Interacting with Portals
    if (input.interact) {
      for (const portal of room.portals) {
        if (portal.isNear(this.player.x, this.player.y)) {
          if (!portal.isLocked) {
            SoundFX.playPortal();
            this.dungeonMap.switchRoom(portal.targetRoomId);
            this.player.x = 500;
            this.player.y = 350;
            this.particles.emit(this.player.x, this.player.y, 25, portal.color, 120);
            input.interact = false;
            return;
          } else {
            SoundFX.playError();
            if (portal.targetRoomId === 'hub') {
              room.setFeedback('🔒 Return Portal Locked! Complete all missions in this level to return to the Main Menu / Hub!', false, 4.0);
            } else {
              const prevChamberNames: Record<string, string> = {
                queue: 'Stack Monolith Chamber',
                linkedlist: 'Queue Energy Conduit',
                bst: 'Linked List Catacombs',
                graph: 'BST Runic Sanctuary',
                boss: 'Graph Portal Web'
              };
              const prevName = prevChamberNames[portal.targetRoomId] || 'the previous chamber';
              room.setFeedback(`🔒 Locked! Complete all missions in ${prevName} to unlock this level!`, false, 4.0);
            }
          }
        }
      }

      // Handle opening Chest
      if (room.chest && !room.chest.isOpen && room.chest.isNear(this.player.x, this.player.y)) {
        if (room.isCleared) {
          room.chest.isOpen = true;
          SoundFX.playSuccess();
          SoundFX.playCoin();
          this.particles.emit(room.chest.x, room.chest.y, 40, '#ffd700', 160);
          const reward = SaveManager.addReward(room.chest.xpReward, room.chest.coinReward, room.chest.gemReward);
          this.loadPlayerData();
          room.setFeedback(`🎉 Claimed +${room.chest.xpReward} XP, +${room.chest.coinReward} Coins, +${room.chest.gemReward} Gems!`, true);
          if (reward.leveledUp) {
            setTimeout(() => {
              room.setFeedback(`🌟 LEVEL UP! You reached Level ${this.player.level}!`, true, 4.0);
            }, 1500);
          }
        } else {
          SoundFX.playError();
          room.setFeedback('Complete all chamber missions to unlock this treasure chest!', false);
        }
        input.interact = false;
      }
    }

    // Handle Data Structure Operations
    this.handleDSOperations(input, room);
  }

  private handleDSOperations(input: any, room: any): void {
    const mission = room.getCurrentMission();

    // Check proximity to altars or direct hotkeys
    const nearAltar = room.altars.find((a: any) => a.isNear(this.player.x, this.player.y));

    // General triggers
    const triggerPush = input.actionPush || (input.interact && nearAltar && (nearAltar.operation === 'PUSH' || nearAltar.operation === 'ENQUEUE' || nearAltar.operation === 'LL_INSERT_HEAD' || nearAltar.operation === 'BST_INSERT' || nearAltar.operation === 'GRAPH_BFS'));
    const triggerPop = input.actionPop || (input.interact && nearAltar && (nearAltar.operation === 'POP' || nearAltar.operation === 'DEQUEUE' || nearAltar.operation === 'LL_INSERT_TAIL' || nearAltar.operation === 'BST_SEARCH' || nearAltar.operation === 'GRAPH_DFS'));
    const triggerPeek = input.actionPeek || (input.interact && nearAltar && (nearAltar.operation === 'PEEK' || nearAltar.operation === 'FRONT' || nearAltar.operation === 'LL_SEARCH' || nearAltar.operation === 'BST_INORDER' || (room.type === 'boss' && nearAltar.operation === 'BST_SEARCH') || nearAltar.operation === 'GRAPH_SHORTEST_PATH'));
    const triggerCustom1 = input.actionCustom1 || (input.interact && nearAltar && (nearAltar.operation === 'LL_DELETE_HEAD' || (room.type === 'boss' && nearAltar.operation === 'GRAPH_BFS')));

    // If standing near an altar and pressing [E], also directly check that altar's operation
    const isInteractingWithAltar = (op: string) => {
      return (nearAltar && nearAltar.operation === op && (input.interact || input.actionPush || input.actionPop || input.actionPeek || input.actionCustom1));
    };

    // ==========================================
    // STACK CHAMBER OPERATIONS
    // ==========================================
    if (room.type === 'stack' || (room.type === 'boss' && (mission?.operation === 'PUSH' || isInteractingWithAltar('PUSH')))) {
      if (triggerPush || isInteractingWithAltar('PUSH')) {
        input.actionPush = false;
        input.interact = false;
        const valToPush = mission?.operation === 'PUSH' ? mission.expectedValue || 40 : Math.floor(Math.random() * 80 + 10);
        this.dungeonMap.stackInstance.push(valToPush);
        SoundFX.playPush();
        this.particles.emit(500, 300, 20, '#a855f7', 100);
        this.validateOperation('PUSH', valToPush, room);
      } else if (triggerPop || isInteractingWithAltar('POP')) {
        input.actionPop = false;
        input.interact = false;
        if (!this.dungeonMap.stackInstance.isEmpty()) {
          const popped = this.dungeonMap.stackInstance.pop();
          SoundFX.playPop();
          this.particles.emit(500, 300, 20, '#f43f5e', 100);
          this.validateOperation('POP', popped, room);
        } else {
          SoundFX.playError();
          room.setFeedback('⚠️ Stack Underflow! Cannot POP from an empty Stack.', false);
        }
      } else if (triggerPeek || isInteractingWithAltar('PEEK')) {
        input.actionPeek = false;
        input.interact = false;
        const peeked = this.dungeonMap.stackInstance.peek();
        if (peeked !== null) {
          SoundFX.playPeek();
          room.setFeedback(`TOP Element is [${peeked}]`, true);
          this.validateOperation('PEEK', peeked, room);
        } else {
          SoundFX.playError();
          room.setFeedback('⚠️ Stack is empty! No TOP element to PEEK.', false);
        }
      }
    }

    // ==========================================
    // QUEUE CONDUIT OPERATIONS
    // ==========================================
    if (room.type === 'queue' || (room.type === 'boss' && (mission?.operation === 'DEQUEUE' || isInteractingWithAltar('DEQUEUE')))) {
      if (triggerPush || isInteractingWithAltar('ENQUEUE')) {
        input.actionPush = false;
        input.interact = false;
        const valToEnqueue = mission?.operation === 'ENQUEUE' ? mission.expectedValue || 50 : Math.floor(Math.random() * 80 + 10);
        this.dungeonMap.queueInstance.enqueue(valToEnqueue);
        SoundFX.playEnqueue();
        this.particles.emit(500, 280, 20, '#06b6d4', 100);
        this.validateOperation('ENQUEUE', valToEnqueue, room);
      } else if (triggerPop || isInteractingWithAltar('DEQUEUE')) {
        input.actionPop = false;
        input.interact = false;
        if (!this.dungeonMap.queueInstance.isEmpty()) {
          const dequeued = this.dungeonMap.queueInstance.dequeue();
          SoundFX.playDequeue();
          this.particles.emit(500, 280, 20, '#f43f5e', 100);
          this.validateOperation('DEQUEUE', dequeued, room);
        } else {
          SoundFX.playError();
          room.setFeedback('⚠️ Queue Underflow! Cannot DEQUEUE from an empty Queue.', false);
        }
      } else if (triggerPeek || isInteractingWithAltar('FRONT')) {
        input.actionPeek = false;
        input.interact = false;
        const front = this.dungeonMap.queueInstance.front();
        if (front !== null) {
          SoundFX.playPeek();
          room.setFeedback(`FRONT Element is [${front}]`, true);
          this.validateOperation('FRONT', front, room);
        } else {
          SoundFX.playError();
          room.setFeedback('⚠️ Queue is empty! No FRONT element to inspect.', false);
        }
      }
    }

    // ==========================================
    // LINKED LIST CATACOMBS OPERATIONS
    // ==========================================
    if (room.type === 'linkedlist') {
      if (triggerPush || isInteractingWithAltar('LL_INSERT_HEAD')) {
        input.actionPush = false;
        input.interact = false;
        const val = mission?.operation === 'LL_INSERT_HEAD' ? mission.expectedValue || 10 : 25;
        this.dungeonMap.linkedListInstance.insertHead(val);
        SoundFX.playPush();
        this.particles.emit(500, 280, 20, '#10b981', 100);
        this.validateOperation('LL_INSERT_HEAD', val, room);
      } else if (triggerPop || isInteractingWithAltar('LL_INSERT_TAIL')) {
        input.actionPop = false;
        input.interact = false;
        const val = mission?.operation === 'LL_INSERT_TAIL' ? mission.expectedValue || 90 : 80;
        this.dungeonMap.linkedListInstance.insertTail(val);
        SoundFX.playPush();
        this.particles.emit(500, 280, 20, '#34d399', 100);
        this.validateOperation('LL_INSERT_TAIL', val, room);
      } else if (triggerPeek || isInteractingWithAltar('LL_SEARCH')) {
        input.actionPeek = false;
        input.interact = false;
        const searchTarget = mission?.expectedValue || 15;
        const idx = this.dungeonMap.linkedListInstance.search(searchTarget);
        if (idx !== -1) {
          SoundFX.playSuccess();
          room.setFeedback(`✓ Node [${searchTarget}] found at index ${idx}!`, true);
          this.validateOperation('LL_SEARCH', searchTarget, room);
        } else {
          SoundFX.playError();
          room.setFeedback(`Node [${searchTarget}] not found in Linked List.`, false);
        }
      } else if (triggerCustom1 || isInteractingWithAltar('LL_DELETE_HEAD')) {
        input.actionCustom1 = false;
        input.interact = false;
        const del = this.dungeonMap.linkedListInstance.deleteHead();
        if (del !== null) {
          SoundFX.playPop();
          room.setFeedback(`Deleted HEAD node [${del}]. Next node is now HEAD.`, true);
          this.validateOperation('LL_DELETE_HEAD', del, room);
        } else {
          SoundFX.playError();
          room.setFeedback('Linked List is empty. Cannot delete HEAD.', false);
        }
      }
    }

    // ==========================================
    // BST SANCTUARY OPERATIONS
    // ==========================================
    if (room.type === 'bst' || (room.type === 'boss' && (mission?.operation === 'BST_SEARCH' || isInteractingWithAltar('BST_SEARCH')))) {
      if (triggerPush || isInteractingWithAltar('BST_INSERT')) {
        input.actionPush = false;
        input.interact = false;
        const key = mission?.expectedValue || Math.floor(Math.random() * 80 + 10);
        this.dungeonMap.bstInstance.insert(key, `Rune ${key}`);
        SoundFX.playPush();
        this.particles.emit(500, 250, 20, '#eab308', 100);
        this.validateOperation('BST_INSERT', key, room);
      } else if (triggerPop || (room.type === 'boss' && triggerPeek) || isInteractingWithAltar('BST_SEARCH')) {
        input.actionPop = false;
        input.actionPeek = false;
        input.actionCustom1 = false;
        input.interact = false;
        const searchKey = mission?.expectedValue || 77;
        const res = this.dungeonMap.bstInstance.search(searchKey);
        if (res.found) {
          SoundFX.playSuccess();
          room.setFeedback(`✓ Found key ${searchKey}! Path: ${res.path.join(' -> ')}`, true);
          this.validateOperation('BST_SEARCH', searchKey, room);
        } else {
          // If not in BST, insert it or search existing
          this.dungeonMap.bstInstance.insert(searchKey, `Master Key ${searchKey}`);
          const retryRes = this.dungeonMap.bstInstance.search(searchKey);
          SoundFX.playSuccess();
          room.setFeedback(`✓ Aligned key ${searchKey}! Path: ${retryRes.path.join(' -> ')}`, true);
          this.validateOperation('BST_SEARCH', searchKey, room);
        }
      } else if (triggerPeek || isInteractingWithAltar('BST_INORDER')) {
        input.actionPeek = false;
        input.interact = false;
        const inorder = this.dungeonMap.bstInstance.inorderTraversal();
        SoundFX.playSuccess();
        const keys = inorder.map(n => n.key).join(', ');
        room.setFeedback(`In-Order (Sorted): [ ${keys} ]`, true);
        this.validateOperation('BST_INORDER', null, room);
      }
    }

    // ==========================================
    // GRAPH CATACOMBS OPERATIONS
    // ==========================================
    if (room.type === 'graph' || (room.type === 'boss' && (mission?.operation === 'GRAPH_BFS' || isInteractingWithAltar('GRAPH_BFS')))) {
      if (triggerPush || triggerCustom1 || isInteractingWithAltar('GRAPH_BFS')) {
        input.actionPush = false;
        input.actionCustom1 = false;
        input.interact = false;
        const start = mission?.fromNode || 'A';
        const bfsOrder = this.dungeonMap.graphInstance.bfs(start);
        const orderToDisplay = bfsOrder.length > 0 ? bfsOrder : this.dungeonMap.graphInstance.bfs('A');
        SoundFX.playSuccess();
        room.setFeedback(`BFS from [${start}] wave: ${orderToDisplay.join(' → ')}`, true);
        this.validateOperation('GRAPH_BFS', start, room);
      } else if (triggerPop || isInteractingWithAltar('GRAPH_DFS')) {
        input.actionPop = false;
        input.interact = false;
        const start = mission?.fromNode || 'A';
        const dfsOrder = this.dungeonMap.graphInstance.dfs(start);
        SoundFX.playSuccess();
        room.setFeedback(`DFS from [${start}] dive: ${dfsOrder.join(' → ')}`, true);
        this.validateOperation('GRAPH_DFS', start, room);
      } else if (triggerPeek || isInteractingWithAltar('GRAPH_SHORTEST_PATH')) {
        input.actionPeek = false;
        input.interact = false;
        const from = mission?.fromNode || 'A';
        const to = mission?.toNode || 'D';
        const res = this.dungeonMap.graphInstance.shortestPath(from, to);
        if (res) {
          SoundFX.playSuccess();
          room.setFeedback(`Shortest Path [${from}] to [${to}]: ${res.path.join(' → ')} (Dist: ${res.distance})`, true);
          this.validateOperation('GRAPH_SHORTEST_PATH', null, room);
        }
      }
    }
  }

  private validateOperation(op: string, val: any, room: any): void {
    const current = room.getCurrentMission();
    if (!current) return;

    if (current.operation === op) {
      if (current.expectedValue !== undefined && val !== undefined && current.expectedValue !== val) {
        return; // value mismatch
      }

      current.completed = true;
      SoundFX.playSuccess();
      SoundFX.playCoin();
      this.particles.emit(this.player.x, this.player.y, 30, '#10b981', 140);
      SaveManager.addReward(current.xpReward, current.coinReward, current.gemReward);
      this.loadPlayerData();

      room.setFeedback(`✓ MISSION COMPLETE: ${current.title} (+${current.xpReward} XP, +${current.coinReward}🪙)`, true);

      room.currentMissionIndex++;

      // Check if all room missions cleared
      if (room.currentMissionIndex >= room.missions.length) {
        room.isCleared = true;
        room.stars = 3;
        SaveManager.setRoomStars(room.id, 3);

        // Strict sequential level unlock progression
        const nextRoomMap: Record<string, string[]> = {
          stack: ['queue'],
          queue: ['linkedlist'],
          linkedlist: ['bst'],
          bst: ['graph'],
          graph: ['boss']
        };

        const unlocks = nextRoomMap[room.id] || [];
        unlocks.forEach(r => SaveManager.unlockRoom(r));
        this.dungeonMap.refreshPortalLocks();

        // Trigger Return to Hub Portal unlock animation & particle fanfare
        const returnPortal = room.portals.find((p: any) => p.targetRoomId === 'hub');
        if (returnPortal) {
          returnPortal.triggerUnlockAnimation();
          this.particles.emit(returnPortal.x, returnPortal.y, 50, '#ffd700', 160, 5, 1.2);
          this.particles.emit(returnPortal.x, returnPortal.y, 40, '#00f2fe', 130, 4, 1.0);
          this.particles.emit(returnPortal.x, returnPortal.y, 30, '#10b981', 110, 4, 0.8);
          this.camera.shake(0.45, 9);
          SoundFX.playPortalUnlock();
        }

        const roomDisplayNames: Record<string, string> = {
          queue: '⚡ Level 2: QUEUE ENERGY CONDUIT',
          linkedlist: '🔗 Level 3: LINKED LIST CATACOMBS',
          bst: '🌳 Level 4: BST RUNIC SANCTUARY',
          graph: '🌐 Level 5: GRAPH PORTAL WEB',
          boss: '👑 FINAL LEVEL: THE DATA CORE'
        };

        const nextName = unlocks[0] ? roomDisplayNames[unlocks[0]] || unlocks[0] : '';

        setTimeout(() => {
          SoundFX.playSuccess();
          this.camera.shake(0.35, 7);
          if (nextName) {
            room.setFeedback(`👑 CHAMBER CLEARED! Unlocked ${nextName} & Return to Hub Portal!`, true, 6.0);
          } else {
            room.setFeedback(`👑 VICTORY! All Data Structure Trials Conquered!`, true, 6.0);
            setTimeout(() => {
              this.victory.open();
            }, 1200);
          }
        }, 1200);
      }
    }
  }

  private render(): void {
    if (this.victory.isActive()) {
      this.victory.render(this.ctx, this.player, this.canvas.width, this.canvas.height);
      return;
    }

    if (this.intro.isActive()) {
      this.intro.render(this.ctx, this.canvas.width, this.canvas.height);
      return;
    }

    const room = this.dungeonMap.activeRoom;
    const offset = this.camera.getRenderOffset();

    // Clear Screen
    this.ctx.fillStyle = '#0a0e17';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Render Room Background & Tilemap
    room.renderBackground(this.ctx, offset.x, offset.y);

    // 2. Render Portals
    for (const portal of room.portals) {
      portal.render(this.ctx, offset.x, offset.y, portal.isNear(this.player.x, this.player.y));
    }

    // 3. Render Altars
    for (const altar of room.altars) {
      altar.render(this.ctx, offset.x, offset.y, altar.isNear(this.player.x, this.player.y));
    }

    // 4. Render Chest
    if (room.chest) {
      room.chest.render(this.ctx, offset.x, offset.y, room.chest.isNear(this.player.x, this.player.y));
    }

    // 5. Render Live Data Structure Visualizer in the Room
    if (room.type === 'stack') {
      DSVisualizer.renderStack(this.ctx, this.dungeonMap.stackInstance, 500 - offset.x, 340 - offset.y, this.animTimer);
    } else if (room.type === 'queue') {
      DSVisualizer.renderQueue(this.ctx, this.dungeonMap.queueInstance, 500 - offset.x, 300 - offset.y, this.animTimer);
    } else if (room.type === 'linkedlist') {
      DSVisualizer.renderLinkedList(this.ctx, this.dungeonMap.linkedListInstance, 500 - offset.x, 300 - offset.y, this.animTimer);
    } else if (room.type === 'bst') {
      DSVisualizer.renderBST(this.ctx, this.dungeonMap.bstInstance, 500 - offset.x, 260 - offset.y, this.animTimer);
    } else if (room.type === 'graph') {
      DSVisualizer.renderGraph(this.ctx, this.dungeonMap.graphInstance, 500 - offset.x, 280 - offset.y, this.animTimer);
    } else if (room.type === 'boss') {
      DSVisualizer.renderStack(this.ctx, this.dungeonMap.stackInstance, 300 - offset.x, 320 - offset.y, this.animTimer);
      DSVisualizer.renderQueue(this.ctx, this.dungeonMap.queueInstance, 700 - offset.x, 300 - offset.y, this.animTimer);
    }

    // 6. Render Player Hero Character
    this.player.render(this.ctx, offset.x, offset.y);

    // 7. Render Particles & Magical Lighting
    this.particles.render(this.ctx, offset.x, offset.y);
    room.renderLighting(this.ctx, offset.x, offset.y, this.animTimer);

    // 8. Render Top HUD Bar & Mission Panel
    HUD.render(this.ctx, this.player, room, this.canvas.width, this.canvas.height);

    // 9. Render On-Screen Touch Controls (Directional Arrow & Action Buttons)
    TouchControls.render(this.ctx, this.inputMgr, room, this.canvas.width, this.canvas.height);

    // 10. Render Map Modal (if open)
    if (this.isMapOpen) {
      MapModal.render(this.ctx, this.dungeonMap, this.canvas.width, this.canvas.height);
    }
  }
}
