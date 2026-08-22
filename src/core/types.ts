/**
 * Pure Data Structure Type Definitions & Error Classes
 * Completely decoupled from UI and Rendering.
 */

export interface DSError {
  code: string;
  message: string;
  educationalTip: string;
}

export class StackUnderflowError extends Error {
  public readonly code = 'STACK_UNDERFLOW';
  public readonly educationalTip = 'Cannot POP or PEEK from an empty Stack! A Stack operates on LIFO (Last In, First Out) — elements must be PUSHed first.';
  constructor(msg = 'Stack is empty! Cannot perform POP or PEEK.') {
    super(msg);
    this.name = 'StackUnderflowError';
  }
}

export class QueueUnderflowError extends Error {
  public readonly code = 'QUEUE_UNDERFLOW';
  public readonly educationalTip = 'Cannot DEQUEUE or check FRONT of an empty Queue! A Queue operates on FIFO (First In, First Out) — elements must be ENQUEUEd first.';
  constructor(msg = 'Queue is empty! Cannot perform DEQUEUE or FRONT.') {
    super(msg);
    this.name = 'QueueUnderflowError';
  }
}

export class LinkedListIndexError extends Error {
  public readonly code = 'INDEX_OUT_OF_BOUNDS';
  public readonly educationalTip = 'Invalid Linked List index. Linked Lists require traversing pointers sequentially from 0 up to the list length.';
  constructor(msg = 'Index is out of bounds for the Linked List.') {
    super(msg);
    this.name = 'LinkedListIndexError';
  }
}

export interface IStack<T> {
  push(item: T): void;
  pop(): T;
  peek(): T | null;
  isEmpty(): boolean;
  size(): number;
  toArray(): T[];
  clear(): void;
}

export interface IQueue<T> {
  enqueue(item: T): void;
  dequeue(): T;
  front(): T | null;
  rear(): T | null;
  isEmpty(): boolean;
  size(): number;
  toArray(): T[];
  clear(): void;
}

export interface ILinkedListNode<T> {
  value: T;
  next: ILinkedListNode<T> | null;
  prev?: ILinkedListNode<T> | null;
}

export interface ILinkedList<T> {
  insertHead(value: T): void;
  insertTail(value: T): void;
  insertAt(index: number, value: T): boolean;
  deleteHead(): T | null;
  deleteTail(): T | null;
  deleteAt(index: number): T | null;
  deleteValue(value: T): boolean;
  search(value: T): number; // Returns 0-based index or -1
  getAt(index: number): T | null;
  traverse(): T[];
  size(): number;
  isEmpty(): boolean;
  clear(): void;
}

export interface IBSTNode<T> {
  key: number;
  value: T;
  left: IBSTNode<T> | null;
  right: IBSTNode<T> | null;
}

export interface IBST<T> {
  insert(key: number, value: T): boolean;
  search(key: number): { found: boolean; path: number[]; value: T | null };
  delete(key: number): boolean;
  findMin(): { key: number; value: T } | null;
  findMax(): { key: number; value: T } | null;
  inorderTraversal(): { key: number; value: T }[];
  preorderTraversal(): { key: number; value: T }[];
  postorderTraversal(): { key: number; value: T }[];
  size(): number;
  isEmpty(): boolean;
  clear(): void;
  getRoot(): IBSTNode<T> | null;
}

export interface IGraphEdge<T> {
  from: string;
  to: string;
  weight?: number;
}

export interface IGraph<T> {
  addVertex(id: string, value: T): boolean;
  removeVertex(id: string): boolean;
  addEdge(from: string, to: string, weight?: number, bidirectional?: boolean): boolean;
  removeEdge(from: string, to: string, bidirectional?: boolean): boolean;
  hasVertex(id: string): boolean;
  hasEdge(from: string, to: string): boolean;
  getNeighbors(id: string): string[];
  getVertices(): { id: string; value: T }[];
  getEdges(): IGraphEdge<T>[];
  bfs(startId: string): string[];
  dfs(startId: string): string[];
  shortestPath(startId: string, targetId: string): { path: string[]; distance: number } | null;
  size(): number;
  clear(): void;
}
