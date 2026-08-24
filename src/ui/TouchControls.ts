import { InputManager } from '../engine/InputManager';
import { Room } from '../dungeon/Room';

export interface ArrowButtonDef {
  dir: 'up' | 'down' | 'left' | 'right';
  label: string;
  sub: string;
  x: number;
  y: number;
  radius: number;
}

export interface ActionButtonDef {
  id: 'actionPush' | 'actionPop' | 'actionPeek' | 'actionCustom1' | 'actionCustom2' | 'interact' | 'toggleMap';
  key: string;
  label: string;
  sub: string;
  color: string;
  x: number;
  y: number;
  radius: number;
}

export class TouchControls {
  private static activePointers: Map<number, ArrowButtonDef> = new Map();

  /**
   * Returns the 4 independent Arrow movement buttons
   */
  public static getArrowButtons(height: number): ArrowButtonDef[] {
    const cx = 92;
    const cy = height - 92;
    const offset = 46;
    const radius = 27;

    return [
      { dir: 'up', label: '▲', sub: 'UP', x: cx, y: cy - offset, radius },
      { dir: 'down', label: '▼', sub: 'DOWN', x: cx, y: cy + offset, radius },
      { dir: 'left', label: '◀', sub: 'LEFT', x: cx - offset, y: cy, radius },
      { dir: 'right', label: '▶', sub: 'RIGHT', x: cx + offset, y: cy, radius }
    ];
  }

  /**
   * Returns dynamic action buttons customized for the active chamber / room
   */
  public static getActionButtons(room: Room | null, width: number, height: number): ActionButtonDef[] {
    const roomType = room?.type || 'hub';
    const btnY = height - 58;

    switch (roomType) {
      case 'stack':
        return [
          { id: 'actionPush', key: 'P', label: 'PUSH', sub: '[P]', color: '#a855f7', x: width - 270, y: btnY, radius: 25 },
          { id: 'actionCustom2', key: 'C', label: 'CUSTOM', sub: '[C]', color: '#f59e0b', x: width - 215, y: btnY, radius: 25 },
          { id: 'actionPop', key: 'O', label: 'POP', sub: '[O]', color: '#f43f5e', x: width - 160, y: btnY, radius: 25 },
          { id: 'actionPeek', key: 'K', label: 'PEEK', sub: '[K]', color: '#38bdf8', x: width - 105, y: btnY, radius: 25 },
          { id: 'interact', key: 'E', label: 'ACT', sub: '[E]', color: '#10b981', x: width - 50, y: btnY, radius: 25 }
        ];

      case 'queue':
        return [
          { id: 'actionPush', key: 'P', label: 'ENQUEUE', sub: '[P]', color: '#06b6d4', x: width - 270, y: btnY, radius: 25 },
          { id: 'actionCustom2', key: 'C', label: 'CUSTOM', sub: '[C]', color: '#f59e0b', x: width - 215, y: btnY, radius: 25 },
          { id: 'actionPop', key: 'O', label: 'DEQUEUE', sub: '[O]', color: '#f43f5e', x: width - 160, y: btnY, radius: 25 },
          { id: 'actionPeek', key: 'K', label: 'FRONT', sub: '[K]', color: '#38bdf8', x: width - 105, y: btnY, radius: 25 },
          { id: 'interact', key: 'E', label: 'ACT', sub: '[E]', color: '#10b981', x: width - 50, y: btnY, radius: 25 }
        ];

      case 'linkedlist':
        return [
          { id: 'actionPush', key: 'P', label: '+HEAD', sub: '[P]', color: '#10b981', x: width - 270, y: btnY, radius: 25 },
          { id: 'actionPop', key: 'O', label: '+TAIL', sub: '[O]', color: '#34d399', x: width - 215, y: btnY, radius: 25 },
          { id: 'actionPeek', key: 'K', label: 'SEARCH', sub: '[K]', color: '#38bdf8', x: width - 160, y: btnY, radius: 25 },
          { id: 'actionCustom1', key: 'J', label: '-HEAD', sub: '[J]', color: '#f43f5e', x: width - 105, y: btnY, radius: 25 },
          { id: 'interact', key: 'E', label: 'ACT', sub: '[E]', color: '#eab308', x: width - 50, y: btnY, radius: 25 }
        ];

      case 'bst':
        return [
          { id: 'actionPush', key: 'P', label: 'INSERT', sub: '[P]', color: '#eab308', x: width - 270, y: btnY, radius: 25 },
          { id: 'actionCustom2', key: 'C', label: 'CUSTOM', sub: '[C]', color: '#f59e0b', x: width - 215, y: btnY, radius: 25 },
          { id: 'actionPop', key: 'O', label: 'SEARCH', sub: '[O]', color: '#38bdf8', x: width - 160, y: btnY, radius: 25 },
          { id: 'actionPeek', key: 'K', label: 'SORTED', sub: '[K]', color: '#a855f7', x: width - 105, y: btnY, radius: 25 },
          { id: 'interact', key: 'E', label: 'ACT', sub: '[E]', color: '#10b981', x: width - 50, y: btnY, radius: 25 }
        ];

      case 'graph':
        return [
          { id: 'actionPush', key: 'P', label: 'BFS', sub: '[P]', color: '#3b82f6', x: width - 245, y: btnY, radius: 27 },
          { id: 'actionPop', key: 'O', label: 'DFS', sub: '[O]', color: '#8b5cf6', x: width - 180, y: btnY, radius: 27 },
          { id: 'actionPeek', key: 'K', label: 'PATH', sub: '[K]', color: '#ec4899', x: width - 115, y: btnY, radius: 27 },
          { id: 'interact', key: 'E', label: 'ACT', sub: '[E]', color: '#10b981', x: width - 50, y: btnY, radius: 27 }
        ];

      case 'boss':
        return [
          { id: 'actionPush', key: 'P', label: 'PUSH', sub: '[P]', color: '#a855f7', x: width - 270, y: btnY, radius: 25 },
          { id: 'actionPop', key: 'O', label: 'DEQUEUE', sub: '[O]', color: '#06b6d4', x: width - 215, y: btnY, radius: 25 },
          { id: 'actionPeek', key: 'K', label: 'BST', sub: '[K]', color: '#eab308', x: width - 160, y: btnY, radius: 25 },
          { id: 'actionCustom1', key: 'J', label: 'BFS', sub: '[J]', color: '#ec4899', x: width - 105, y: btnY, radius: 25 },
          { id: 'interact', key: 'E', label: 'ACT', sub: '[E]', color: '#10b981', x: width - 50, y: btnY, radius: 25 }
        ];

      case 'hub':
      default:
        return [
          { id: 'toggleMap', key: 'M', label: 'MAP', sub: '[M]', color: '#38bdf8', x: width - 140, y: btnY, radius: 28 },
          { id: 'interact', key: 'E', label: 'ENTER', sub: '[E]', color: '#10b981', x: width - 60, y: btnY, radius: 28 }
        ];
    }
  }

