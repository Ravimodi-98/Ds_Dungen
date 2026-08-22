import { Stack } from '../core/Stack';
import { Queue } from '../core/Queue';
import { LinkedList } from '../core/LinkedList';
import { BST } from '../core/BST';
import { Graph } from '../core/Graph';

export class DSVisualizer {
  public static renderStack(
    ctx: CanvasRenderingContext2D,
    stack: Stack<number>,
    x: number,
    y: number,
    animTime: number
  ): void {
    const items = stack.toArray(); // index 0 is bottom, length-1 is top
    const blockW = 140;
    const blockH = 26;
    const maxRender = 8;
    const displayItems = items.slice(-maxRender);

    ctx.save();
    ctx.translate(x, y);

    // Frame / Container (Monolith Pillar)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 10;
    ctx.strokeRect(-blockW / 2 - 10, -maxRender * (blockH + 4) - 20, blockW + 20, maxRender * (blockH + 4) + 30);
    ctx.fillRect(-blockW / 2 - 10, -maxRender * (blockH + 4) - 20, blockW + 20, maxRender * (blockH + 4) + 30);
    ctx.shadowBlur = 0;

    // Header Tag
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c084fc';
    ctx.fillText(`LIFO STACK (Size: ${items.length})`, 0, -maxRender * (blockH + 4) - 30);

    if (displayItems.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 12px sans-serif';
      ctx.fillText('[ EMPTY STACK ]', 0, -30);
    } else {
      displayItems.forEach((val, i) => {
        const itemY = -15 - i * (blockH + 4);
        const isTop = i === displayItems.length - 1;

        // Block Body
        ctx.fillStyle = isTop ? '#9333ea' : '#3b0764';
        ctx.strokeStyle = isTop ? '#f0abfc' : '#a855f7';
        ctx.lineWidth = 2;
        ctx.fillRect(-blockW / 2, itemY - blockH, blockW, blockH);
        ctx.strokeRect(-blockW / 2, itemY - blockH, blockW, blockH);

        // Value text
        ctx.font = 'bold 13px sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(`${val}`, 0, itemY - 8);

        // TOP indicator
        if (isTop) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('◄ TOP', blockW / 2 + 30, itemY - 8);
        }
      });
    }

    // Bottom Base
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(-blockW / 2 - 15, 6, blockW + 30, 8);

