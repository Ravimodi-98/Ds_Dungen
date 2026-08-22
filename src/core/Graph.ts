import { IGraph, IGraphEdge } from './types';

export class Graph<T> implements IGraph<T> {
  private vertices: Map<string, T> = new Map();
  private adjacencyList: Map<string, Map<string, number>> = new Map();

  public addVertex(id: string, value: T): boolean {
    if (this.vertices.has(id)) {
      this.vertices.set(id, value);
      return false;
    }
    this.vertices.set(id, value);
    this.adjacencyList.set(id, new Map());
    return true;
  }

  public removeVertex(id: string): boolean {
    if (!this.vertices.has(id)) return false;

    this.vertices.delete(id);
    this.adjacencyList.delete(id);

    // Remove all edges pointing to this vertex
    for (const [, neighbors] of this.adjacencyList.entries()) {
      neighbors.delete(id);
    }
    return true;
  }

  public addEdge(from: string, to: string, weight = 1, bidirectional = true): boolean {
    if (!this.vertices.has(from) || !this.vertices.has(to)) {
      return false;
    }
    this.adjacencyList.get(from)!.set(to, weight);
    if (bidirectional) {
      this.adjacencyList.get(to)!.set(from, weight);
    }
    return true;
  }

  public removeEdge(from: string, to: string, bidirectional = true): boolean {
    let removed = false;
    if (this.adjacencyList.has(from)) {
      removed = this.adjacencyList.get(from)!.delete(to) || removed;
    }
    if (bidirectional && this.adjacencyList.has(to)) {
      removed = this.adjacencyList.get(to)!.delete(from) || removed;
    }
    return removed;
  }

  public hasVertex(id: string): boolean {
    return this.vertices.has(id);
  }

  public hasEdge(from: string, to: string): boolean {
    return this.adjacencyList.has(from) && this.adjacencyList.get(from)!.has(to);
  }

  public getNeighbors(id: string): string[] {
    if (!this.adjacencyList.has(id)) return [];
    return Array.from(this.adjacencyList.get(id)!.keys());
  }

  public getVertices(): { id: string; value: T }[] {
    const list: { id: string; value: T }[] = [];
    for (const [id, value] of this.vertices.entries()) {
      list.push({ id, value });
    }
    return list;
  }

  public getEdges(): IGraphEdge<T>[] {
    const edges: IGraphEdge<T>[] = [];
    const seen = new Set<string>();

    for (const [from, neighbors] of this.adjacencyList.entries()) {
      for (const [to, weight] of neighbors.entries()) {
        const key = from < to ? `${from}-${to}` : `${to}-${from}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push({ from, to, weight });
        }
      }
    }
    return edges;
  }

  public bfs(startId: string): string[] {
    if (!this.vertices.has(startId)) return [];

    const visited = new Set<string>();
    const queue: string[] = [startId];
    const order: string[] = [];

    visited.add(startId);

    while (queue.length > 0) {
      const current = queue.shift()!;
      order.push(current);

      const neighbors = this.getNeighbors(current).sort();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    return order;
  }

  public dfs(startId: string): string[] {
    if (!this.vertices.has(startId)) return [];

    const visited = new Set<string>();
    const order: string[] = [];

    const explore = (nodeId: string) => {
      visited.add(nodeId);
      order.push(nodeId);

      const neighbors = this.getNeighbors(nodeId).sort();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          explore(neighbor);
        }
      }
    };

    explore(startId);
    return order;
  }

  public shortestPath(startId: string, targetId: string): { path: string[]; distance: number } | null {
    if (!this.vertices.has(startId) || !this.vertices.has(targetId)) return null;

    const distances: Map<string, number> = new Map();
    const previous: Map<string, string | null> = new Map();
    const unvisited = new Set<string>();

    for (const id of this.vertices.keys()) {
      distances.set(id, id === startId ? 0 : Infinity);
      previous.set(id, null);
      unvisited.add(id);
    }

    while (unvisited.size > 0) {
      // Find vertex with smallest distance in unvisited
      let current: string | null = null;
      let minDistance = Infinity;

      for (const id of unvisited) {
        const dist = distances.get(id)!;
        if (dist < minDistance) {
          minDistance = dist;
          current = id;
        }
      }

      if (!current || minDistance === Infinity) break;
      if (current === targetId) break;

      unvisited.delete(current);

      const neighbors = this.adjacencyList.get(current)!;
      for (const [neighbor, weight] of neighbors.entries()) {
        if (unvisited.has(neighbor)) {
          const alt = minDistance + weight;
          if (alt < distances.get(neighbor)!) {
            distances.set(neighbor, alt);
            previous.set(neighbor, current);
          }
        }
      }
    }

    if (distances.get(targetId) === Infinity) {
      return null; // unreachable
    }

    const path: string[] = [];
    let curr: string | null = targetId;
    while (curr) {
      path.unshift(curr);
      curr = previous.get(curr)!;
    }

    return { path, distance: distances.get(targetId)! };
  }

  public size(): number {
    return this.vertices.size;
  }

  public clear(): void {
    this.vertices.clear();
    this.adjacencyList.clear();
  }
}
