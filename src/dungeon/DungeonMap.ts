import { Room } from './Room';
import { Altar } from '../entities/Altar';
import { Portal } from '../entities/Portal';
import { Chest } from '../entities/Chest';
import { Stack } from '../core/Stack';
import { Queue } from '../core/Queue';
import { LinkedList } from '../core/LinkedList';
import { BST } from '../core/BST';
import { Graph } from '../core/Graph';
import { MissionGenerator } from '../missions/MissionGenerator';
import { SaveManager } from '../storage/SaveManager';

export class DungeonMap {
  private rooms: Map<string, Room> = new Map();
  public activeRoom: Room;

  // Real Data Structure instances for each chamber
  public stackInstance = new Stack<number>();
  public queueInstance = new Queue<number>();
  public linkedListInstance = new LinkedList<number>();
  public bstInstance = new BST<string>();
  public graphInstance = new Graph<string>();

  constructor() {
    SaveManager.load();
    this.initDataStructures();
    this.createRooms();
    this.activeRoom = this.rooms.get('hub')!;
    this.refreshPortalLocks();
  }

  private initDataStructures(): void {
    // Initial seeded state for intuitive exploration
    this.stackInstance.push(10);
    this.stackInstance.push(20);
    this.stackInstance.push(30);

    this.queueInstance.enqueue(12);
    this.queueInstance.enqueue(24);
    this.queueInstance.enqueue(36);

    this.linkedListInstance.insertTail(15);
    this.linkedListInstance.insertTail(28);
    this.linkedListInstance.insertTail(42);

    // BST starts completely empty — nodes will only be inserted by the player per mission
    this.bstInstance.clear();

    this.graphInstance.addVertex('A', 'Nexus A');
    this.graphInstance.addVertex('B', 'Portal B');
    this.graphInstance.addVertex('C', 'Portal C');
    this.graphInstance.addVertex('D', 'Gate D');
    this.graphInstance.addVertex('NEXUS', 'Core Matrix');
    this.graphInstance.addEdge('NEXUS', 'A', 1);
    this.graphInstance.addEdge('A', 'B', 1);
    this.graphInstance.addEdge('B', 'D', 1);
    this.graphInstance.addEdge('A', 'C', 3);
    this.graphInstance.addEdge('C', 'D', 1);
  }