    ctx.restore();
  }

  public static renderQueue(
    ctx: CanvasRenderingContext2D,
    queue: Queue<number>,
    x: number,
    y: number,
    animTime: number
  ): void {
    const items = queue.toArray(); // index 0 is FRONT, length-1 is REAR
    const blockW = 60;
    const blockH = 34;
    const maxRender = 6;
    const displayItems = items.slice(0, maxRender);

    ctx.save();
    ctx.translate(x, y);

    // Frame
    const totalW = maxRender * (blockW + 8) + 40;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 10;
    ctx.strokeRect(-totalW / 2, -blockH / 2 - 18, totalW, blockH + 36);
    ctx.fillRect(-totalW / 2, -blockH / 2 - 18, totalW, blockH + 36);
    ctx.shadowBlur = 0;

    // Header
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#22d3ee';
    ctx.fillText(`FIFO QUEUE (Size: ${items.length})`, 0, -blockH / 2 - 28);

    // Front & Rear Badges
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('FRONT →', -totalW / 2 + 35, 5);
    ctx.fillText('← REAR', totalW / 2 - 35, 5);

    if (displayItems.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 12px sans-serif';
      ctx.fillText('[ EMPTY QUEUE ]', 0, 5);
    } else {
      const startX = -((displayItems.length - 1) * (blockW + 8)) / 2;
      displayItems.forEach((val, i) => {
        const itemX = startX + i * (blockW + 8);
        const isFront = i === 0;
        const isRear = i === displayItems.length - 1;

        ctx.fillStyle = isFront ? '#0891b2' : '#164e63';
        ctx.strokeStyle = isFront ? '#67e8f9' : '#22d3ee';
        ctx.lineWidth = 2;
        ctx.fillRect(itemX - blockW / 2, -blockH / 2, blockW, blockH);
        ctx.strokeRect(itemX - blockW / 2, -blockH / 2, blockW, blockH);

        ctx.font = 'bold 13px sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(`${val}`, itemX, 5);

        // Sub tags
        ctx.font = '9px sans-serif';
        ctx.fillStyle = isFront ? '#fbbf24' : '#94a3b8';
        if (isFront && isRear) {
          ctx.fillText('FRONT/REAR', itemX, -blockH / 2 - 4);
        } else if (isFront) {
          ctx.fillText('FRONT', itemX, -blockH / 2 - 4);
        } else if (isRear) {
          ctx.fillText('REAR', itemX, -blockH / 2 - 4);
        }
      });
    }

    ctx.restore();
  }

  public static renderLinkedList(
    ctx: CanvasRenderingContext2D,
    ll: LinkedList<number>,
    x: number,
    y: number,
    animTime: number
  ): void {
    const items = ll.traverse();
    const nodeW = 65;
    const nodeH = 34;
    const gap = 35;

    ctx.save();
    ctx.translate(x, y);

    // Header
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#34d399';
    ctx.fillText(`LINKED LIST POINTER CHAIN (Nodes: ${items.length})`, 0, -45);

    if (items.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 12px sans-serif';
      ctx.fillText('[ EMPTY LIST: HEAD -> NULL ]', 0, 5);
    } else {
      const totalWidth = items.length * nodeW + (items.length - 1) * gap + 50;
      const startX = -totalWidth / 2 + nodeW / 2;

      items.forEach((val, i) => {
        const itemX = startX + i * (nodeW + gap);
        const isHead = i === 0;
        const isTail = i === items.length - 1;

        // Node Capsule
        ctx.fillStyle = isHead ? '#059669' : '#064e3b';
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.fillRect(itemX - nodeW / 2, -nodeH / 2, nodeW, nodeH);
        ctx.strokeRect(itemX - nodeW / 2, -nodeH / 2, nodeW, nodeH);

        // Value text
        ctx.font = 'bold 13px sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(`[${val}]`, itemX, 5);

        // Index / Head / Tail label
        ctx.font = '9px sans-serif';
        ctx.fillStyle = isHead ? '#fbbf24' : '#a7f3d0';
        const label = isHead && isTail ? 'HEAD/TAIL' : isHead ? 'HEAD' : isTail ? 'TAIL' : `[${i}]`;
        ctx.fillText(label, itemX, -nodeH / 2 - 4);

        // Arrow to next node or NULL
        ctx.strokeStyle = '#34d399';
        ctx.fillStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(itemX + nodeW / 2, 0);
        ctx.lineTo(itemX + nodeW / 2 + gap - 6, 0);
        ctx.stroke();

        // Arrow head
        ctx.beginPath();
        ctx.moveTo(itemX + nodeW / 2 + gap - 6, -4);
        ctx.lineTo(itemX + nodeW / 2 + gap, 0);
        ctx.lineTo(itemX + nodeW / 2 + gap - 6, 4);
        ctx.fill();

        if (isTail) {
          ctx.font = 'bold 11px monospace';
          ctx.fillStyle = '#ef4444';
          ctx.fillText('NULL', itemX + nodeW / 2 + gap + 20, 4);
        }
      });
    }

    ctx.restore();
  }

  public static renderBST(
    ctx: CanvasRenderingContext2D,
    bst: BST<string>,
    x: number,
    y: number,
    animTime: number
  ): void {
    ctx.save();
    ctx.translate(x, y);

    // Header
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText(`BINARY SEARCH TREE (Left < Root < Right) — Nodes: ${bst.size()}`, 0, -85);

    const root = bst.getRoot();
    if (!root) {
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 12px sans-serif';
      ctx.fillText('[ EMPTY BST ]', 0, 0);
      ctx.restore();
      return;
    }

    const drawNode = (
      node: any,
      nx: number,
      ny: number,
      spread: number,
      depth: number
    ) => {
      if (!node) return;

      const nodeRadius = 18;

      // Draw Left edge
      if (node.left) {
        const leftX = nx - spread;
        const leftY = ny + 45;
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(leftX, leftY);
        ctx.stroke();

        drawNode(node.left, leftX, leftY, spread / 2, depth + 1);
      }

      // Draw Right edge
      if (node.right) {
        const rightX = nx + spread;
        const rightY = ny + 45;
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(rightX, rightY);
        ctx.stroke();

        drawNode(node.right, rightX, rightY, spread / 2, depth + 1);
      }

      // Node Circle
      ctx.fillStyle = depth === 0 ? '#ca8a04' : '#713f12';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = depth === 0 ? 10 : 4;

      ctx.beginPath();
      ctx.arc(nx, ny, nodeRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Key text
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${node.key}`, nx, ny);
    };

    drawNode(root, 0, -45, 110, 0);

    ctx.restore();
  }

  public static renderGraph(
    ctx: CanvasRenderingContext2D,
    graph: Graph<string>,
    x: number,
    y: number,
    animTime: number
  ): void {
    ctx.save();
    ctx.translate(x, y);

    // Header
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f472b6';
    ctx.fillText(`GRAPH ADJACENCY NETWORK (Vertices: ${graph.size()})`, 0, -90);

    // Circular layout of vertices
    const vertices = graph.getVertices();
    const radius = 70;
    const positions: Map<string, { x: number; y: number }> = new Map();

    vertices.forEach((v, i) => {
      const angle = (i * Math.PI * 2) / vertices.length - Math.PI / 2;
      positions.set(v.id, {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius
      });
    });

    // Draw Edges
    const edges = graph.getEdges();
    for (const e of edges) {
      const p1 = positions.get(e.from);
      const p2 = positions.get(e.to);
      if (p1 && p2) {
        ctx.strokeStyle = '#9d174d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        // Edge Weight
        if (e.weight !== undefined) {
          const midX = (p1.x + p2.x) / 2;
          const midY = (p1.y + p2.y) / 2;
          ctx.fillStyle = '#fbcfe8';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText(`w:${e.weight}`, midX, midY - 4);
        }
      }
    }

    // Draw Vertices
    for (const v of vertices) {
      const pos = positions.get(v.id)!;
      ctx.fillStyle = '#be185d';
      ctx.strokeStyle = '#fbcfe8';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 8;

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(v.id, pos.x, pos.y);
    }

    ctx.restore();
  }
}
