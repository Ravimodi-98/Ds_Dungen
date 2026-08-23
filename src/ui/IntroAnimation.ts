import { SoundFX } from '../systems/SoundFX';

export interface IntroParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  char?: string;
  life: number;
  maxLife: number;
}

export interface ConstellationNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  label: string;
}

export class IntroAnimation {
  private active = true;
  private animTimer = 0;
  private transitionTimer = 0;
  private isTransitioning = false;
  private particles: IntroParticle[] = [];
  private constellationNodes: ConstellationNode[] = [];
  private startButtonBounds = { x: 0, y: 0, w: 320, h: 56 };

  // Shimmer & Shockwave
  private shockwaveRadius = 0;
  private shockwaveMaxRadius = 1200;

  constructor() {
    this.initParticles();
    this.initConstellation();
  }

  public isActive(): boolean {
    return this.active;
  }

  public open(): void {
    this.active = true;
    this.isTransitioning = false;
    this.transitionTimer = 0;
    this.shockwaveRadius = 0;
  }

  private initParticles(): void {
    const chars = ['0', '1', 'λ', 'Ω', 'Σ', 'O(1)', 'O(log n)', 'O(n)', 'O(V+E)', 'BST', 'LIFO', 'FIFO', 'ptr', '&node'];
    const colors = ['#38bdf8', '#a855f7', '#f43f5e', '#10b981', '#fbbf24', '#c084fc'];

    for (let i = 0; i < 70; i++) {
      this.particles.push({
        x: Math.random() * 1000,
        y: Math.random() * 650,
        vx: (Math.random() - 0.5) * 20,
        vy: -Math.random() * 35 - 10,
        size: Math.random() * 3 + 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.7 + 0.2,
        char: Math.random() < 0.4 ? chars[Math.floor(Math.random() * chars.length)] : undefined,
        life: Math.random() * 10,
        maxLife: 10
      });
    }
  }

  private initConstellation(): void {
    const nodes = [
      { label: 'STACK', color: '#a855f7' },
      { label: 'QUEUE', color: '#06b6d4' },
      { label: 'LIST', color: '#10b981' },
      { label: 'BST', color: '#eab308' },
      { label: 'GRAPH', color: '#ec4899' },
      { label: 'CORE', color: '#ef4444' },
      { label: 'HEAP', color: '#8b5cf6' },
      { label: 'HASH', color: '#38bdf8' }
    ];

    nodes.forEach(n => {
      this.constellationNodes.push({
        x: Math.random() * 900 + 50,
        y: Math.random() * 550 + 50,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15,
        radius: Math.random() * 4 + 4,
        color: n.color,
        label: n.label
      });
    });
  }

  public update(dt: number, onStartGame: () => void): void {
    if (!this.active) return;
    this.animTimer += dt;

    // Update Particles
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life += dt;
      if (p.y < -30) {
        p.y = 670;
        p.x = Math.random() * 1000;
      }
      if (p.x < 0) p.x = 1000;
      if (p.x > 1000) p.x = 0;
    }

    // Update Constellation Nodes
    for (const node of this.constellationNodes) {
      node.x += node.vx * dt;
      node.y += node.vy * dt;
      if (node.x < 40 || node.x > 960) node.vx *= -1;
      if (node.y < 40 || node.y > 610) node.vy *= -1;
    }