  private createRooms(): void {
    const saveData = SaveManager.getData();
    const isUnlocked = (id: string) => saveData.unlockedRooms.includes(id);

    // ==========================================
    // 1. HUB ROOM (Central Sanctuary)
    // ==========================================
    const hub = new Room('hub', 'THE NEXUS SANCTUARY', 'hub', '#a855f7');
    hub.description = 'Central crossroads connecting all Data Structure trials.';
    hub.torches = [
      { x: 100, y: 100 },
      { x: 900, y: 100 },
      { x: 100, y: 550 },
      { x: 900, y: 550 },
      { x: 500, y: 120 }
    ];
    hub.obstacles = [
      { x: 300, y: 220, w: 40, h: 40 },
      { x: 660, y: 220, w: 40, h: 40 },
      { x: 300, y: 400, w: 40, h: 40 },
      { x: 660, y: 400, w: 40, h: 40 }
    ];

    // Portals arranged around the Hub
    hub.portals = [
      new Portal(180, 200, 'stack', 'LEVEL 1: STACK', '#a855f7', false, 1),
      new Portal(180, 450, 'queue', 'LEVEL 2: QUEUE', '#06b6d4', !isUnlocked('queue'), 2),
      new Portal(500, 150, 'linkedlist', 'LEVEL 3: LINKED LIST', '#10b981', !isUnlocked('linkedlist'), 3),
      new Portal(820, 200, 'bst', 'LEVEL 4: BST TREE', '#eab308', !isUnlocked('bst'), 4),
      new Portal(820, 450, 'graph', 'LEVEL 5: GRAPH WEB', '#ec4899', !isUnlocked('graph'), 5),
      new Portal(500, 520, 'boss', 'LEVEL 6: BOSS CORE', '#ef4444', !isUnlocked('boss'), 6)
    ];
    this.rooms.set('hub', hub);

    // ==========================================
    // 2. LEVEL 1: STACK CHAMBER (LIFO)
    // ==========================================
    const stackRoom = new Room('stack', 'LEVEL 1: STACK MONOLITH', 'stack', '#a855f7');
    stackRoom.description = 'LIFO: Last In, First Out. Elements pushed last are popped first.';
    stackRoom.torches = [{ x: 120, y: 120 }, { x: 880, y: 120 }, { x: 500, y: 100 }];
    stackRoom.portals = [new Portal(140, 240, 'hub', 'RETURN TO HUB', '#a855f7')];
    stackRoom.altars = [
      new Altar(300, 480, 'PUSH', 'PUSH ALTAR', 'P', '#a855f7'),
      new Altar(500, 480, 'POP', 'POP ALTAR', 'O', '#f43f5e'),
      new Altar(700, 480, 'PEEK', 'PEEK ALTAR', 'K', '#38bdf8')
    ];
    stackRoom.missions = MissionGenerator.generateRoomMissions('stack');
    stackRoom.chest = new Chest(850, 480, 50, 50, 5);
    this.rooms.set('stack', stackRoom);

    // ==========================================
    // 3. LEVEL 2: QUEUE CONDUIT (FIFO)
    // ==========================================
    const queueRoom = new Room('queue', 'LEVEL 2: QUEUE ENERGY CONDUIT', 'queue', '#06b6d4');
    queueRoom.description = 'FIFO: First In, First Out. Elements are serviced in the exact order of arrival.';
    queueRoom.torches = [{ x: 120, y: 120 }, { x: 880, y: 120 }, { x: 500, y: 100 }];
    queueRoom.portals = [new Portal(140, 240, 'hub', 'RETURN TO HUB', '#06b6d4')];
    queueRoom.altars = [
      new Altar(300, 480, 'ENQUEUE', 'ENQUEUE (REAR)', 'P', '#06b6d4'),
      new Altar(500, 480, 'DEQUEUE', 'DEQUEUE (FRONT)', 'O', '#f43f5e'),
      new Altar(700, 480, 'FRONT', 'INSPECT FRONT', 'K', '#38bdf8')
    ];
    queueRoom.missions = MissionGenerator.generateRoomMissions('queue');
    queueRoom.chest = new Chest(850, 480, 60, 60, 6);
    this.rooms.set('queue', queueRoom);

    // ==========================================
    // 4. LEVEL 3: LINKED LIST CATACOMBS
    // ==========================================
    const llRoom = new Room('linkedlist', 'LEVEL 3: LINKED LIST CATACOMBS', 'linkedlist', '#10b981');
    llRoom.description = 'Connected Node Pointers: Dynamically chain, splice, search, and traverse nodes.';
    llRoom.torches = [{ x: 120, y: 120 }, { x: 880, y: 120 }, { x: 500, y: 100 }];
    llRoom.portals = [new Portal(140, 240, 'hub', 'RETURN TO HUB', '#10b981')];
    llRoom.altars = [
      new Altar(260, 480, 'LL_INSERT_HEAD', 'INSERT HEAD', 'P', '#10b981'),
      new Altar(420, 480, 'LL_INSERT_TAIL', 'INSERT TAIL', 'O', '#34d399'),
      new Altar(580, 480, 'LL_SEARCH', 'SEARCH NODE', 'K', '#38bdf8'),
      new Altar(740, 480, 'LL_DELETE_HEAD', 'DELETE HEAD', 'J', '#f43f5e')
    ];
    llRoom.missions = MissionGenerator.generateRoomMissions('linkedlist');
    llRoom.chest = new Chest(880, 480, 75, 75, 8);
    this.rooms.set('linkedlist', llRoom);

    // ==========================================
    // 5. LEVEL 4: BST SANCTUARY (Binary Search Tree)
    // ==========================================
    const bstRoom = new Room('bst', 'LEVEL 4: BST RUNIC SANCTUARY', 'bst', '#eab308');
    bstRoom.description = 'LEFT < ROOT < RIGHT. Master hierarchical branching and tree traversals.';
    bstRoom.torches = [{ x: 120, y: 120 }, { x: 880, y: 120 }, { x: 500, y: 100 }];
    bstRoom.portals = [new Portal(140, 240, 'hub', 'RETURN TO HUB', '#eab308')];
    bstRoom.altars = [
      new Altar(300, 480, 'BST_INSERT', 'INSERT KEY', 'P', '#eab308'),
      new Altar(500, 480, 'BST_SEARCH', 'SEARCH KEY', 'O', '#38bdf8'),
      new Altar(700, 480, 'BST_INORDER', 'IN-ORDER TRAVERSE', 'K', '#a855f7')
    ];
    bstRoom.missions = MissionGenerator.generateRoomMissions('bst');
    bstRoom.chest = new Chest(850, 480, 90, 90, 10);
    this.rooms.set('bst', bstRoom);

    // ==========================================
    // 6. LEVEL 5: GRAPH CATACOMBS (Web & Algorithms)
    // ==========================================
    const graphRoom = new Room('graph', 'LEVEL 5: GRAPH PORTAL WEB', 'graph', '#ec4899');
    graphRoom.description = 'Vertices & Edges: Traverse networks using Breadth-First & Depth-First Search.';
    graphRoom.torches = [{ x: 120, y: 120 }, { x: 880, y: 120 }, { x: 500, y: 100 }];
    graphRoom.portals = [new Portal(140, 240, 'hub', 'RETURN TO HUB', '#ec4899')];
    graphRoom.altars = [
      new Altar(300, 480, 'GRAPH_BFS', 'BFS WAVE (QUEUE)', 'P', '#06b6d4'),
      new Altar(500, 480, 'GRAPH_DFS', 'DFS DIVE (STACK)', 'O', '#a855f7'),
      new Altar(700, 480, 'GRAPH_SHORTEST_PATH', 'SHORTEST PATH', 'K', '#ec4899')
    ];
    graphRoom.missions = MissionGenerator.generateRoomMissions('graph');
    graphRoom.chest = new Chest(850, 480, 100, 100, 12);
    this.rooms.set('graph', graphRoom);

    // ==========================================
    // 7. LEVEL 6: BOSS ROOM (THE DATA CORE)
    // ==========================================
    const bossRoom = new Room('boss', 'LEVEL 6: THE DATA CORE (FINAL TRIAL)', 'boss', '#ef4444');
    bossRoom.description = 'The ultimate trial uniting all Data Structures to restore the Core Matrix!';
    bossRoom.torches = [
      { x: 120, y: 120 },
      { x: 880, y: 120 },
      { x: 150, y: 500 },
      { x: 850, y: 500 },
      { x: 500, y: 100 }
    ];
    bossRoom.portals = [new Portal(140, 240, 'hub', 'RETURN TO HUB', '#ef4444')];
    bossRoom.altars = [
      new Altar(260, 480, 'PUSH', 'CORE PUSH', 'P', '#a855f7'),
      new Altar(420, 480, 'DEQUEUE', 'CORE DEQUEUE', 'O', '#06b6d4'),
      new Altar(580, 480, 'BST_SEARCH', 'CORE BST SEARCH', 'K', '#eab308'),
      new Altar(740, 480, 'GRAPH_BFS', 'CORE ESCAPE BFS', 'J', '#ec4899')
    ];
    bossRoom.missions = MissionGenerator.generateRoomMissions('boss');
    bossRoom.chest = new Chest(880, 480, 250, 300, 25);
    this.rooms.set('boss', bossRoom);
  }

