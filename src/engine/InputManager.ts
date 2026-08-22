export interface InputState {
  moveX: number; // -1 to 1
  moveY: number; // -1 to 1
  interact: boolean;
  actionPush: boolean;
  actionPop: boolean;
  actionPeek: boolean;
  actionCustom1: boolean;
  actionCustom2: boolean;
  toggleMap: boolean;
  pause: boolean;
}

export class InputManager {
  private static instance: InputManager;
  private state: InputState = {
    moveX: 0,
    moveY: 0,
    interact: false,
    actionPush: false,
    actionPop: false,
    actionPeek: false,
    actionCustom1: false,
    actionCustom2: false,
    toggleMap: false,
    pause: false
  };

  private keysDown: Set<string> = new Set();

  // Virtual Joystick state for mobile
  private joystickActive = false;
  private joystickStart = { x: 0, y: 0 };
  private joystickCurrent = { x: 0, y: 0 };
  private readonly maxJoystickRadius = 50;

  private constructor() {
    this.setupKeyboardListeners();
  }

  public static getInstance(): InputManager {
    if (!InputManager.instance) {
      InputManager.instance = new InputManager();
    }
    return InputManager.instance;
  }

  private setupKeyboardListeners(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('keydown', (e) => {
      this.keysDown.add(e.code);
      if (e.code === 'KeyP') this.state.actionPush = true;
      if (e.code === 'KeyO') this.state.actionPop = true;
      if (e.code === 'KeyK') this.state.actionPeek = true;
      if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') this.state.interact = true;
      if (e.code === 'KeyM') this.state.toggleMap = true;
      if (e.code === 'Escape') this.state.pause = true;
      if (e.code === 'KeyJ') this.state.actionCustom1 = true;
      if (e.code === 'KeyL') this.state.actionCustom2 = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.code);
      if (e.code === 'KeyP') this.state.actionPush = false;
      if (e.code === 'KeyO') this.state.actionPop = false;
      if (e.code === 'KeyK') this.state.actionPeek = false;
      if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') this.state.interact = false;
      if (e.code === 'KeyM') this.state.toggleMap = false;
      if (e.code === 'Escape') this.state.pause = false;
      if (e.code === 'KeyJ') this.state.actionCustom1 = false;
      if (e.code === 'KeyL') this.state.actionCustom2 = false;
    });
  }

  public update(): void {
    let x = 0;
    let y = 0;

    // Keyboard movement
    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) y -= 1;
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) y += 1;
    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) x -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) x += 1;

    // Normalize diagonal keyboard movement
    if (x !== 0 && y !== 0) {
      const len = Math.sqrt(x * x + y * y);
      x /= len;
      y /= len;
    }

    // Touch joystick takes priority if active
    if (this.joystickActive) {
      const dx = this.joystickCurrent.x - this.joystickStart.x;
      const dy = this.joystickCurrent.y - this.joystickStart.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 5) {
        const clampedDist = Math.min(dist, this.maxJoystickRadius);
        x = (dx / dist) * (clampedDist / this.maxJoystickRadius);
        y = (dy / dist) * (clampedDist / this.maxJoystickRadius);
      }
    }

    this.state.moveX = x;
    this.state.moveY = y;
  }

  public getState(): InputState {
    return this.state;
  }

  // Virtual Joystick touch handlers
  public touchStartJoystick(x: number, y: number): void {
    this.joystickActive = true;
    this.joystickStart = { x, y };
    this.joystickCurrent = { x, y };
  }

  public touchMoveJoystick(x: number, y: number): void {
    if (this.joystickActive) {
      this.joystickCurrent = { x, y };
    }
  }

  public touchEndJoystick(): void {
    this.joystickActive = false;
    this.joystickStart = { x: 0, y: 0 };
    this.joystickCurrent = { x: 0, y: 0 };
  }

  public triggerAction(action: keyof InputState): void {
    (this.state as any)[action] = true;
    setTimeout(() => {
      (this.state as any)[action] = false;
    }, 100);
  }

  public getJoystickVisual(): { active: boolean; startX: number; startY: number; currX: number; currY: number } {
    return {
      active: this.joystickActive,
      startX: this.joystickStart.x,
      startY: this.joystickStart.y,
      currX: this.joystickCurrent.x,
      currY: this.joystickCurrent.y
    };
  }
}