    // Handle Transition Warp
    if (this.isTransitioning) {
      this.transitionTimer += dt;
      this.shockwaveRadius += dt * 1400;

      if (this.transitionTimer >= 0.75) {
        this.active = false;
        this.isTransitioning = false;
        onStartGame();
      }
    }
  }

  public triggerStart(): void {
    if (this.isTransitioning || !this.active) return;
    this.isTransitioning = true;
    this.transitionTimer = 0;
    this.shockwaveRadius = 10;
    SoundFX.playGameStart();

    // Spawn burst particles
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 350 + 100;
      this.particles.push({
        x: 500,
        y: 325,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 5 + 3,
        color: i % 2 === 0 ? '#ffd700' : '#00ffff',
        alpha: 1,
        life: 0,
        maxLife: 1.5
      });
    }
  }

  public handleClick(x: number, y: number): boolean {
    if (!this.active) return false;
    // Any click on the screen starts the game, or specifically button
    this.triggerStart();
    return true;
  }

  public handleKeyDown(code: string): boolean {
    if (!this.active) return false;
    if (
      code === 'Enter' ||
      code === 'Space' ||
      code === 'KeyE' ||
      code === 'KeyP' ||
      code === 'KeyO' ||
      code === 'KeyK'
    ) {
      this.triggerStart();
      return true;
    }
    return false;
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    if (!this.active) return;

    ctx.save();

    // 1. Deep Space Cyber Dungeon Backdrop
    const bgGrad = ctx.createRadialGradient(
      width / 2,
      height / 2,
      50,
      width / 2,
      height / 2,
      width * 0.75
    );
    bgGrad.addColorStop(0, '#110c2a');
    bgGrad.addColorStop(0.5, '#090d1f');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Animated Matrix Grid Floor (Perspective 3D Lines)
    ctx.save();
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.08)';
    ctx.lineWidth = 1;
    const gridOffset = (this.animTimer * 25) % 40;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = gridOffset; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Constellation Links & Pulses
    ctx.save();
    for (let i = 0; i < this.constellationNodes.length; i++) {
      for (let j = i + 1; j < this.constellationNodes.length; j++) {
        const n1 = this.constellationNodes[i];
        const n2 = this.constellationNodes[j];
        const dist = Math.hypot(n1.x - n2.x, n1.y - n2.y);
        if (dist < 220) {
          const alpha = (1 - dist / 220) * 0.25;
          ctx.strokeStyle = `rgba(147, 51, 234, ${alpha})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(n1.x, n1.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.stroke();

          // Travelling data packet along constellation edge
          const packetProgress = (this.animTimer * 0.4 + (i + j) * 0.15) % 1;
          const px = n1.x + (n2.x - n1.x) * packetProgress;
          const py = n1.y + (n2.y - n1.y) * packetProgress;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Draw Constellation Nodes
    for (const node of this.constellationNodes) {
      ctx.fillStyle = node.color;
      ctx.shadowColor = node.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.textAlign = 'center';
      ctx.fillText(node.label, node.x, node.y + node.radius + 10);
    }
    ctx.restore();

    // 4. Floating Particles & Matrix Glyphs
    ctx.save();
    for (const p of this.particles) {
      if (p.char) {
        ctx.font = 'bold 11px monospace';
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillText(p.char, p.x, p.y);
      } else {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1.0;
    ctx.restore();

    // 5. Central Hero Portal Sanctuary
    const centerX = width / 2;
    const centerY = height / 2 - 25;

    // Ambient Swirling Vortex Glow
    const portalGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, 160);
    portalGrad.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
    portalGrad.addColorStop(0.4, 'rgba(6, 182, 212, 0.25)');
    portalGrad.addColorStop(0.8, 'rgba(234, 179, 8, 0.08)');
    portalGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = portalGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 160, 0, Math.PI * 2);
    ctx.fill();

    // Outer Rotating Rune Ring
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(this.animTimer * 0.4);
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 8, 4, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 115, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner Counter-Rotating Golden Ring
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(-this.animTimer * 0.6);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 12, 16, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 85, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 6. Central Hero Knight Character Avatar
    ctx.save();
    ctx.translate(centerX, centerY);
    const heroBob = Math.sin(this.animTimer * 3) * 4;

    // Hero Aura Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.ellipse(0, 24, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Knight Cloak (Fluttering)
    ctx.fillStyle = '#2e1065';
    ctx.beginPath();
    ctx.moveTo(-12, -4 + heroBob);
    ctx.lineTo(12, -4 + heroBob);
    ctx.lineTo(16 + Math.sin(this.animTimer * 4) * 3, 20 + heroBob);
    ctx.lineTo(-16 - Math.sin(this.animTimer * 4) * 3, 20 + heroBob);
    ctx.closePath();
    ctx.fill();

    // Knight Body Armor
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-11, -12 + heroBob, 22, 22);

    // Cyan Chestplate Arcane Crystal
    ctx.fillStyle = '#06b6d4';
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 12;
    ctx.fillRect(-3, -8 + heroBob, 6, 14);
    ctx.shadowBlur = 0;

    // Gold Pauldrons
    ctx.fillStyle = '#eab308';
    ctx.fillRect(-15, -14 + heroBob, 6, 8);
    ctx.fillRect(9, -14 + heroBob, 6, 8);

    // Knight Helmet
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(0, -22 + heroBob, 11, 0, Math.PI * 2);
    ctx.fill();

    // Helmet Plume
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.moveTo(0, -34 + heroBob);
    ctx.lineTo(-6, -26 + heroBob);
    ctx.lineTo(6, -26 + heroBob);
    ctx.closePath();
    ctx.fill();

    // Glowing Visor
    ctx.fillStyle = '#00ffff';
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 12;
    ctx.fillRect(-6, -24 + heroBob, 12, 4);
    ctx.shadowBlur = 0;

    // Radiant Crystal Sword
    const swordX = 18;
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(swordX - 1, -14 + heroBob, 3, 24);
    // Blade
    ctx.fillStyle = '#a855f7';
    ctx.shadowColor = '#c084fc';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.moveTo(swordX, -30 + heroBob);
    ctx.lineTo(swordX - 5, -14 + heroBob);
    ctx.lineTo(swordX + 5, -14 + heroBob);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();

    // 7. Floating Chamber Preview Badges
    const chambers = [
      { title: 'LIFO STACK', color: '#a855f7', angle: 0 },
      { title: 'FIFO QUEUE', color: '#06b6d4', angle: 1.25 },
      { title: 'LINKED LIST', color: '#10b981', angle: 2.5 },
      { title: 'BST TREE', color: '#eab308', angle: 3.75 },
      { title: 'GRAPH NET', color: '#ec4899', angle: 5.0 }
    ];

    chambers.forEach((ch, idx) => {
      const orbitAngle = this.animTimer * 0.35 + ch.angle;
      const orbitR = 190 + Math.sin(this.animTimer * 2 + idx) * 8;
      const bx = centerX + Math.cos(orbitAngle) * (orbitR * 1.35);
      const by = centerY + Math.sin(orbitAngle) * (orbitR * 0.75);

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.strokeStyle = ch.color;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = ch.color;
      ctx.shadowBlur = 8;
      const badgeW = 90;
      const badgeH = 22;
      ctx.strokeRect(bx - badgeW / 2, by - badgeH / 2, badgeW, badgeH);
      ctx.fillRect(bx - badgeW / 2, by - badgeH / 2, badgeW, badgeH);
      ctx.shadowBlur = 0;

      ctx.font = 'bold 9px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(ch.title, bx, by + 3);
      ctx.restore();
    });

    // 8. Epic Title Banner (Top)
    const titleY = 85;
    const titleBob = Math.sin(this.animTimer * 2) * 3;

    // Glowing Title Backplate Banner
    ctx.save();
    ctx.fillStyle = 'rgba(3, 7, 18, 0.7)';
    ctx.strokeStyle = 'rgba(234, 179, 8, 0.3)';
    ctx.lineWidth = 1;
    ctx.fillRect(centerX - 280, titleY - 50 + titleBob, 560, 80);
    ctx.strokeRect(centerX - 280, titleY - 50 + titleBob, 560, 80);

    // Decorative Gold Trim Corners
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(centerX - 280, titleY - 50 + titleBob, 12, 3);
    ctx.fillRect(centerX - 280, titleY - 50 + titleBob, 3, 12);
    ctx.fillRect(centerX + 268, titleY - 50 + titleBob, 12, 3);
    ctx.fillRect(centerX + 277, titleY - 50 + titleBob, 3, 12);
    ctx.fillRect(centerX - 280, titleY + 27 + titleBob, 12, 3);
    ctx.fillRect(centerX - 280, titleY + 18 + titleBob, 3, 12);
    ctx.fillRect(centerX + 268, titleY + 27 + titleBob, 12, 3);
    ctx.fillRect(centerX + 277, titleY + 18 + titleBob, 3, 12);

    // Main Logo Text: DS DUNGEON
    ctx.font = '900 38px "Outfit", "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';

    // 3D Shadow Layers
    ctx.fillStyle = '#1e1b4b';
    ctx.fillText('⚔️ DS DUNGEON ⚔️', centerX + 3, titleY - 6 + titleBob + 3);

    // Gradient Fill
    const titleGrad = ctx.createLinearGradient(
      centerX - 180,
      titleY - 30,
      centerX + 180,
      titleY + 10
    );
    titleGrad.addColorStop(0, '#fef08a');
    titleGrad.addColorStop(0.3, '#f59e0b');
    titleGrad.addColorStop(0.6, '#ec4899');
    titleGrad.addColorStop(1, '#a855f7');

    ctx.fillStyle = titleGrad;
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 18;
    ctx.fillText('⚔️ DS DUNGEON ⚔️', centerX, titleY - 6 + titleBob);
    ctx.shadowBlur = 0;

    // Subtitle Tagline
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 8;
    ctx.fillText(
      '◆ DATA STRUCTURES ADVENTURE ◆ MASTER THE MATRIX ◆',
      centerX,
      titleY + 18 + titleBob
    );
    ctx.shadowBlur = 0;
    ctx.restore();

    // 9. Interactive "ENTER THE DUNGEON" Call to Action Button
    const btnW = 340;
    const btnH = 58;
    const btnX = centerX - btnW / 2;
    const btnY = height - 120;
    this.startButtonBounds = { x: btnX, y: btnY, w: btnW, h: btnH };

    const pulse = Math.sin(this.animTimer * 5) * 0.15 + 0.85;

    ctx.save();
    // Outer Glow Ring
    ctx.strokeStyle = `rgba(168, 85, 247, ${pulse})`;
    ctx.shadowColor = '#c084fc';
    ctx.shadowBlur = 20 * pulse;
    ctx.lineWidth = 3;
    ctx.strokeRect(btnX - 4, btnY - 4, btnW + 8, btnH + 8);
    ctx.shadowBlur = 0;

    // Button Background Gradient
    const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY + btnH);
    btnGrad.addColorStop(0, '#7e22ce');
    btnGrad.addColorStop(0.5, '#0284c7');
    btnGrad.addColorStop(1, '#059669');
    ctx.fillStyle = btnGrad;
    ctx.fillRect(btnX, btnY, btnW, btnH);

    // Inner Button Border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(btnX + 3, btnY + 3, btnW - 6, btnH - 6);

    // Button Shimmer Stripe
    const shimmerPos = ((this.animTimer * 200) % (btnW * 2)) - btnW;
    ctx.save();
    ctx.beginPath();
    ctx.rect(btnX, btnY, btnW, btnH);
    ctx.clip();
    const shimGrad = ctx.createLinearGradient(btnX + shimmerPos, btnY, btnX + shimmerPos + 60, btnY);
    shimGrad.addColorStop(0, 'transparent');
    shimGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
    shimGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = shimGrad;
    ctx.fillRect(btnX + shimmerPos, btnY, 60, btnH);
    ctx.restore();

    // Button Text
    ctx.font = '900 18px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 6;
    ctx.fillText('⚔️ ENTER THE DUNGEON ⚔️', centerX, btnY + 32);
    ctx.shadowBlur = 0;

    // Button Subtext / Controls prompt
    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('[ PRESS ENTER / SPACE OR TAP TO START ]', centerX, btnY + 48);

    // Footer Feature Badges
    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('🎮 WASD/Joystick Movement  •  [P][O][K] DS Operations  •  [E] Interact', centerX, height - 35);
    ctx.fillText('✦ 5 Chambers  ✦ Interactive Tree/Graph Visualizers  ✦ Boss Matrix', centerX, height - 18);

    ctx.restore();

    // 10. Warp Shockwave Effect (During Transition)
    if (this.isTransitioning) {
      const progress = this.transitionTimer / 0.75;
      ctx.save();

      // Expanding energy wave rings
      ctx.strokeStyle = `rgba(255, 255, 255, ${1 - progress})`;
      ctx.lineWidth = 15 * (1 - progress);
      ctx.beginPath();
      ctx.arc(centerX, centerY, this.shockwaveRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Golden outer wave
      ctx.strokeStyle = `rgba(253, 224, 71, ${0.8 * (1 - progress)})`;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(centerX, centerY, this.shockwaveRadius * 0.8, 0, Math.PI * 2);
      ctx.stroke();

      // Screen Flash Fade
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, (1 - progress * 1.5) * 0.4)})`;
      ctx.fillRect(0, 0, width, height);

      ctx.restore();
    }

    ctx.restore();
  }
}
