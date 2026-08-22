import { SoundFX } from '../systems/SoundFX';

export type FacingDirection = 'down' | 'up' | 'left' | 'right';

export class Player {
  public x: number;
  public y: number;
  public width = 32;
  public height = 40;
  public speed = 180; // pixels per second
  public facing: FacingDirection = 'down';
  public isMoving = false;

  // Animation timers
  public animTimer = 0;
  public walkStepTimer = 0;

  // Stats
  public name = 'Code Knight';
  public hp = 100;
  public maxHp = 100;
  public level = 1;
  public xp = 0;
  public xpToNext = 100;
  public coins = 50;
  public gems = 5;

  constructor(x = 400, y = 300) {
    this.x = x;
    this.y = y;
  }

  public update(
    dt: number,
    moveX: number,
    moveY: number,
    bounds: { minX: number; minY: number; maxX: number; maxY: number },
    colliders: { x: number; y: number; w: number; h: number }[] = []
  ): void {
    this.animTimer += dt;
    this.isMoving = Math.abs(moveX) > 0.05 || Math.abs(moveY) > 0.05;

    if (this.isMoving) {
      if (Math.abs(moveX) > Math.abs(moveY)) {
        this.facing = moveX > 0 ? 'right' : 'left';
      } else {
        this.facing = moveY > 0 ? 'down' : 'up';
      }

      const nextX = this.x + moveX * this.speed * dt;
      const nextY = this.y + moveY * this.speed * dt;

      // Check bounds
      const halfW = this.width / 2;
      const halfH = this.height / 2;

      let canMoveX = nextX - halfW >= bounds.minX && nextX + halfW <= bounds.maxX;
      let canMoveY = nextY - halfH >= bounds.minY && nextY + halfH <= bounds.maxY;

      // Check collision with obstacles
      for (const col of colliders) {
        if (
          nextX + halfW > col.x &&
          nextX - halfW < col.x + col.w &&
          this.y + halfH > col.y &&
          this.y - halfH < col.y + col.h
        ) {
          canMoveX = false;
        }
        if (
          this.x + halfW > col.x &&
          this.x - halfW < col.x + col.w &&
          nextY + halfH > col.y &&
          nextY - halfH < col.y + col.h
        ) {
          canMoveY = false;
        }
      }

      if (canMoveX) this.x = nextX;
      if (canMoveY) this.y = nextY;

      // Footstep sound cadence
      this.walkStepTimer += dt;
      if (this.walkStepTimer > 0.35) {
        SoundFX.playStep();
        this.walkStepTimer = 0;
      }
    } else {
      this.walkStepTimer = 0;
    }
  }

  public render(ctx: CanvasRenderingContext2D, offsetX: number, offsetY: number): void {
    const screenX = this.x - offsetX;
    const screenY = this.y - offsetY;

    ctx.save();
    ctx.translate(screenX, screenY);

    // 1. Character Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Walking bob offset
    const bob = this.isMoving ? Math.sin(this.animTimer * 12) * 2 : Math.sin(this.animTimer * 2) * 1;
    const legOffset = this.isMoving ? Math.sin(this.animTimer * 14) * 4 : 0;

    // 2. Cloak (Dark Purple/Navy with Gold Trim)
    ctx.fillStyle = '#2b1b54';
    ctx.beginPath();
    ctx.moveTo(-10, -4 + bob);
    ctx.lineTo(10, -4 + bob);
    ctx.lineTo(12 + (this.facing === 'left' ? 3 : -2), 15 + bob);
    ctx.lineTo(-12 + (this.facing === 'right' ? -3 : 2), 15 + bob);
    ctx.closePath();
    ctx.fill();

    // 3. Legs / Boots
    ctx.fillStyle = '#1c2436';
    ctx.fillRect(-8, 8 + legOffset, 6, 8);
    ctx.fillRect(2, 8 - legOffset, 6, 8);

    // 4. Knight Torso / Armor (Cyan / Steel Plate)
    ctx.fillStyle = '#2a3b5c';
    ctx.fillRect(-9, -10 + bob, 18, 18);

    // Armor trim & Breastplate Rune (Cyan Glow)
    ctx.fillStyle = '#00e5ff';
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 6;
    ctx.fillRect(-2, -6 + bob, 4, 10);
    ctx.shadowBlur = 0;

    // Gold shoulder pauldrons
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(-12, -12 + bob, 5, 6);
    ctx.fillRect(7, -12 + bob, 5, 6);

    // 5. Knight Helmet / Head
    ctx.fillStyle = '#3a4f78';
    ctx.beginPath();
    ctx.arc(0, -18 + bob, 9, 0, Math.PI * 2);
    ctx.fill();

    // Helmet Plume / Feather
    ctx.fillStyle = '#ff007f';
    ctx.beginPath();
    ctx.moveTo(0, -27 + bob);
    ctx.lineTo(-4, -22 + bob);
    ctx.lineTo(4, -22 + bob);
    ctx.closePath();
    ctx.fill();

    // Helmet Visor Eye Slit (Glowing Cyan)
    ctx.fillStyle = '#00ffff';
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 8;
    if (this.facing === 'down') {
      ctx.fillRect(-5, -19 + bob, 10, 3);
    } else if (this.facing === 'up') {
      // Back of helmet, subtle seam
      ctx.fillStyle = '#22304d';
      ctx.fillRect(-4, -19 + bob, 8, 2);
    } else if (this.facing === 'left') {
      ctx.fillRect(-7, -19 + bob, 7, 3);
    } else if (this.facing === 'right') {
      ctx.fillRect(0, -19 + bob, 7, 3);
    }
    ctx.shadowBlur = 0;

    // 6. Weapon / Magic Staff (Glowing Crystal Blade)
    const weaponX = this.facing === 'left' ? -15 : 15;
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(weaponX - 1, -12 + bob, 3, 20); // Hilt

    // Crystal Blade Tip
    ctx.fillStyle = '#a855f7';
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(weaponX, -22 + bob);
    ctx.lineTo(weaponX - 4, -12 + bob);
    ctx.lineTo(weaponX + 4, -12 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 7. Mini Player Name Tag Above Head
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 4;
    ctx.fillText(`Lv.${this.level} ${this.name}`, 0, -32 + bob);

    ctx.restore();
  }
}
