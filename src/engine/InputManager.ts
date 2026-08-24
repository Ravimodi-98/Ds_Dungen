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

export interface DirectionState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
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

  // Touch Direction (Arrow Buttons / D-Pad)
  private directionPointers: Map<number, DirectionState> = new Map();
  private touchDirection: DirectionState = { up: false, down: false, left: false, right: false };
  private tapStepTimers: Record<keyof DirectionState, number> = { up: 0, down: 0, left: 0, right: 0 };

  // Active pressed visual state for action buttons
  private pressedActions: Set<string> = new Set();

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
      if (e.code === 'KeyL' || e.code === 'KeyC') this.state.actionCustom2 = true;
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
      if (e.code === 'KeyL' || e.code === 'KeyC') this.state.actionCustom2 = false;
    });
  }

  public update(dt: number = 0.016): void {
    let x = 0;
    let y = 0;

    // Decay tap step impulse timers
    let pulseUp = false;
    let pulseDown = false;
    let pulseLeft = false;
    let pulseRight = false;

    if (this.tapStepTimers.up > 0) {
      this.tapStepTimers.up -= dt;
      pulseUp = true;
    }
    if (this.tapStepTimers.down > 0) {
      this.tapStepTimers.down -= dt;
      pulseDown = true;
    }
    if (this.tapStepTimers.left > 0) {
      this.tapStepTimers.left -= dt;
      pulseLeft = true;
    }
    if (this.tapStepTimers.right > 0) {
      this.tapStepTimers.right -= dt;
      pulseRight = true;
    }

    // Aggregate touch directions from all active pointers + tap pulses
    let tUp = pulseUp;
    let tDown = pulseDown;
    let tLeft = pulseLeft;
    let tRight = pulseRight;

    for (const dir of this.directionPointers.values()) {
      if (dir.up) tUp = true;
      if (dir.down) tDown = true;
      if (dir.left) tLeft = true;
      if (dir.right) tRight = true;
    }

    this.touchDirection = { up: tUp, down: tDown, left: tLeft, right: tRight };

    // Movement calculation combining Keyboard + Touch Arrow Buttons
    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp') || tUp) y -= 1;
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown') || tDown) y += 1;
    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft') || tLeft) x -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight') || tRight) x += 1;

    // Normalize diagonal movement
    if (x !== 0 && y !== 0) {
      const len = Math.sqrt(x * x + y * y);
      x /= len;
      y /= len;
    }

    this.state.moveX = x;
    this.state.moveY = y;
  }

  public getState(): InputState {
    return this.state;
  }

  // Directional Arrow Buttons / D-Pad touch handlers
  public pressDirectionButton(dir: keyof DirectionState, pointerId: number): void {
    const dirState: DirectionState = { up: false, down: false, left: false, right: false };
    dirState[dir] = true;
    this.directionPointers.set(pointerId, dirState);
    // Instant step pulse of 0.16s (~28px step) on every click/tap
    this.tapStepTimers[dir] = 0.16;
    this.haptic(10);
  }

  public releaseDirectionButton(pointerId: number): void {
    this.directionPointers.delete(pointerId);
  }

  public setDirectionPointer(
    pointerId: number,
    up: boolean,
    down: boolean,
    left: boolean,
    right: boolean
  ): void {
    this.directionPointers.set(pointerId, { up, down, left, right });
    this.haptic(10);
  }

  public releaseDirectionPointer(pointerId: number): void {
    this.directionPointers.delete(pointerId);
  }

  public isDirectionPressed(dir: keyof DirectionState): boolean {
    return this.touchDirection[dir] || false;
  }

  public triggerAction(action: keyof InputState): void {
    (this.state as any)[action] = true;
    this.pressedActions.add(action);
    this.haptic(15);

    setTimeout(() => {
      (this.state as any)[action] = false;
      this.pressedActions.delete(action);
    }, 120);
  }

  public isActionPressed(action: string): boolean {
    return this.pressedActions.has(action);
  }

  public haptic(duration = 15): void {
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(duration);
      }
    } catch {
      // Ignored if vibration not supported
    }
  }
}