  public static render(
    ctx: CanvasRenderingContext2D,
    inputMgr: InputManager,
    activeRoom: Room,
    width: number,
    height: number
  ): void {
    ctx.save();

    // ==========================================
    // 1. INDEPENDENT ARROW BUTTONS (Bottom Left)
    // ==========================================
    const arrows = TouchControls.getArrowButtons(height);

    for (const btn of arrows) {
      const isPressed = inputMgr.isDirectionPressed(btn.dir);
      const r = isPressed ? btn.radius * 0.92 : btn.radius;

      ctx.save();
      ctx.translate(btn.x, btn.y);

      // Button Outer Glow
      ctx.shadowColor = isPressed ? '#00f2fe' : '#38bdf8';
      ctx.shadowBlur = isPressed ? 20 : 8;

      // Button Background Radial Gradient
      const grad = ctx.createRadialGradient(0, -r * 0.35, 2, 0, 0, r);
      if (isPressed) {
        grad.addColorStop(0, '#a5f3fc');
        grad.addColorStop(0.5, '#06b6d4');
        grad.addColorStop(1, '#0e7490');
      } else {
        grad.addColorStop(0, '#334155');
        grad.addColorStop(0.7, '#1e293b');
        grad.addColorStop(1, '#0f172a');
      }

      ctx.fillStyle = grad;
      ctx.strokeStyle = isPressed ? '#ffffff' : 'rgba(56, 189, 248, 0.8)';
      ctx.lineWidth = isPressed ? 3 : 2;

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Inner Highlight Rim
      ctx.strokeStyle = isPressed ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
      ctx.stroke();

      // Arrow Icon Glyph
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = isPressed ? '#020617' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.label, 0, 0);

      ctx.restore();
    }

    // ==========================================
    // 2. DYNAMIC ACTION BUTTONS (Bottom Right)
    // ==========================================
    const actionButtons = TouchControls.getActionButtons(activeRoom, width, height);

