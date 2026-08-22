import { IQueue, QueueUnderflowError } from './types';

export class Queue<T> implements IQueue<T> {
  private items: T[] = [];
  private readonly maxSize: number;

  constructor(maxSize = 100) {
    this.maxSize = maxSize;
  }

  public enqueue(item: T): void {
    if (this.items.length >= this.maxSize) {
      throw new Error(`Queue Overflow: Maximum capacity of ${this.maxSize} reached.`);
    }
    this.items.push(item);
  }

  public dequeue(): T {
    if (this.isEmpty()) {
      throw new QueueUnderflowError();
    }
    return this.items.shift()!;
  }

  public front(): T | null {
    if (this.isEmpty()) {
      return null;
    }
    return this.items[0];
  }

  public rear(): T | null {
    if (this.isEmpty()) {
      return null;
    }
    return this.items[this.items.length - 1];
  }

  public isEmpty(): boolean {
    return this.items.length === 0;
  }

  public size(): number {
    return this.items.length;
  }

  /**
   * Returns items from FRONT (index 0) to REAR (index length-1).
   */
  public toArray(): T[] {
    return [...this.items];
  }

  public clear(): void {
    this.items = [];
  }
}
