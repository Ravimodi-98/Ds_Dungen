import { IBST, IBSTNode } from './types';

export class BSTNode<T> implements IBSTNode<T> {
  public key: number;
  public value: T;
  public left: BSTNode<T> | null = null;
  public right: BSTNode<T> | null = null;

  constructor(key: number, value: T) {
    this.key = key;
    this.value = value;
  }
}

export class BST<T> implements IBST<T> {
  private root: BSTNode<T> | null = null;
  private count = 0;

  public insert(key: number, value: T): boolean {
    if (!this.root) {
      this.root = new BSTNode(key, value);
      this.count++;
      return true;
    }

    let current = this.root;
    while (true) {
      if (key === current.key) {
        // Update existing key value or reject duplicate
        current.value = value;
        return false;
      }
      if (key < current.key) {
        if (!current.left) {
          current.left = new BSTNode(key, value);
          this.count++;
          return true;
        }
        current = current.left;
      } else {
        if (!current.right) {
          current.right = new BSTNode(key, value);
          this.count++;
          return true;
        }
        current = current.right;
      }
    }
  }

  public search(key: number): { found: boolean; path: number[]; value: T | null } {
    const path: number[] = [];
    let current = this.root;

    while (current) {
      path.push(current.key);
      if (key === current.key) {
        return { found: true, path, value: current.value };
      }
      if (key < current.key) {
        current = current.left;
      } else {
        current = current.right;
      }
    }

    return { found: false, path, value: null };
  }

  public delete(key: number): boolean {
    const prevCount = this.count;
    this.root = this.deleteRecursively(this.root, key);
    return this.count < prevCount;
  }

  private deleteRecursively(node: BSTNode<T> | null, key: number): BSTNode<T> | null {
    if (!node) return null;

    if (key < node.key) {
      node.left = this.deleteRecursively(node.left, key);
    } else if (key > node.key) {
      node.right = this.deleteRecursively(node.right, key);
    } else {
      // Node to delete found
      this.count--;
      // Case 1: Leaf node or 1 child
      if (!node.left) return node.right;
      if (!node.right) return node.left;

      // Case 2: 2 children — replace with in-order successor (smallest in right subtree)
      let successor = node.right;
      while (successor.left) {
        successor = successor.left;
      }
      node.key = successor.key;
      node.value = successor.value;
      this.count++; // counteract double decrement in recursive call
      node.right = this.deleteRecursively(node.right, successor.key);
    }

    return node;
  }

  public findMin(): { key: number; value: T } | null {
    if (!this.root) return null;
    let current = this.root;
    while (current.left) {
      current = current.left;
    }
    return { key: current.key, value: current.value };
  }

  public findMax(): { key: number; value: T } | null {
    if (!this.root) return null;
    let current = this.root;
    while (current.right) {
      current = current.right;
    }
    return { key: current.key, value: current.value };
  }

  public inorderTraversal(): { key: number; value: T }[] {
    const result: { key: number; value: T }[] = [];
    const traverse = (node: BSTNode<T> | null) => {
      if (!node) return;
      traverse(node.left);
      result.push({ key: node.key, value: node.value });
      traverse(node.right);
    };
    traverse(this.root);
    return result;
  }

  public preorderTraversal(): { key: number; value: T }[] {
    const result: { key: number; value: T }[] = [];
    const traverse = (node: BSTNode<T> | null) => {
      if (!node) return;
      result.push({ key: node.key, value: node.value });
      traverse(node.left);
      traverse(node.right);
    };
    traverse(this.root);
    return result;
  }

  public postorderTraversal(): { key: number; value: T }[] {
    const result: { key: number; value: T }[] = [];
    const traverse = (node: BSTNode<T> | null) => {
      if (!node) return;
      traverse(node.left);
      traverse(node.right);
      result.push({ key: node.key, value: node.value });
    };
    traverse(this.root);
    return result;
  }

  public size(): number {
    return this.count;
  }

  public isEmpty(): boolean {
    return this.count === 0;
  }

  public clear(): void {
    this.root = null;
    this.count = 0;
  }

  public getRoot(): BSTNode<T> | null {
    return this.root;
  }
}