  public getRoom(id: string): Room | undefined {
    return this.rooms.get(id);
  }

  public getAllRooms(): Room[] {
    return Array.from(this.rooms.values());
  }

  public switchRoom(id: string): Room | null {
    const target = this.rooms.get(id);
    if (target) {
      this.activeRoom = target;

      // When entering any chamber level, ensure the Return to Hub portal is locked until cleared
      if (id !== 'hub') {
        target.isCleared = false;
        target.currentMissionIndex = 0;
        target.missions.forEach(m => (m.completed = false));

        if (id === 'bst') {
          this.bstInstance.clear();
        }

        target.portals.forEach(p => {
          if (p.targetRoomId === 'hub') {
            p.isLocked = true;
            p.label = '🔒 RETURN TO HUB [LOCKED]';
            p.isPlayingUnlockAnim = false;
            p.unlockAnimTimer = 0;
          }
        });
      }

      return target;
    }
    return null;
  }

  public refreshPortalLocks(): void {
    const saveData = SaveManager.getData();
    const isUnlocked = (id: string) => saveData.unlockedRooms.includes(id);

    // 1. Hub portals (entering levels)
    const hub = this.rooms.get('hub');
    if (hub) {
      hub.portals.forEach(p => {
        const unlocked = isUnlocked(p.targetRoomId);
        p.isLocked = !unlocked;

        if (p.targetRoomId === 'stack') {
          p.label = '🟢 LV.1: STACK [OPEN]';
        } else if (p.targetRoomId === 'queue') {
          p.label = unlocked ? '🟢 LV.2: QUEUE [OPEN]' : '🔒 LV.2: QUEUE [LOCKED]';
        } else if (p.targetRoomId === 'linkedlist') {
          p.label = unlocked ? '🟢 LV.3: LINKED LIST [OPEN]' : '🔒 LV.3: LIST [LOCKED]';
        } else if (p.targetRoomId === 'bst') {
          p.label = unlocked ? '🟢 LV.4: BST TREE [OPEN]' : '🔒 LV.4: BST [LOCKED]';
        } else if (p.targetRoomId === 'graph') {
          p.label = unlocked ? '🟢 LV.5: GRAPH NET [OPEN]' : '🔒 LV.5: GRAPH [LOCKED]';
        } else if (p.targetRoomId === 'boss') {
          p.label = unlocked ? '🟢 LV.6: BOSS CORE [OPEN]' : '🔒 LV.6: BOSS [LOCKED]';
        }
      });
    }

    // 2. Chamber Return-to-Hub portals (Locked until level is completed)
    const chamberIds = ['stack', 'queue', 'linkedlist', 'bst', 'graph', 'boss'];
    for (const id of chamberIds) {
      const room = this.rooms.get(id);
      if (room) {
        const isLevelCompleted = room.isCleared || (saveData.roomStars[id] || 0) > 0;
        room.portals.forEach(p => {
          if (p.targetRoomId === 'hub') {
            p.isLocked = !isLevelCompleted;
            p.label = isLevelCompleted
              ? '🟢 RETURN TO HUB [UNLOCKED]'
              : '🔒 RETURN TO HUB [LOCKED - FINISH LEVEL]';
          }
        });
      }
    }
  }
}
