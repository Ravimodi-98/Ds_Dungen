export class Chest {
  public x: number;
  public y: number;
  public isOpen = false;
  public animTimer = 0;
  public xpReward: number;
  public coinReward: number;
  public gemReward: number;

  constructor(x: number, y: number, xp = 50, coins = 50, gems = 5) {
    this.x = x;
    this.y = y;
    this.xpReward = xp;
    this.coinReward = coins;
    this.gemReward = gems;
  }

  public update(dt: number): void {
    this.animTimer += dt;
  }

  public isNear(playerX: number, playerY: number, threshold = 55): boolean {
    return Math.hypot(this.x - playerX, this.y - playerY) <= threshold;
  }

  public render(ctx: CanvasRenderingContext2D, offsetX: number, offsetY: number, isPlayerNear: boolean): void {
    const screenX = this.x - offsetX;
    const screenY = this.y - offsetY;

    ctx.save();
    ctx.translate(screenX, screenY);

    if (!this.isOpen) {
      // Chest Body (Rich Golden Dungeon Chest)
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-18, -10, 36, 24);

      // Gold Trimming
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.strokeRect(-18, -10, 36, 24);

      // Chest Lid (Curved)
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(0, -10, 18, Math.PI, 0);
      ctx.fill();
      ctx.stroke();

      // Keyhole / Jewel Lock (Glowing Ruby)
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, -4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Glow Pulse
      if (isPlayerNear) {
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 4;
        ctx.fillText('🎁 Press [E] / Tap to OPEN', 0, -32);
      }
    } else {
      // Open Chest with Gold Coins Overflow
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-18, -4, 36, 20);

      // Open Lid Tilted Up
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-18, -18, 36, 12);

      // Sparkling Gold & Gems
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(-6, -2, 5, 0, Math.PI * 2);
      ctx.arc(6, -2, 4, 0, Math.PI * 2);
      ctx.arc(0, -6, 4, 0, Math.PI * 2);
      ctx.fill();

      // Opened Banner
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#4ade80';
      ctx.fillText('✨ LOOT CLAIMED ✨', 0, -26);
    }

    ctx.restore();
  }
}
