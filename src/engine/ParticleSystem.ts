export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  glow?: boolean;
}

export class ParticleSystem {
  private particles: Particle[] = [];

  public emit(
    x: number,
    y: number,
    count: number,
    color: string,
    speed = 50,
    size = 4,
    life = 0.6,
    glow = true
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (Math.random() * 0.7 + 0.3) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        color,
        size: Math.random() * size + 2,
        alpha: 1,
        life: life * (Math.random() * 0.5 + 0.75),
        maxLife: life,
        glow
      });
    }
  }

  public emitTorch(x: number, y: number): void {
    // Upward flame spark
    if (Math.random() < 0.3) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y - 4,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 25 - 15,
        color: Math.random() > 0.4 ? '#ff9900' : '#ff4400',
        size: Math.random() * 3 + 2,
        alpha: 0.9,
        life: 0.4 + Math.random() * 0.2,
        maxLife: 0.6,
        glow: true
      });
    }
  }

  public emitPortalSwirl(x: number, y: number, color: string): void {
    if (Math.random() < 0.4) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 25 + Math.random() * 15;
      this.particles.push({
        x: x + Math.cos(angle) * radius,
        y: y + Math.sin(angle) * radius,
        vx: -Math.cos(angle) * 30 + (Math.random() - 0.5) * 10,
        vy: -Math.sin(angle) * 30 + (Math.random() - 0.5) * 10,
        color,
        size: Math.random() * 3 + 2,
        alpha: 0.8,
        life: 0.5,
        maxLife: 0.5,
        glow: true
      });
    }
  }

  public update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, offsetX: number, offsetY: number): void {
    ctx.save();
    for (const p of this.particles) {
      const screenX = p.x - offsetX;
      const screenY = p.y - offsetY;

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      if (p.glow) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      ctx.arc(screenX, screenY, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  public clear(): void {
    this.particles = [];
  }
}
