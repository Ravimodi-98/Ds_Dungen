import { IStack, StackUnderflowError } from './types';

export class Stack<T> implements IStack<T> {
  private items: T[] = [];
  private readonly maxSize: number;

  constructor(maxSize = 100) {
    this.maxSize = maxSize;
  }

  public push(item: T): void {
    if (this.items.length >= this.maxSize) {
      throw new Error(`Stack Overflow: Maximum capacity of ${this.maxSize} reached.`);
    }
    this.items.push(item);
  }

  public pop(): T {
    if (this.isEmpty()) {
      throw new StackUnderflowError();
    }
    return this.items.pop()!;
  }

  public peek(): T | null {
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
   * Returns array ordered from BOTTOM (index 0) to TOP (index length-1).
   */
  public toArray(): T[] {
    return [...this.items];
  }

  /**
   * Returns array ordered from TOP (index 0) to BOTTOM.
   */
  public toTopDownArray(): T[] {
    return [...this.items].reverse();
  }

  public clear(): void {
    this.items = [];
  }
}
