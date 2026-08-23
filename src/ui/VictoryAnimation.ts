import { SoundFX } from '../systems/SoundFX';
import { Player } from '../entities/Player';

export interface Firework {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  color: string;
  exploded: boolean;
  particles: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    alpha: number;
    size: number;
    life: number;
    maxLife: number;
  }[];
}

export interface Confetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  w: number;
  h: number;
  color: string;
}

export class VictoryAnimation {
  private active = false;
  private animTimer = 0;
  private fireworks: Firework[] = [];
  private confetti: Confetti[] = [];
  private nextFireworkTime = 0;

  constructor() {
    this.initConfetti();
  }

  public isActive(): boolean {
    return this.active;
  }

  public open(): void {
    this.active = true;
    this.animTimer = 0;
    this.fireworks = [];
    this.nextFireworkTime = 0.2;
    this.initConfetti();
    SoundFX.playGrandVictory();
  }

  public close(): void {
    this.active = false;
  }

  private initConfetti(): void {
    this.confetti = [];
    const colors = ['#ffd700', '#facc15', '#a855f7', '#c084fc', '#06b6d4', '#38bdf8', '#10b981', '#f43f5e'];
    for (let i = 0; i < 90; i++) {
      this.confetti.push({
        x: Math.random() * 1000,
        y: Math.random() * -650,
        vx: (Math.random() - 0.5) * 60,
        vy: Math.random() * 80 + 70,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        w: Math.random() * 8 + 6,
        h: Math.random() * 5 + 4,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  private spawnFirework(): void {
    const colors = ['#ffd700', '#a855f7', '#00ffff', '#f43f5e', '#10b981', '#fbbf24'];
    const startX = Math.random() * 800 + 100;
    const targetY = Math.random() * 220 + 80;
    this.fireworks.push({
      x: startX,
      y: 650,
      targetY,
      vx: (Math.random() - 0.5) * 40,
      vy: -Math.random() * 200 - 320,
      color: colors[Math.floor(Math.random() * colors.length)],
      exploded: false,
      particles: []
    });
  }

  public update(dt: number): void {
    if (!this.active) return;
    this.animTimer += dt;

    // Confetti Physics
    for (const c of this.confetti) {
      c.x += c.vx * dt + Math.sin(this.animTimer * 3 + c.y) * 0.5;
      c.y += c.vy * dt;
      c.rotation += c.vRot * dt;
      if (c.y > 680) {
        c.y = -20;
        c.x = Math.random() * 1000;
      }
    }

    // Fireworks Spawner
    this.nextFireworkTime -= dt;
    if (this.nextFireworkTime <= 0) {
      this.spawnFirework();
      this.nextFireworkTime = Math.random() * 0.45 + 0.35;
    }

    // Fireworks Physics
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      if (!fw.exploded) {
        fw.x += fw.vx * dt;
        fw.y += fw.vy * dt;
        if (fw.y <= fw.targetY || fw.vy >= 0) {
          fw.exploded = true;
          // Spawn explosion spark particles
          for (let j = 0; j < 40; j++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 180 + 40;
            fw.particles.push({
              x: fw.x,
              y: fw.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              color: fw.color,
              alpha: 1,
              size: Math.random() * 3.5 + 1.5,
              life: 0,
              maxLife: Math.random() * 0.7 + 0.6
            });
          }
        }
      } else {
        // Update explosion particles
        let hasAlive = false;
        for (const p of fw.particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 120 * dt; // gravity
          p.life += dt;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
          if (p.life < p.maxLife) hasAlive = true;
        }
        if (!hasAlive) {
          this.fireworks.splice(i, 1);
        }
      }
    }
  }

  public handleClick(
    clickX: number,
    clickY: number,
    width: number,
    height: number,
    onReturnToHub: () => void,
    onResetGame: () => void
  ): boolean {
    if (!this.active) return false;

    const centerX = width / 2;
    const btnY = height - 85;

    // Return to Hub button
    if (clickX >= centerX - 220 && clickX <= centerX - 20 && clickY >= btnY && clickY <= btnY + 50) {
      this.close();
      onReturnToHub();
      return true;
    }

    // Reset Game button
    if (clickX >= centerX + 20 && clickX <= centerX + 220 && clickY >= btnY && clickY <= btnY + 50) {
      this.close();
      onResetGame();
      return true;
    }

    // Default close on click
    this.close();
    onReturnToHub();
    return true;
  }

  public handleKeyDown(code: string, onReturnToHub: () => void): boolean {
    if (!this.active) return false;
    if (code === 'Enter' || code === 'Space' || code === 'KeyE' || code === 'Escape') {
      this.close();
      onReturnToHub();
      return true;
    }
    return false;
  }

  public render(ctx: CanvasRenderingContext2D, player: Player, width: number, height: number): void {
    if (!this.active) return;

    ctx.save();

    // 1. Dark Backdrop Overlay with Golden Royal Nebula
    ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;

    // Golden Radiant Center Beam
    const haloGrad = ctx.createRadialGradient(centerX, centerY - 20, 20, centerX, centerY - 20, 360);
    haloGrad.addColorStop(0, 'rgba(253, 224, 71, 0.35)');
    haloGrad.addColorStop(0.3, 'rgba(168, 85, 247, 0.2)');
    haloGrad.addColorStop(0.7, 'rgba(6, 182, 212, 0.08)');
    haloGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY - 20, 360, 0, Math.PI * 2);
    ctx.fill();

    // 2. Render Fireworks
    for (const fw of this.fireworks) {
      if (!fw.exploded) {
        ctx.fillStyle = fw.color;
        ctx.shadowColor = fw.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        for (const p of fw.particles) {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1.0;
    ctx.shadowBlur = 0;

    // 3. Render Floating Confetti
    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rotation);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    // 4. Modal Container Frame (Royal Gold Frame)
    const frameW = Math.min(width - 50, 780);
    const frameH = Math.min(height - 50, 560);
    const frameX = centerX - frameW / 2;
    const frameY = centerY - frameH / 2 - 10;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 20;
    ctx.strokeRect(frameX, frameY, frameW, frameH);
    ctx.fillRect(frameX, frameY, frameW, frameH);
    ctx.shadowBlur = 0;

    // Gold Corner Ornaments
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(frameX, frameY, 18, 4);
    ctx.fillRect(frameX, frameY, 4, 18);
    ctx.fillRect(frameX + frameW - 18, frameY, 18, 4);
    ctx.fillRect(frameX + frameW - 4, frameY, 4, 18);
    ctx.fillRect(frameX, frameY + frameH - 4, 18, 4);
    ctx.fillRect(frameX, frameY + frameH - 18, 4, 18);
    ctx.fillRect(frameX + frameW - 18, frameY + frameH - 4, 18, 4);
    ctx.fillRect(frameX + frameW - 4, frameY + frameH - 18, 4, 18);

    // 5. Crown & Victory Title
    const titleY = frameY + 50;
    const titlePulse = Math.sin(this.animTimer * 4) * 3;

    ctx.font = '900 32px "Outfit", Arial, sans-serif';
    ctx.textAlign = 'center';

    // 3D Drop Shadow
    ctx.fillStyle = '#451a03';
    ctx.fillText('👑 GRAND VICTORY! 👑', centerX + 2, titleY + 2 + titlePulse);

    // Gradient Fill
    const goldGrad = ctx.createLinearGradient(centerX - 200, titleY, centerX + 200, titleY);
    goldGrad.addColorStop(0, '#fef08a');
    goldGrad.addColorStop(0.4, '#f59e0b');
    goldGrad.addColorStop(0.7, '#fbbf24');
    goldGrad.addColorStop(1, '#fef08a');
    ctx.fillStyle = goldGrad;
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 18;
    ctx.fillText('👑 GRAND VICTORY! 👑', centerX, titleY + titlePulse);
    ctx.shadowBlur = 0;

    // Subtitle
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('◆ DATA STRUCTURE REALM FULLY RESTORED ◆', centerX, titleY + 30);

    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('Congratulations! You have mastered all 6 fundamental Data Structure trials!', centerX, titleY + 50);

    // 6. Restored Matrix Crystal & Hero Preview
    const heroY = titleY + 120;

    // Restored Core Crystal (Floating & Spinning)
    ctx.save();
    ctx.translate(centerX, heroY - 30);
    ctx.rotate(this.animTimer * 1.5);
    ctx.fillStyle = '#f43f5e';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 25;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(16, 0);
    ctx.lineTo(0, 22);
    ctx.lineTo(-16, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();

    // 7. All 6 Mastered Chamber Badges
    const badgeW = 105;
    const badgeH = 75;
    const startBX = centerX - 330;
    const badgeY = heroY + 35;

    const chambers = [
      { num: 'LV.1', name: 'STACK', sub: 'LIFO Monolith', color: '#a855f7' },
      { num: 'LV.2', name: 'QUEUE', sub: 'FIFO Conduit', color: '#06b6d4' },
      { num: 'LV.3', name: 'LINKED LIST', sub: 'Node Chains', color: '#10b981' },
      { num: 'LV.4', name: 'BST TREE', sub: 'Binary Search', color: '#eab308' },
      { num: 'LV.5', name: 'GRAPH NET', sub: 'BFS/DFS Web', color: '#ec4899' },
      { num: 'LV.6', name: 'DATA CORE', sub: 'Matrix Boss', color: '#ef4444' }
    ];

    chambers.forEach((ch, idx) => {
      const bx = startBX + idx * (badgeW + 6);

      ctx.save();
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.strokeStyle = ch.color;
      ctx.lineWidth = 2;
      ctx.shadowColor = ch.color;
      ctx.shadowBlur = 8;
      ctx.strokeRect(bx, badgeY, badgeW, badgeH);
      ctx.fillRect(bx, badgeY, badgeW, badgeH);
      ctx.shadowBlur = 0;

      // Level Num
      ctx.font = 'bold 10px monospace';
      ctx.fillStyle = ch.color;
      ctx.textAlign = 'center';
      ctx.fillText(ch.num, bx + badgeW / 2, badgeY + 16);

      // Name
      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(ch.name, bx + badgeW / 2, badgeY + 32);

      // Sub
      ctx.font = '8px sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(ch.sub, bx + badgeW / 2, badgeY + 46);

      // 3 Stars
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('★★★', bx + badgeW / 2, badgeY + 64);
      ctx.restore();
    });

    // 8. Player Title & Rewards Summary Banner
    const statsY = badgeY + 105;
    ctx.fillStyle = 'rgba(234, 179, 8, 0.12)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.strokeRect(centerX - 330, statsY, 660, 48);
    ctx.fillRect(centerX - 330, statsY, 660, 48);

    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 HONORARY TITLE: GRAND ARCHMAGE OF DATA STRUCTURES 🏆', centerX, statsY + 20);

    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(
      `Hero: ${player.name}  •  Level: ${player.level}  •  🪙 ${player.coins} Coins  •  💎 ${player.gems} Gems  •  100% Completed`,
      centerX,
      statsY + 38
    );

    // 9. Action Buttons
    const btnW = 200;
    const btnH = 46;
    const btnY = statsY + 68;

    // Return to Nexus Hub Button
    const hubBtnX = centerX - btnW - 12;
    const hubGrad = ctx.createLinearGradient(hubBtnX, btnY, hubBtnX + btnW, btnY + btnH);
    hubGrad.addColorStop(0, '#7e22ce');
    hubGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = hubGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.fillRect(hubBtnX, btnY, btnW, btnH);
    ctx.strokeRect(hubBtnX, btnY, btnW, btnH);

    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('🏰 RETURN TO HUB', hubBtnX + btnW / 2, btnY + 28);

    // New Game / Reset Button
    const resetBtnX = centerX + 12;
    const resetGrad = ctx.createLinearGradient(resetBtnX, btnY, resetBtnX + btnW, btnY + btnH);
    resetGrad.addColorStop(0, '#b91c1c');
    resetGrad.addColorStop(1, '#c026d3');
    ctx.fillStyle = resetGrad;
    ctx.fillRect(resetBtnX, btnY, btnW, btnH);
    ctx.strokeRect(resetBtnX, btnY, btnW, btnH);

    ctx.fillStyle = '#ffffff';
    ctx.fillText('🔄 PLAY AGAIN (RESET)', resetBtnX + btnW / 2, btnY + 28);

    ctx.restore();
  }
}
