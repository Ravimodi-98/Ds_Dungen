import { describe, it, expect, beforeEach } from 'vitest';
import { Stack } from '../src/core/Stack';
import { Queue } from '../src/core/Queue';
import { LinkedList } from '../src/core/LinkedList';
import { BST } from '../src/core/BST';
import { Graph } from '../src/core/Graph';
import { StackUnderflowError, QueueUnderflowError, LinkedListIndexError } from '../src/core/types';

describe('Stack (LIFO)', () => {
  let stack: Stack<number>;

  beforeEach(() => {
    stack = new Stack<number>();
  });

  it('should push and pop in LIFO order', () => {
    stack.push(10);
    stack.push(20);
    stack.push(30);

    expect(stack.size()).toBe(3);
    expect(stack.peek()).toBe(30);
    expect(stack.pop()).toBe(30);
    expect(stack.pop()).toBe(20);
    expect(stack.pop()).toBe(10);
    expect(stack.isEmpty()).toBe(true);
  });

  it('should throw StackUnderflowError on empty pop or peek', () => {
    expect(stack.peek()).toBeNull();
    expect(() => stack.pop()).toThrow(StackUnderflowError);
  });
});

describe('Queue (FIFO)', () => {
  let queue: Queue<number>;

  beforeEach(() => {
    queue = new Queue<number>();
  });

  it('should enqueue and dequeue in FIFO order', () => {
    queue.enqueue(10);
    queue.enqueue(20);
    queue.enqueue(30);

    expect(queue.size()).toBe(3);
    expect(queue.front()).toBe(10);
    expect(queue.rear()).toBe(30);
    expect(queue.dequeue()).toBe(10);
    expect(queue.dequeue()).toBe(20);
    expect(queue.dequeue()).toBe(30);
    expect(queue.isEmpty()).toBe(true);
  });

  it('should throw QueueUnderflowError on empty dequeue', () => {
    expect(queue.front()).toBeNull();
    expect(() => queue.dequeue()).toThrow(QueueUnderflowError);
  });
});

describe('Linked List', () => {
  let list: LinkedList<number>;

  beforeEach(() => {
    list = new LinkedList<number>();
  });

  it('should insert at head, tail, and index properly', () => {
    list.insertHead(20);
    list.insertHead(10);
    list.insertTail(40);
    list.insertAt(2, 30); // 10 -> 20 -> 30 -> 40

    expect(list.traverse()).toEqual([10, 20, 30, 40]);
    expect(list.search(30)).toBe(2);
    expect(list.search(99)).toBe(-1);
  });

  it('should delete nodes at specific positions and values', () => {
    list.insertTail(10);
    list.insertTail(20);
    list.insertTail(30);

    expect(list.deleteAt(1)).toBe(20);
    expect(list.traverse()).toEqual([10, 30]);

    list.deleteValue(30);
    expect(list.traverse()).toEqual([10]);
  });

  it('should throw LinkedListIndexError on invalid index', () => {
    expect(() => list.insertAt(5, 99)).toThrow(LinkedListIndexError);
    expect(() => list.deleteAt(0)).toThrow(LinkedListIndexError);
  });
});

describe('Binary Search Tree (BST)', () => {
  let bst: BST<string>;

  beforeEach(() => {
    bst = new BST<string>();
    // Insert: 50, 30, 70, 20, 40, 60, 80
    bst.insert(50, 'Fifty');
    bst.insert(30, 'Thirty');
    bst.insert(70, 'Seventy');
    bst.insert(20, 'Twenty');
    bst.insert(40, 'Forty');
    bst.insert(60, 'Sixty');
    bst.insert(80, 'Eighty');
  });

  it('should perform in-order, pre-order, and post-order traversals', () => {
    const inorderKeys = bst.inorderTraversal().map(n => n.key);
    expect(inorderKeys).toEqual([20, 30, 40, 50, 60, 70, 80]);

    const preorderKeys = bst.preorderTraversal().map(n => n.key);
    expect(preorderKeys).toEqual([50, 30, 20, 40, 70, 60, 80]);

    const postorderKeys = bst.postorderTraversal().map(n => n.key);
    expect(postorderKeys).toEqual([20, 40, 30, 60, 80, 70, 50]);
  });

  it('should search keys and track search path', () => {
    const res = bst.search(40);
    expect(res.found).toBe(true);
    expect(res.path).toEqual([50, 30, 40]);
    expect(res.value).toBe('Forty');

    const notFound = bst.search(99);
    expect(notFound.found).toBe(false);
    expect(notFound.path).toEqual([50, 70, 80]);
  });

  it('should delete nodes with 0, 1, and 2 children correctly', () => {
    // Delete leaf
    expect(bst.delete(20)).toBe(true);
    expect(bst.inorderTraversal().map(n => n.key)).toEqual([30, 40, 50, 60, 70, 80]);

    // Delete node with 2 children (50)
    expect(bst.delete(50)).toBe(true);
    expect(bst.inorderTraversal().map(n => n.key)).toEqual([30, 40, 60, 70, 80]);
  });
});

describe('Graph (Adjacency List & Algorithms)', () => {
  let graph: Graph<string>;

  beforeEach(() => {
    graph = new Graph<string>();
    // Graph:
    //    A --(1)-- B
    //    | \       |
    //   (4) (2)   (1)
    //    |     \   |
    //    C --(1)-- D
    graph.addVertex('A', 'Node A');
    graph.addVertex('B', 'Node B');
    graph.addVertex('C', 'Node C');
    graph.addVertex('D', 'Node D');

    graph.addEdge('A', 'B', 1);
    graph.addEdge('B', 'D', 1);
    graph.addEdge('A', 'C', 4);
    graph.addEdge('A', 'D', 2);
    graph.addEdge('C', 'D', 1);
  });

  it('should execute BFS correctly', () => {
    const bfsOrder = graph.bfs('A');
    expect(bfsOrder).toEqual(['A', 'B', 'C', 'D']);
  });

  it('should execute DFS correctly', () => {
    const dfsOrder = graph.dfs('A');
    expect(dfsOrder[0]).toBe('A');
    expect(dfsOrder).toHaveLength(4);
  });

  it('should compute shortest path using Dijkstra', () => {
    const result = graph.shortestPath('A', 'C');
    expect(result).not.toBeNull();
    // Shortest path A -> D -> C has cost 2 + 1 = 3 (better than direct A -> C cost 4)
    // Or A -> B -> D -> C has cost 1 + 1 + 1 = 3
    expect(result!.distance).toBe(3);
  });
});
