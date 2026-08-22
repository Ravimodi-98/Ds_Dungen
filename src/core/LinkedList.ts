import { ILinkedList, ILinkedListNode, LinkedListIndexError } from './types';

export class LinkedListNode<T> implements ILinkedListNode<T> {
  public value: T;
  public next: LinkedListNode<T> | null = null;
  public prev: LinkedListNode<T> | null = null;

  constructor(value: T) {
    this.value = value;
  }
}

export class LinkedList<T> implements ILinkedList<T> {
  private head: LinkedListNode<T> | null = null;
  private tail: LinkedListNode<T> | null = null;
  private count = 0;

  public insertHead(value: T): void {
    const node = new LinkedListNode(value);
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }
    this.count++;
  }

  public insertTail(value: T): void {
    const node = new LinkedListNode(value);
    if (!this.tail) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail.next = node;
      node.prev = this.tail;
      this.tail = node;
    }
    this.count++;
  }

  public insertAt(index: number, value: T): boolean {
    if (index < 0 || index > this.count) {
      throw new LinkedListIndexError(`Cannot insert at index ${index}. Valid range is 0 to ${this.count}.`);
    }
    if (index === 0) {
      this.insertHead(value);
      return true;
    }
    if (index === this.count) {
      this.insertTail(value);
      return true;
    }

    let current = this.head;
    for (let i = 0; i < index; i++) {
      if (!current) break;
      current = current.next;
    }

    if (!current) return false;

    const node = new LinkedListNode(value);
    node.prev = current.prev;
    node.next = current;
    if (current.prev) {
      current.prev.next = node;
    }
    current.prev = node;
    this.count++;
    return true;
  }

  public deleteHead(): T | null {
    if (!this.head) return null;
    const val = this.head.value;
    if (this.head === this.tail) {
      this.head = null;
      this.tail = null;
    } else {
      this.head = this.head.next;
      if (this.head) this.head.prev = null;
    }
    this.count--;
    return val;
  }

  public deleteTail(): T | null {
    if (!this.tail) return null;
    const val = this.tail.value;
    if (this.head === this.tail) {
      this.head = null;
      this.tail = null;
    } else {
      this.tail = this.tail.prev;
      if (this.tail) this.tail.next = null;
    }
    this.count--;
    return val;
  }

  public deleteAt(index: number): T | null {
    if (index < 0 || index >= this.count) {
      throw new LinkedListIndexError(`Cannot delete at index ${index}. Valid range is 0 to ${this.count - 1}.`);
    }
    if (index === 0) return this.deleteHead();
    if (index === this.count - 1) return this.deleteTail();

    let current = this.head;
    for (let i = 0; i < index; i++) {
      if (!current) break;
      current = current.next;
    }

    if (!current) return null;
    const val = current.value;
    if (current.prev) current.prev.next = current.next;
    if (current.next) current.next.prev = current.prev;
    this.count--;
    return val;
  }

  public deleteValue(value: T): boolean {
    let current = this.head;
    let index = 0;
    while (current) {
      if (current.value === value) {
        this.deleteAt(index);
        return true;
      }
      current = current.next;
      index++;
    }
    return false;
  }

  public search(value: T): number {
    let current = this.head;
    let index = 0;
    while (current) {
      if (current.value === value) {
        return index;
      }
      current = current.next;
      index++;
    }
    return -1;
  }

  public getAt(index: number): T | null {
    if (index < 0 || index >= this.count) return null;
    let current = this.head;
    for (let i = 0; i < index; i++) {
      if (!current) return null;
      current = current.next;
    }
    return current ? current.value : null;
  }

  public traverse(): T[] {
    const list: T[] = [];
    let current = this.head;
    while (current) {
      list.push(current.value);
      current = current.next;
    }
    return list;
  }

  public size(): number {
    return this.count;
  }

  public isEmpty(): boolean {
    return this.count === 0;
  }

  public clear(): void {
    this.head = null;
    this.tail = null;
    this.count = 0;
  }
}
