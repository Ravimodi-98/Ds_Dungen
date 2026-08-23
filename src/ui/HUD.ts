import { Player } from '../entities/Player';
import { Room } from '../dungeon/Room';
import { SoundFX } from '../systems/SoundFX';

export class HUD {
  public static render(
    ctx: CanvasRenderingContext2D,
    player: Player,
    activeRoom: Room,
    width: number,
    height: number
  ): void {
    ctx.save();

    // 1. Top HUD Bar Background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(0, 0, width, 52);
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 52);
    ctx.lineTo(width, 52);
    ctx.stroke();

    // 2. Room Title & Icon (Left Top)
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = activeRoom.themeColor;
    ctx.shadowColor = activeRoom.themeColor;
    ctx.shadowBlur = 8;
    ctx.fillText(`⚔️ ${activeRoom.name}`, 16, 24);
    ctx.shadowBlur = 0;

    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(activeRoom.description, 16, 42);

    // 3. Player Stats (HP & XP Bars) (Center/Right)
    const hpX = Math.min(width - 360, 520);

    // HP Bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(hpX, 10, 110, 14);
    const hpPercent = Math.max(0, Math.min(1, player.hp / player.maxHp));
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(hpX, 10, 110 * hpPercent, 14);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(hpX, 10, 110, 14);
    ctx.font = 'bold 9px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`HP ${player.hp}/${player.maxHp}`, hpX + 55, 21);

    // XP Bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(hpX, 30, 110, 14);
    const xpPercent = Math.max(0, Math.min(1, player.xp / player.xpToNext));
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(hpX, 30, 110 * xpPercent, 14);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(hpX, 30, 110, 14);
    ctx.font = 'bold 9px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`XP ${player.xp}/${player.xpToNext}`, hpX + 55, 41);

    // 4. Currency (Coins & Gems)
    ctx.textAlign = 'left';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`🪙 ${player.coins}`, width - 230, 24);

    ctx.fillStyle = '#f43f5e';
    ctx.fillText(`💎 ${player.gems}`, width - 230, 44);

    // 5. Action Buttons (Map & Sound)
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1.5;

    // Map Button
    ctx.fillRect(width - 150, 10, 65, 32);
    ctx.strokeRect(width - 150, 10, 65, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🗺️ MAP', width - 118, 30);

    // Mute Button
    ctx.fillStyle = '#334155';
    ctx.fillRect(width - 75, 10, 60, 32);
    ctx.strokeRect(width - 75, 10, 60, 32);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(SoundFX.isMuted() ? '🔇 MUTED' : '🔊 SFX', width - 45, 30);

    // 6. Mission Card / Objective Box (Top-Left under top bar to avoid D-Pad collision)
    const mission = activeRoom.getCurrentMission();
    if (mission && activeRoom.type !== 'hub') {
      const panelW = Math.min(380, width - 32);
      const panelH = 68;
      const panelX = 14;
      const panelY = 58;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1.5;
      ctx.fillRect(panelX, panelY, panelW, panelH);
      ctx.strokeRect(panelX, panelY, panelW, panelH);

      // Mission header & step
      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = '#fde047';
      ctx.textAlign = 'left';
      ctx.fillText(
        `📜 MISSION ${activeRoom.currentMissionIndex + 1}/${activeRoom.missions.length}: ${mission.title}`,
        panelX + 10,
        panelY + 18
      );

      // Instruction
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(mission.instruction, panelX + 10, panelY + 38);

      // Hint
      ctx.font = 'italic 10px sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`💡 ${mission.hint}`, panelX + 10, panelY + 56);
    }

    // 7. Feedback Notification Banner (Top Center)
    if (activeRoom.feedbackTimer > 0 && activeRoom.feedbackMessage) {
      const bannerW = Math.min(width - 32, 460);
      const bannerH = 38;
      const bannerX = width / 2 - bannerW / 2;
      const bannerY = mission && activeRoom.type !== 'hub' ? 134 : 60;

      ctx.fillStyle = activeRoom.feedbackSuccess ? 'rgba(16, 185, 129, 0.95)' : 'rgba(239, 68, 68, 0.95)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 10;
      ctx.fillRect(bannerX, bannerY, bannerW, bannerH);
      ctx.strokeRect(bannerX, bannerY, bannerW, bannerH);
      ctx.shadowBlur = 0;

      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(activeRoom.feedbackMessage, width / 2, bannerY + 24);
    }

    ctx.restore();
  }
}
