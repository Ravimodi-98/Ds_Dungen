import { DSOperationType } from '../missions/MissionTypes';

export class Altar {
  public x: number;
  public y: number;
  public operation: DSOperationType;
  public label: string;
  public keyHint: string;
  public color: string;
  public value?: any;
  public animTimer = 0;

  constructor(
    x: number,
    y: number,
    operation: DSOperationType,
    label: string,
    keyHint: string,
    color = '#00e5ff',
    value?: any
  ) {
    this.x = x;
    this.y = y;
    this.operation = operation;
    this.label = label;
    this.keyHint = keyHint;
    this.color = color;
    this.value = value;
  }

  public update(dt: number): void {
    this.animTimer += dt;
  }

  public isNear(playerX: number, playerY: number, threshold = 60): boolean {
    return Math.hypot(this.x - playerX, this.y - playerY) <= threshold;
  }

  public render(ctx: CanvasRenderingContext2D, offsetX: number, offsetY: number, isPlayerNear: boolean): void {
    const screenX = this.x - offsetX;
    const screenY = this.y - offsetY;

    ctx.save();
    ctx.translate(screenX, screenY);

    // Altar Stone Pedestal
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.fillRect(-22, 0, 44, 20);
    ctx.strokeRect(-22, 0, 44, 20);

    // Pedestal Gold / Runic Inlay
    ctx.fillStyle = this.color;
    ctx.fillRect(-18, 4, 36, 3);

    // Floating Crystal Runestone with levitation bob
    const bob = Math.sin(this.animTimer * 3) * 6;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = isPlayerNear ? 20 : 10;

    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(0, -28 + bob);
    ctx.lineTo(14, -14 + bob);
    ctx.lineTo(0, 0 + bob);
    ctx.lineTo(-14, -14 + bob);
    ctx.closePath();
    ctx.fill();

    // Inner glowing crystal facet
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -24 + bob);
    ctx.lineTo(6, -14 + bob);
    ctx.lineTo(0, -6 + bob);
    ctx.lineTo(-6, -14 + bob);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;

    // Altar Label & Key Hint
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(this.label, 0, 34);

    if (isPlayerNear) {
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 4;
      ctx.fillText(`⚡ [${this.keyHint}] / Tap`, 0, -36 + bob);
    }

    ctx.restore();
  }
}