    for (const btn of actionButtons) {
      const isPressed = inputMgr.isActionPressed(btn.id);
      const curRadius = isPressed ? btn.radius * 0.92 : btn.radius;

      ctx.save();
      ctx.translate(btn.x, btn.y);

      // Glow effect
      ctx.shadowColor = btn.color;
      ctx.shadowBlur = isPressed ? 20 : 8;

      // Button Background Radial Gradient
      const grad = ctx.createRadialGradient(0, -curRadius * 0.35, 2, 0, 0, curRadius);
      if (isPressed) {
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.4, btn.color);
        grad.addColorStop(1, '#0f172a');
      } else {
        grad.addColorStop(0, '#1e293b');
        grad.addColorStop(0.8, '#0f172a');
        grad.addColorStop(1, '#020617');
      }

      ctx.fillStyle = grad;
      ctx.strokeStyle = isPressed ? '#ffffff' : btn.color;
      ctx.lineWidth = isPressed ? 3 : 2;

      ctx.beginPath();
      ctx.arc(0, 0, curRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Inner Highlight Rim
      ctx.strokeStyle = isPressed ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, curRadius - 3, 0, Math.PI * 2);
      ctx.stroke();

      // Top Key Shortcut Tag (e.g. [P])
      ctx.font = 'bold 8px monospace';
      ctx.fillStyle = isPressed ? '#020617' : btn.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`[${btn.key}]`, 0, -8);

      // Main Action Label (e.g. PUSH, ENQUEUE)
      ctx.font = `bold ${btn.label.length > 5 ? 8 : 10}px sans-serif`;
      ctx.fillStyle = isPressed ? '#020617' : '#ffffff';
      ctx.fillText(btn.label, 0, 6);

      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Find specific arrow button that the touch coordinates fall directly into (closest button with generous tolerance)
   */
  public static findArrowButtonAt(touchX: number, touchY: number, height: number): ArrowButtonDef | null {
    const arrows = TouchControls.getArrowButtons(height);
    let bestBtn: ArrowButtonDef | null = null;
    let bestDist = 44; // Generous hit tolerance for mobile taps & desktop clicks

    for (const btn of arrows) {
      const dist = Math.hypot(touchX - btn.x, touchY - btn.y);
      if (dist < bestDist) {
        bestDist = dist;
        bestBtn = btn;
      }
    }
    return bestBtn;
  }

  public static handleTouchStart(
    touchX: number,
    touchY: number,
    pointerId: number,
    width: number,
    height: number,
    inputMgr: InputManager,
    activeRoom: Room | null,
    onMapClick: () => void,
    onMuteClick: () => void
  ): boolean {
    // 1. Check Top HUD clicks (Map & Mute buttons)
    if (touchY <= 52) {
      if (touchX >= width - 150 && touchX <= width - 85) {
        onMapClick();
        return true;
      }
      if (touchX >= width - 75 && touchX <= width - 15) {
        onMuteClick();
        return true;
      }
    }

    // 2. Check Dynamic Bottom-Right action buttons
    const actionButtons = TouchControls.getActionButtons(activeRoom, width, height);

    for (const btn of actionButtons) {
      if (Math.hypot(touchX - btn.x, touchY - btn.y) <= btn.radius + 8) {
        if (btn.id === 'toggleMap') {
          onMapClick();
        } else {
          inputMgr.triggerAction(btn.id as any);
        }
        return true;
      }
    }

    // 3. Check Arrow Movement Buttons (Discrete clicks on specific buttons)
    const arrowBtn = TouchControls.findArrowButtonAt(touchX, touchY, height);
    if (arrowBtn) {
      TouchControls.activePointers.set(pointerId, arrowBtn);
      inputMgr.pressDirectionButton(arrowBtn.dir, pointerId);
      return true;
    }

    return false;
  }

  public static handleTouchMove(
    touchX: number,
    touchY: number,
    pointerId: number,
    height: number,
    inputMgr: InputManager
  ): void {
    const activeBtn = TouchControls.activePointers.get(pointerId);
    if (activeBtn) {
      const dist = Math.hypot(touchX - activeBtn.x, touchY - activeBtn.y);
      // If pointer leaves the clicked button, release it (do NOT switch to other buttons)
      if (dist > activeBtn.radius + 22) {
        TouchControls.activePointers.delete(pointerId);
        inputMgr.releaseDirectionButton(pointerId);
      }
    }
  }

  public static handleTouchEnd(pointerId: number, inputMgr: InputManager): void {
    TouchControls.activePointers.delete(pointerId);
    inputMgr.releaseDirectionButton(pointerId);
  }
}
