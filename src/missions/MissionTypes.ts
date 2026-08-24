export type DSRoomType = 'stack' | 'queue' | 'linkedlist' | 'bst' | 'graph' | 'boss';

export type DSOperationType =
  // Stack
  | 'PUSH'
  | 'POP'
  | 'PEEK'
  // Queue
  | 'ENQUEUE'
  | 'DEQUEUE'
  | 'FRONT'
  // Linked List
  | 'LL_INSERT_HEAD'
  | 'LL_INSERT_TAIL'
  | 'LL_INSERT_AT'
  | 'LL_DELETE_HEAD'
  | 'LL_DELETE_TAIL'
  | 'LL_DELETE_VAL'
  | 'LL_SEARCH'
  // BST
  | 'BST_INSERT'
  | 'BST_SEARCH'
  | 'BST_DELETE'
  | 'BST_INORDER'
  | 'BST_MIN'
  | 'BST_MAX'
  // Graph
  | 'GRAPH_BFS'
  | 'GRAPH_DFS'
  | 'GRAPH_SHORTEST_PATH';

export interface Mission {
  id: string;
  roomType: DSRoomType;
  title: string;
  instruction: string;
  operation: DSOperationType;
  expectedValue?: any;
  targetIndex?: number;
  fromNode?: string;
  toNode?: string;
  hint: string;
  explanation?: string;
  xpReward: number;
  coinReward: number;
  gemReward: number;
  completed: boolean;
}

export interface RoomMissionProgress {
  roomType: DSRoomType;
  totalMissions: number;
  currentMissionIndex: number;
  missions: Mission[];
  isCleared: boolean;
}
