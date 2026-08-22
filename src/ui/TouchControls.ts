import { InputManager } from '../engine/InputManager';
import { Room } from '../dungeon/Room';

export class TouchControls {
  public static render(
    ctx: CanvasRenderingContext2D,
    inputMgr: InputManager,
    activeRoom: Room,
    width: number,
    height: number
  ): void {
    ctx.save();

    // 1. Virtual Joystick (Bottom Left)
    const joy = inputMgr.getJoystickVisual();
    if (joy.active) {
      // Base Circle
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(joy.startX, joy.startY, 50, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Stick Knob
      ctx.fillStyle = 'rgba(0, 229, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(joy.currX, joy.currY, 24, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Joystick Idle Indicator
      const defaultJoyX = 80;
      const defaultJoyY = height - 80;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(defaultJoyX, defaultJoyY, 45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '11px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.textAlign = 'center';
      ctx.fillText('JOYSTICK', defaultJoyX, defaultJoyY + 4);
    }

    // 2. Action Buttons (Bottom Right)
    const btnSize = 48;
    const btnY = height - 60;

    const buttons = [
      { id: 'actionPush', label: '[P] PUSH / IN', color: '#a855f7', x: width - 260 },
      { id: 'actionPop', label: '[O] POP / OUT', color: '#f43f5e', x: width - 190 },
      { id: 'actionPeek', label: '[K] PEEK / SRC', color: '#38bdf8', x: width - 120 },
      { id: 'interact', label: '[E] ACT', color: '#10b981', x: width - 50 }
    ];

    buttons.forEach(btn => {
      ctx.fillStyle = btn.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.shadowColor = btn.color;
      ctx.shadowBlur = 8;

      ctx.beginPath();
      ctx.arc(btn.x, btnY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.font = 'bold 9px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(btn.label, btn.x, btnY + 3);
    });

    ctx.restore();
  }

  public static handleTouchStart(
    touchX: number,
    touchY: number,
    width: number,
    height: number,
    inputMgr: InputManager,
    onMapClick: () => void,
    onMuteClick: () => void
  ): boolean {
    // Check Top HUD clicks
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

    // Check Bottom-Right action buttons
    const btnY = height - 60;
    const buttons: { id: any; x: number }[] = [
      { id: 'actionPush', x: width - 260 },
      { id: 'actionPop', x: width - 190 },
      { id: 'actionPeek', x: width - 120 },
      { id: 'interact', x: width - 50 }
    ];

    for (const btn of buttons) {
      if (Math.hypot(touchX - btn.x, touchY - btnY) <= 30) {
        inputMgr.triggerAction(btn.id);
        return true;
      }
    }

    // Left half of screen initiates joystick
    if (touchX < width * 0.5 && touchY > 60) {
      inputMgr.touchStartJoystick(touchX, touchY);
      return true;
    }

    return false;
  }
}
