import { Altar } from '../entities/Altar';
import { Portal } from '../entities/Portal';
import { Chest } from '../entities/Chest';
import { Mission, DSRoomType } from '../missions/MissionTypes';

export interface Torch {
  x: number;
  y: number;
}

export class Room {
  public id: string;
  public name: string;
  public type: DSRoomType | 'hub';
  public width = 1000;
  public height = 650;
  public themeColor = '#9333ea';
  public description = '';

  public altars: Altar[] = [];
  public portals: Portal[] = [];
  public torches: Torch[] = [];
  public chest: Chest | null = null;
  public obstacles: { x: number; y: number; w: number; h: number }[] = [];

  // Room mission state
  public missions: Mission[] = [];
  public currentMissionIndex = 0;
  public isCleared = false;
  public stars = 0;

  // Visual feedback message banner
  public feedbackMessage = '';
  public feedbackSuccess = true;
  public feedbackTimer = 0;

  constructor(id: string, name: string, type: DSRoomType | 'hub', color = '#9333ea') {
    this.id = id;
    this.name = name;
    this.type = type;
    this.themeColor = color;
  }

  public getCurrentMission(): Mission | null {
    if (this.currentMissionIndex < this.missions.length) {
      return this.missions[this.currentMissionIndex];
    }
    return null;
  }

  public setFeedback(msg: string, success = true, duration = 3.0): void {
    this.feedbackMessage = msg;
    this.feedbackSuccess = success;
    this.feedbackTimer = duration;
  }

  public update(dt: number): void {
    this.altars.forEach(a => a.update(dt));
    this.portals.forEach(p => p.update(dt));
    if (this.chest) this.chest.update(dt);

    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= dt;
      if (this.feedbackTimer <= 0) {
        this.feedbackMessage = '';
      }
    }
  }

  public renderBackground(ctx: CanvasRenderingContext2D, offsetX: number, offsetY: number): void {
    const minScreenX = -offsetX;
    const minScreenY = -offsetY;

    // 1. Dark Dungeon Stone Floor Tilemap
    const tileSize = 50;
    const cols = Math.ceil(this.width / tileSize);
    const rows = Math.ceil(this.height / tileSize);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * tileSize + minScreenX;
        const y = r * tileSize + minScreenY;

        // Subtle stone pattern variation
        const hash = (c * 17 + r * 31) % 5;
        ctx.fillStyle = hash === 0 ? '#111827' : hash === 1 ? '#0f172a' : '#1e293b';
        ctx.fillRect(x, y, tileSize, tileSize);

        // Stone borders
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, tileSize, tileSize);
      }
    }

    // 2. Ancient Dungeon Walls & Gold Border Accents
    ctx.lineWidth = 8;
    ctx.strokeStyle = this.themeColor;
    ctx.shadowColor = this.themeColor;
    ctx.shadowBlur = 12;
    ctx.strokeRect(minScreenX + 10, minScreenY + 10, this.width - 20, this.height - 20);
    ctx.shadowBlur = 0;

    // Inner gold trim
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffd700';
    ctx.strokeRect(minScreenX + 16, minScreenY + 16, this.width - 32, this.height - 32);

    // 3. Obstacles (Pillars / Barriers)
    for (const obs of this.obstacles) {
      const ox = obs.x + minScreenX;
      const oy = obs.y + minScreenY;

      // Stone Pillar 3D Top-Down
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(ox, oy, obs.w, obs.h);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox, oy, obs.w, obs.h);

      // Pillar Runic Carving
      ctx.fillStyle = this.themeColor;
      ctx.fillRect(ox + 4, oy + 4, obs.w - 8, 4);
    }
  }

  public renderLighting(ctx: CanvasRenderingContext2D, offsetX: number, offsetY: number, animTime: number): void {
    // Torch Sconces with warm animated radial glow
    for (const t of this.torches) {
      const sx = t.x - offsetX;
      const sy = t.y - offsetY;

      // Sconce Bracket
      ctx.fillStyle = '#475569';
      ctx.fillRect(sx - 3, sy - 2, 6, 8);

      // Flame Glow
      const flicker = Math.sin(animTime * 15 + t.x) * 4 + Math.cos(animTime * 22 + t.y) * 3;
      const radius = 65 + flicker;

      const grad = ctx.createRadialGradient(sx, sy - 6, 4, sx, sy - 6, radius);
      grad.addColorStop(0, 'rgba(255, 180, 50, 0.45)');
      grad.addColorStop(0.4, 'rgba(255, 100, 0, 0.15)');
      grad.addColorStop(1, 'transparent');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy - 6, radius, 0, Math.PI * 2);
      ctx.fill();

      // Flame Core
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(sx, sy - 6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
