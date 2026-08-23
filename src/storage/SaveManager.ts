export interface PlayerSaveData {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  hp: number;
  maxHp: number;
  coins: number;
  gems: number;
  unlockedRooms: string[];
  completedRooms: string[];
  roomStars: Record<string, number>; // e.g. { stack: 3, queue: 2 }
  achievements: string[];
  stats: {
    totalMissionsCompleted: number;
    stackOps: number;
    queueOps: number;
    linkedListOps: number;
    bstOps: number;
    graphOps: number;
  };
}

const DEFAULT_SAVE: PlayerSaveData = {
  name: 'Code Knight',
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  hp: 100,
  maxHp: 100,
  coins: 50,
  gems: 5,
  unlockedRooms: ['hub', 'stack'],
  completedRooms: [],
  roomStars: {},
  achievements: ['first_steps'],
  stats: {
    totalMissionsCompleted: 0,
    stackOps: 0,
    queueOps: 0,
    linkedListOps: 0,
    bstOps: 0,
    graphOps: 0
  }
};

export class SaveManager {
  private static readonly STORAGE_KEY = 'DS_DUNGEON_SAVE_V5';
  private static currentData: PlayerSaveData = { ...DEFAULT_SAVE };

  public static load(): PlayerSaveData {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        // Clear any old obsolete test keys
        window.localStorage.removeItem('DS_DUNGEON_SAVE_V1');
        window.localStorage.removeItem('DS_DUNGEON_SAVE_V2');
        window.localStorage.removeItem('DS_DUNGEON_SAVE_V3');
        window.localStorage.removeItem('DS_DUNGEON_SAVE_V4');

        const raw = window.localStorage.getItem(this.STORAGE_KEY);
        if (raw) {
          this.currentData = { ...DEFAULT_SAVE, ...JSON.parse(raw) };
          this.sanitizeUnlockedRooms();
          return this.currentData;
        }
      }
    } catch (e) {
      console.warn('Failed to load save data from localStorage:', e);
    }
    this.currentData = { ...DEFAULT_SAVE };
    this.sanitizeUnlockedRooms();
    return this.currentData;
  }

  private static sanitizeUnlockedRooms(): void {
    const completed = this.currentData.completedRooms || [];
    const validUnlocked = ['hub', 'stack'];

    // Level 1: stack -> when completed, unlocks Level 2: queue
    if (completed.includes('stack')) {
      validUnlocked.push('queue');
    }
    // Level 2: queue -> when completed, unlocks Level 3: linkedlist
    if (completed.includes('stack') && completed.includes('queue')) {
      validUnlocked.push('linkedlist');
    }
    // Level 3: linkedlist -> when completed, unlocks Level 4: bst
    if (completed.includes('stack') && completed.includes('queue') && completed.includes('linkedlist')) {
      validUnlocked.push('bst');
    }
    // Level 4: bst -> when completed, unlocks Level 5: graph
    if (completed.includes('stack') && completed.includes('queue') && completed.includes('linkedlist') && completed.includes('bst')) {
      validUnlocked.push('graph');
    }
    // Level 5: graph -> when completed, unlocks Level 6: boss
    if (completed.includes('stack') && completed.includes('queue') && completed.includes('linkedlist') && completed.includes('bst') && completed.includes('graph')) {
      validUnlocked.push('boss');
    }

    this.currentData.unlockedRooms = Array.from(new Set(validUnlocked));
  }

  public static save(data: Partial<PlayerSaveData>): void {
    try {
      this.currentData = { ...this.currentData, ...data };
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.currentData));
      }
    } catch (e) {
      console.warn('Failed to save data to localStorage:', e);
    }
  }

  public static getData(): PlayerSaveData {
    return this.currentData;
  }

  public static addReward(xp: number, coins: number, gems: number): { leveledUp: boolean } {
    let leveledUp = false;
    this.currentData.xp += xp;
    this.currentData.coins += coins;
    this.currentData.gems += gems;

    while (this.currentData.xp >= this.currentData.xpToNextLevel) {
      this.currentData.xp -= this.currentData.xpToNextLevel;
      this.currentData.level += 1;
      this.currentData.maxHp += 20;
      this.currentData.hp = this.currentData.maxHp;
      this.currentData.xpToNextLevel = Math.floor(this.currentData.xpToNextLevel * 1.5);
      leveledUp = true;
    }

    this.save({});
    return { leveledUp };
  }

  public static unlockRoom(roomId: string): void {
    if (!this.currentData.unlockedRooms.includes(roomId)) {
      this.currentData.unlockedRooms.push(roomId);
      this.save({});
    }
  }

  public static setRoomStars(roomId: string, stars: number): void {
    const current = this.currentData.roomStars[roomId] || 0;
    if (stars > current) {
      this.currentData.roomStars[roomId] = stars;
    }
    if (!this.currentData.completedRooms.includes(roomId)) {
      this.currentData.completedRooms.push(roomId);
    }
    this.save({});
  }

  public static resetProgress(): void {
    this.currentData = {
      ...DEFAULT_SAVE,
      unlockedRooms: ['hub', 'stack'],
      completedRooms: [],
      roomStars: {}
    };
    this.save({});
  }
}
