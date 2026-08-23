import { SoundFX } from '../systems/SoundFX';

export class Portal {
  public x: number;
  public y: number;
  public targetRoomId: string;
  public label: string;
  public color: string;
  public isLocked: boolean;
  public requiredLevel: number;
  public radius = 36;
  public animTimer = 0;

  constructor(
    x: number,
    y: number,
    targetRoomId: string,
    label: string,
    color = '#9333ea',
    isLocked = false,
    requiredLevel = 1
  ) {
    this.x = x;
    this.y = y;
    this.targetRoomId = targetRoomId;
    this.label = label;
    this.color = color;
    this.isLocked = isLocked;
    this.requiredLevel = requiredLevel;
  }

  public update(dt: number): void {
    this.animTimer += dt;
  }

  public isNear(playerX: number, playerY: number, threshold = 55): boolean {
    const dist = Math.hypot(this.x - playerX, this.y - playerY);
    return dist <= threshold;
  }

  public render(ctx: CanvasRenderingContext2D, offsetX: number, offsetY: number, isPlayerNear: boolean): void {
    const screenX = this.x - offsetX;
    const screenY = this.y - offsetY;

    ctx.save();
    ctx.translate(screenX, screenY);

    // Portal Stone Base / Ring
    ctx.strokeStyle = this.isLocked ? '#475569' : '#ffd700';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, 8, this.radius, this.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!this.isLocked) {
      // Swirling Portal Energy Rings
      const swirlCount = 4;
      for (let i = 0; i < swirlCount; i++) {
        const angle = this.animTimer * 2 + (i * Math.PI * 2) / swirlCount;
        const scale = 0.8 + Math.sin(this.animTimer * 3 + i) * 0.15;
        const ringColor = i % 2 === 0 ? this.color : '#00e5ff';

        ctx.strokeStyle = ringColor;
        ctx.shadowColor = ringColor;
        ctx.shadowBlur = 15;
        ctx.lineWidth = 2.5;

        ctx.beginPath();
        ctx.ellipse(
          Math.cos(angle) * 4,
          -10 + Math.sin(angle) * 4,
          this.radius * 0.65 * scale,
          this.radius * 0.9 * scale,
          angle * 0.2,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      // Center glowing vortex core
      const corePulse = 0.8 + Math.sin(this.animTimer * 5) * 0.2;
      const grad = ctx.createRadialGradient(0, -10, 2, 0, -10, this.radius * 0.8);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, this.color);
      grad.addColorStop(1, 'transparent');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -10, this.radius * 0.7 * corePulse, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Locked Gate / Runic Red Seal Barrier
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, -10, this.radius * 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Dark seal cross bars
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, -28);
      ctx.lineTo(18, 8);
      ctx.moveTo(18, -28);
      ctx.lineTo(-18, 8);
      ctx.stroke();

      // Pulsing Lock Icon
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔒', 0, -10);
    }

    // Portal Label & Prompt
    ctx.shadowBlur = 4;
    ctx.shadowColor = '#000000';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = this.isLocked ? '#94a3b8' : '#ffffff';
    ctx.fillText(this.label, 0, -44);

    if (isPlayerNear) {
      ctx.font = 'bold 11px sans-serif';
      if (this.isLocked) {
        ctx.fillStyle = '#f87171';
        ctx.fillText(`⛔ Complete Level ${this.requiredLevel - 1} to Unlock`, 0, -58);
      } else {
        ctx.fillStyle = '#38bdf8';
        ctx.fillText('⚡ Press [E] / Tap to ENTER', 0, -58);
      }
    }

    ctx.restore();
  }
}
