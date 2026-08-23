import { DungeonMap } from '../dungeon/DungeonMap';
import { SaveManager } from '../storage/SaveManager';
import { SoundFX } from '../systems/SoundFX';

export class MapModal {
  public static render(
    ctx: CanvasRenderingContext2D,
    dungeonMap: DungeonMap,
    width: number,
    height: number
  ): void {
    ctx.save();

    // Dark backdrop overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, width, height);

    // Modal Box (Gold trimmed fantasy scroll)
    const modalW = Math.min(width - 60, 680);
    const modalH = Math.min(height - 60, 480);
    const modalX = width / 2 - modalW / 2;
    const modalY = height / 2 - modalH / 2;

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 15;
    ctx.fillRect(modalX, modalY, modalW, modalH);
    ctx.strokeRect(modalX, modalY, modalW, modalH);
    ctx.shadowBlur = 0;

    // Title
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.fillText('🗺️ DUNGEON MAP & PROGRESSION', width / 2, modalY + 36);

    // Title / Intro Replay Button (Left)
    ctx.fillStyle = '#7c3aed';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.5;
    ctx.fillRect(modalX + 14, modalY + 12, 105, 26);
    ctx.strokeRect(modalX + 14, modalY + 12, 105, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎬 TITLE INTRO', modalX + 66, modalY + 29);

    // Reset Progress Button (Next to Intro)
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 1.5;
    ctx.fillRect(modalX + 125, modalY + 12, 85, 26);
    ctx.strokeRect(modalX + 125, modalY + 12, 85, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('🔄 RESET', modalX + 167, modalY + 29);

    // Close button (X)
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(modalX + modalW - 36, modalY + 12, 24, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('✕', modalX + modalW - 24, modalY + 28);

    // Map Nodes
    const saveData = SaveManager.getData();
    const rooms = dungeonMap.getAllRooms();

    const nodeCoords: Record<string, { x: number; y: number }> = {
      hub: { x: modalX + modalW / 2, y: modalY + modalH / 2 },
      stack: { x: modalX + modalW * 0.22, y: modalY + modalH * 0.32 },
      queue: { x: modalX + modalW * 0.22, y: modalY + modalH * 0.72 },
      linkedlist: { x: modalX + modalW * 0.5, y: modalY + modalH * 0.22 },
      bst: { x: modalX + modalW * 0.78, y: modalY + modalH * 0.32 },
      graph: { x: modalX + modalW * 0.78, y: modalY + modalH * 0.72 },
      boss: { x: modalX + modalW * 0.5, y: modalY + modalH * 0.82 }
    };

    // Draw connecting paths from Hub
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    const hubPos = nodeCoords['hub'];
    for (const [id, pos] of Object.entries(nodeCoords)) {
      if (id !== 'hub') {
        ctx.beginPath();
        ctx.moveTo(hubPos.x, hubPos.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      }
    }

    // Draw Room Nodes
    for (const room of rooms) {
      const pos = nodeCoords[room.id];
      if (!pos) continue;

      const isCurrent = dungeonMap.activeRoom.id === room.id;
      const isUnlocked = saveData.unlockedRooms.includes(room.id);
      const isCompleted = saveData.completedRooms.includes(room.id);
      const stars = saveData.roomStars[room.id] || 0;

      // Node Circle
      ctx.fillStyle = isUnlocked ? room.themeColor : '#1e293b';
      ctx.strokeStyle = isCurrent ? '#ffffff' : isUnlocked ? '#ffd700' : '#475569';
      ctx.lineWidth = isCurrent ? 4 : 2;

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Lock / Check / Current Indicator
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';

      if (!isUnlocked) {
        ctx.fillText('🔒', pos.x, pos.y);
      } else if (isCurrent) {
        ctx.fillText('📍', pos.x, pos.y);
      } else if (isCompleted) {
        ctx.fillText('✓', pos.x, pos.y);
      } else {
        ctx.fillText('⚡', pos.x, pos.y);
      }

      // Room Name
      ctx.font = 'bold 10px sans-serif';
      ctx.fillStyle = isUnlocked ? '#ffffff' : '#64748b';
      const levelLabels: Record<string, string> = {
        hub: 'NEXUS HUB',
        stack: 'LV.1 STACK',
        queue: 'LV.2 QUEUE',
        linkedlist: 'LV.3 LIST',
        bst: 'LV.4 BST',
        graph: 'LV.5 GRAPH',
        boss: 'LV.6 BOSS'
      };
      const label = levelLabels[room.id] || room.name;
      ctx.fillText(label, pos.x, pos.y + 36);

      // Star Ratings (★★★)
      if (isCompleted) {
        ctx.font = '9px sans-serif';
        ctx.fillStyle = '#fbbf24';
        const starStr = '★'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars));
        ctx.fillText(starStr, pos.x, pos.y + 48);
      }
    }

    // Legend
    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('📍 You are here  •  ✓ Cleared  •  🔒 Locked (Complete prior rooms)', width / 2, modalY + modalH - 18);

    ctx.restore();
  }

  public static handleClick(
    clickX: number,
    clickY: number,
    width: number,
    height: number,
    dungeonMap: DungeonMap,
    onClose: () => void,
    onReplayIntro?: () => void,
    onResetProgress?: () => void
  ): boolean {
    const modalW = Math.min(width - 60, 680);
    const modalH = Math.min(height - 60, 480);
    const modalX = width / 2 - modalW / 2;
    const modalY = height / 2 - modalH / 2;

    // Check Replay Intro / Main Menu Button
    if (clickX >= modalX + 14 && clickX <= modalX + 119 && clickY >= modalY + 12 && clickY <= modalY + 38) {
      if (dungeonMap.activeRoom.type !== 'hub') {
        const isCurrentRoomCleared = dungeonMap.activeRoom.isCleared || (SaveManager.getData().roomStars[dungeonMap.activeRoom.id] || 0) > 0;
        if (!isCurrentRoomCleared) {
          SoundFX.playError();
          dungeonMap.activeRoom.setFeedback('🔒 Locked! Complete all missions in this level to return to Main Menu / Hub!', false, 3.5);
          onClose();
          return true;
        }
      }
      onClose();
      if (onReplayIntro) onReplayIntro();
      return true;
    }

    // Check Reset Progress Button
    if (clickX >= modalX + 125 && clickX <= modalX + 210 && clickY >= modalY + 12 && clickY <= modalY + 38) {
      SaveManager.resetProgress();
      dungeonMap.refreshPortalLocks();
      dungeonMap.switchRoom('hub');
      SoundFX.playPop();
      dungeonMap.activeRoom.setFeedback('🔄 Game progress reset! Starting fresh from Level 1: Stack Chamber.', true, 4.0);
      onClose();
      if (onResetProgress) onResetProgress();
      return true;
    }

    // Check Close Button
    if (clickX >= modalX + modalW - 36 && clickX <= modalX + modalW - 12 && clickY >= modalY + 12 && clickY <= modalY + 36) {
      onClose();
      return true;
    }

    // Check click on unlocked room nodes for fast travel
    const nodeCoords: Record<string, { x: number; y: number }> = {
      hub: { x: modalX + modalW / 2, y: modalY + modalH / 2 },
      stack: { x: modalX + modalW * 0.22, y: modalY + modalH * 0.32 },
      queue: { x: modalX + modalW * 0.22, y: modalY + modalH * 0.72 },
      linkedlist: { x: modalX + modalW * 0.5, y: modalY + modalH * 0.22 },
      bst: { x: modalX + modalW * 0.78, y: modalY + modalH * 0.32 },
      graph: { x: modalX + modalW * 0.78, y: modalY + modalH * 0.72 },
      boss: { x: modalX + modalW * 0.5, y: modalY + modalH * 0.82 }
    };

    const saveData = SaveManager.getData();
    for (const [roomId, pos] of Object.entries(nodeCoords)) {
      if (Math.hypot(clickX - pos.x, clickY - pos.y) <= 26) {
        if (roomId === 'hub' && dungeonMap.activeRoom.type !== 'hub') {
          const isCurrentRoomCleared = dungeonMap.activeRoom.isCleared || (saveData.roomStars[dungeonMap.activeRoom.id] || 0) > 0;
          if (!isCurrentRoomCleared) {
            SoundFX.playError();
            dungeonMap.activeRoom.setFeedback('🔒 Locked! Complete all missions in this level to return to Main Menu / Hub!', false, 3.5);
            onClose();
            return true;
          }
        }

        if (saveData.unlockedRooms.includes(roomId)) {
          dungeonMap.switchRoom(roomId);
          onClose();
          return true;
        } else {
          SoundFX.playError();
          dungeonMap.activeRoom.setFeedback('🔒 Locked! Complete the previous levels to unlock this chamber.', false, 3.5);
          onClose();
          return true;
        }
      }
    }

    return true;
  }
}
