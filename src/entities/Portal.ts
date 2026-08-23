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

  // Unlock Animation State
  public isPlayingUnlockAnim = false;
  public unlockAnimTimer = 0;
  public readonly UNLOCK_DURATION = 3.0; // seconds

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

  public triggerUnlockAnimation(): void {
    this.isPlayingUnlockAnim = true;
    this.unlockAnimTimer = 0;
    this.isLocked = false;
    this.label = '🟢 RETURN TO HUB [UNLOCKED]';
  }

  public update(dt: number): void {
    this.animTimer += dt;

    if (this.isPlayingUnlockAnim) {
      this.unlockAnimTimer += dt;
      if (this.unlockAnimTimer >= this.UNLOCK_DURATION) {
        this.isPlayingUnlockAnim = false;
      }
    }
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

    // ==========================================
    // UNLOCK ANIMATION SPECIAL EFFECTS
    // ==========================================
    if (this.isPlayingUnlockAnim) {
      const progress = this.unlockAnimTimer / this.UNLOCK_DURATION;
      const t = this.unlockAnimTimer;

      // 1. Ascending Divine Light Pillar (Shooting Upward)
      if (t >= 0.4) {
        const pillarProgress = Math.min(1, (t - 0.4) / 0.8);
        const pillarAlpha = Math.sin(pillarProgress * Math.PI) * 0.85;
        const pillarWidth = 46 + Math.sin(t * 12) * 8;

        const beamGrad = ctx.createLinearGradient(0, 10, 0, -260);
        beamGrad.addColorStop(0, `rgba(255, 255, 255, ${pillarAlpha})`);
        beamGrad.addColorStop(0.2, `rgba(56, 189, 248, ${pillarAlpha * 0.9})`);
        beamGrad.addColorStop(0.6, `rgba(168, 85, 247, ${pillarAlpha * 0.5})`);
        beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.save();
        ctx.fillStyle = beamGrad;
        ctx.fillRect(-pillarWidth / 2, -260, pillarWidth, 270);
        ctx.restore();
      }

      // 2. Expanding Celestial Shockwave Rings
      if (t >= 0.3) {
        const wave1 = (t - 0.3) / 1.5;
        if (wave1 > 0 && wave1 <= 1) {
          ctx.save();
          ctx.strokeStyle = `rgba(255, 215, 0, ${1 - wave1})`;
          ctx.lineWidth = 4 * (1 - wave1) + 1;
          ctx.shadowColor = '#ffd700';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.ellipse(0, 8, 20 + wave1 * 90, (20 + wave1 * 90) * 0.48, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        const wave2 = (t - 0.6) / 1.5;
        if (wave2 > 0 && wave2 <= 1) {
          ctx.save();
          ctx.strokeStyle = `rgba(0, 242, 254, ${1 - wave2})`;
          ctx.lineWidth = 3 * (1 - wave2) + 1;
          ctx.shadowColor = '#00f2fe';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.ellipse(0, 8, 15 + wave2 * 110, (15 + wave2 * 110) * 0.48, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 3. Floating Celebration Badge
      if (t >= 0.5) {
        const badgeAlpha = Math.min(1, (t - 0.5) / 0.4);
        const floatY = -75 - Math.min(25, (t - 0.5) * 15);
        ctx.save();
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 14;
        ctx.font = 'bold 13px sans-serif';
        ctx.fillStyle = `rgba(255, 235, 59, ${badgeAlpha})`;
        ctx.textAlign = 'center';
        ctx.fillText('✨ UNLOCKED! ✨', 0, floatY);
        ctx.restore();
      }
    }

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
      const speedMult = this.isPlayingUnlockAnim ? 4.5 : 2;

      for (let i = 0; i < swirlCount; i++) {
        const angle = this.animTimer * speedMult + (i * Math.PI * 2) / swirlCount;
        const scale = 0.8 + Math.sin(this.animTimer * 3 + i) * 0.15;
        const ringColor = i % 2 === 0 ? this.color : '#00e5ff';

        ctx.strokeStyle = ringColor;
        ctx.shadowColor = ringColor;
        ctx.shadowBlur = this.isPlayingUnlockAnim ? 25 : 15;
        ctx.lineWidth = this.isPlayingUnlockAnim ? 3.5 : 2.5;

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
      const corePulse = 0.8 + Math.sin(this.animTimer * (this.isPlayingUnlockAnim ? 9 : 5)) * 0.2;
      const grad = ctx.createRadialGradient(0, -10, 2, 0, -10, this.radius * 0.8);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, this.isPlayingUnlockAnim ? '#ffd700' : this.color);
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
        ctx.fillText('⛔ Complete All Chamber Missions to Unlock', 0, -58);
      } else {
        ctx.fillStyle = '#38bdf8';
        ctx.fillText('⚡ Press [E] / Tap to RETURN TO HUB', 0, -58);
      }
    }

    ctx.restore();
  }
}
