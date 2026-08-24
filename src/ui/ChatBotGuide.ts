import { Room } from '../dungeon/Room';

export interface ChatBotMessage {
  id: string;
  type: 'welcome' | 'task_complete' | 'level_clear' | 'info';
  title: string;
  question?: string;
  output?: string;
  text: string;
  timestamp: string;
  nextTask?: string;
  rewards?: {
    xp?: number;
    coins?: number;
    gems?: number;
  };
}

export interface ChatBotMessageOptions {
  title: string;
  question?: string;
  output?: string;
  actionDone?: string;
  explanation: string;
  nextTask?: string;
  rewards?: {
    xp?: number;
    coins?: number;
    gems?: number;
  };
  isLevelClear?: boolean;
  themeColor?: string;
}

export class ChatBotGuide {
  private static instance: ChatBotGuide | null = null;
  private panelEl: HTMLElement | null = null;
  private chatListEl: HTMLElement | null = null;
  private unreadBadgeEl: HTMLElement | null = null;
  private isMinimized = false;
  private activeRoomId = '';
  private currentThemeColor = '#38bdf8';
  private messageHistory: Map<string, ChatBotMessage[]> = new Map();

  constructor() {
    this.createSectionDOM();
  }

  public static getInstance(): ChatBotGuide {
    if (!ChatBotGuide.instance) {
      ChatBotGuide.instance = new ChatBotGuide();
    }
    return ChatBotGuide.instance;
  }

  // -------------------------------------------------------------
  // Room synchronization (Starts a fresh chat for the level)
  // -------------------------------------------------------------

  public setRoom(room: Room | null): void {
    if (!this.panelEl) this.createSectionDOM();
    if (!this.panelEl) return;

    if (!room || room.type === 'hub') {
      this.panelEl.style.display = 'none';
      this.activeRoomId = 'hub';
      return;
    }

    const isNewRoom = this.activeRoomId !== room.id;
    this.activeRoomId = room.id;
    this.currentThemeColor = room.themeColor || '#38bdf8';
    this.panelEl.style.display = 'flex';

    // Update styling border colors
    this.updateThemeBorder();

    // When entering any level, initialize with a fresh briefing chat
    if (isNewRoom) {
      this.resetToFreshRoomChat(room);
    }
  }

  public resetToFreshRoomChat(room?: Room | null): void {
    const targetRoom = room || (this.activeRoomId ? { id: this.activeRoomId, type: this.activeRoomId, name: this.activeRoomId.toUpperCase(), description: '', missions: [], currentMissionIndex: 0, getCurrentMission: () => null } as any : null);
    if (!targetRoom || targetRoom.type === 'hub') return;

    // Reset message list for this chamber to fresh state
    this.messageHistory.set(targetRoom.id, []);
    this.addRoomWelcomeMessage(targetRoom);
    this.renderRoomMessages();

    // Clear unread badge
    if (this.unreadBadgeEl) {
      this.unreadBadgeEl.style.display = 'none';
    }
  }

  public hide(): void {
    if (this.panelEl) {
      this.panelEl.style.display = 'none';
    }
  }

  // -------------------------------------------------------------
  // Message logging
  // -------------------------------------------------------------

  public showMessage(opts: ChatBotMessageOptions): void {
    if (!this.panelEl) this.createSectionDOM();
    if (!this.panelEl) return;

    if (this.activeRoomId === 'hub' || !this.activeRoomId) return;

    const ts = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const newMsg: ChatBotMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type: opts.isLevelClear ? 'level_clear' : 'task_complete',
      title: opts.title,
      question: opts.question,
      output: opts.output,
      text: opts.explanation,
      timestamp: ts,
      nextTask: opts.nextTask,
      rewards: opts.rewards,
    };

    const list = this.messageHistory.get(this.activeRoomId) || [];
    list.push(newMsg);
    this.messageHistory.set(this.activeRoomId, list);

    this.renderRoomMessages();

    // If minimized, pulse the unread badge
    if (this.isMinimized && this.unreadBadgeEl) {
      this.unreadBadgeEl.style.display = 'inline-block';
      this.unreadBadgeEl.textContent = 'NEW!';
    }
  }

  private addRoomWelcomeMessage(room: Room): void {
    const welcomeTexts: Record<string, string> = {
      stack: 'Welcome to the Stack Monolith! 📚 Elements operate on LIFO (Last In, First Out). The newest item placed on top is always the first one retrieved.',
      queue: 'Welcome to the Queue Conduit! ⚡ Elements operate on FIFO (First In, First Out). Incoming items wait in line to be serviced in arrival order.',
      linkedlist: 'Welcome to the Linked List Catacombs! 🔗 Nodes are chained by pointers. Master inserting, traversing, searching, and deleting nodes.',
      bst: 'Welcome to the BST Runic Sanctuary! 🌳 Left branch is smaller, right branch is greater. Master logarithmic binary search and in-order traversals.',
      graph: 'Welcome to the Graph Web! 🌐 Explore networks of interconnected vertices and edges using BFS waves, DFS dives, and Shortest Paths.',
      boss: '⚔️ THE DATA CORE: Combine all data structures to restore the central core and escape the dungeon!',
    };

    const currentMission = room.getCurrentMission ? room.getCurrentMission() : room.missions[0];
    const ts = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const welcomeMsg: ChatBotMessage = {
      id: `welcome_${room.id}_${Date.now()}`,
      type: 'welcome',
      title: `Chamber Briefing: ${room.name}`,
      text: welcomeTexts[room.type] || room.description || 'Welcome to this chamber trial.',
      timestamp: ts,
      question: currentMission ? currentMission.instruction : undefined,
      nextTask: currentMission ? currentMission.instruction : 'Approach the altars to begin trials.',
    };

    const list = [welcomeMsg];
    this.messageHistory.set(room.id, list);
  }

  // -------------------------------------------------------------
  // DOM Creation & Layout (Movable left tray)
  // -------------------------------------------------------------

  private createSectionDOM(): void {
    if (typeof document === 'undefined') return;

    // Check if already exists
    const existing = document.getElementById('ds-chatbot-section');
    if (existing) {
      this.panelEl = existing;
      this.chatListEl = existing.querySelector('#ds-chatbot-list');
      this.unreadBadgeEl = existing.querySelector('#ds-chatbot-unread');
      return;
    }

    // Retrieve saved position and size if user previously customized the panel
    let initTop = 134;
    let initLeft = 14;
    let initWidth = 275;
    let initHeight = 260;

    try {
      const posRaw = localStorage.getItem('ds_chatbot_pos');
      if (posRaw) {
        const parsed = JSON.parse(posRaw);
        if (typeof parsed.left === 'number' && typeof parsed.top === 'number') {
          initLeft = Math.max(4, Math.min(parsed.left, window.innerWidth - 100));
          initTop = Math.max(4, Math.min(parsed.top, window.innerHeight - 80));
        }
      }
    } catch (_) {}

    try {
      const sizeRaw = localStorage.getItem('ds_chatbot_size');
      if (sizeRaw) {
        const parsed = JSON.parse(sizeRaw);
        if (typeof parsed.width === 'number' && typeof parsed.height === 'number') {
          initWidth = Math.max(180, Math.min(parsed.width, window.innerWidth - 20));
          initHeight = Math.max(120, Math.min(parsed.height, window.innerHeight - 40));
        }
      }
    } catch (_) {}

    const panel = document.createElement('div');
    this.panelEl = panel;
    panel.id = 'ds-chatbot-section';

    panel.style.cssText = `
      position: fixed;
      top: ${initTop}px;
      left: ${initLeft}px;
      width: ${initWidth}px;
      height: ${initHeight}px;
      min-width: 180px;
      min-height: 110px;
      max-width: calc(100vw - 16px);
      max-height: calc(100vh - 40px);
      background: rgba(8, 12, 28, 0.94);
      border: 1.5px solid ${this.currentThemeColor};
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.75), 0 0 15px ${this.currentThemeColor}22;
      font-family: 'Segoe UI', system-ui, sans-serif;
      color: #ffffff;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      z-index: 999;
      display: none;
      flex-direction: column;
      overflow: hidden;
      user-select: none;
      touch-action: none;
      transition: border-color 0.25s, box-shadow 0.25s;
    `;

    panel.innerHTML = `
      <!-- Header bar (Drag Handle) -->
      <div id="ds-chatbot-header" title="Drag to reposition anywhere · Click to minimize" style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 7px 10px;
        background: linear-gradient(90deg, rgba(255,255,255,0.06), transparent);
        border-bottom: 1px solid rgba(255,255,255,0.08);
        cursor: grab;
        flex-shrink: 0;
        touch-action: none;
      ">
        <div style="display:flex; align-items:center; gap:6px;">
          <!-- Grip Icon -->
          <span style="font-size:11px; color:#64748b; letter-spacing:-1px; margin-right:1px;" title="Drag Handle">⋮⋮</span>
          <span style="font-size:14px;">🤖</span>
          <div>
            <div style="display:flex; align-items:center; gap:5px;">
              <span id="ds-chatbot-botname" style="font-size:10.5px; font-weight:800; color:${this.currentThemeColor}; letter-spacing:0.8px; font-family:monospace;">BYTE</span>
              <span style="background:rgba(34,197,94,0.2); color:#4ade80; border-radius:3px; padding:0 4px; font-size:7.5px; font-weight:800; font-family:monospace;">ONLINE</span>
              <span id="ds-chatbot-unread" style="display:none; background:#f59e0b; color:#000000; border-radius:3px; padding:0 4px; font-size:7.5px; font-weight:800; font-family:monospace;">NEW</span>
            </div>
            <div style="font-size:8.5px; color:#94a3b8;">Task Awareness Log</div>
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:4px;">
          <button id="ds-chatbot-refresh-btn" style="
            background: none;
            border: 1px solid rgba(255,255,255,0.15);
            border-radius: 4px;
            color: #94a3b8;
            font-size: 10px;
            padding: 2px 6px;
            cursor: pointer;
            line-height: 1;
          " title="Clear & Start Fresh Chat">🔄</button>
          <button id="ds-chatbot-minimize-btn" style="
            background: none;
            border: 1px solid rgba(255,255,255,0.15);
            border-radius: 4px;
            color: #94a3b8;
            font-size: 11px;
            padding: 2px 7px;
            cursor: pointer;
            line-height: 1;
          " title="Minimize / Expand Log">−</button>
        </div>
      </div>

      <!-- Messages list container -->
      <div id="ds-chatbot-list" style="
        flex: 1;
        overflow-y: auto;
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        scroll-behavior: smooth;
        touch-action: pan-y;
      ">
        <!-- Messages rendered here -->
      </div>

      <!-- Footer Bar with Resize Handle -->
      <div id="ds-chatbot-footer" style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 3px 6px 3px 10px;
        background: rgba(0, 0, 0, 0.35);
        border-top: 1px solid rgba(255, 255, 255, 0.05);
        font-size: 8px;
        color: #475569;
        font-family: monospace;
        flex-shrink: 0;
        touch-action: none;
      ">
        <span style="user-select:none; font-style:italic;">Drag corner ⤡ to resize</span>
        
        <!-- Large touch-friendly resize handle -->
        <div id="ds-chatbot-resize-handle" title="Touch & Drag to resize width and height" style="
          width: 28px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: nwse-resize;
          touch-action: none;
          color: ${this.currentThemeColor};
          font-size: 14px;
          line-height: 1;
          user-select: none;
          border-radius: 3px;
          background: rgba(255, 255, 255, 0.04);
          transition: background 0.15s, transform 0.15s;
        ">⤡</div>
      </div>
    `;

    document.body.appendChild(panel);

    this.chatListEl = panel.querySelector('#ds-chatbot-list');
    this.unreadBadgeEl = panel.querySelector('#ds-chatbot-unread');

    // Attach minimize toggle, drag-and-drop, and resize listeners
    const header = panel.querySelector<HTMLElement>('#ds-chatbot-header')!;
    const footer = panel.querySelector<HTMLElement>('#ds-chatbot-footer')!;
    const minBtn = panel.querySelector<HTMLButtonElement>('#ds-chatbot-minimize-btn')!;
    const refreshBtn = panel.querySelector<HTMLButtonElement>('#ds-chatbot-refresh-btn')!;
    const resizeHandle = panel.querySelector<HTMLElement>('#ds-chatbot-resize-handle')!;

    refreshBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.resetToFreshRoomChat();
    });

    let storedHeight = initHeight;

    const toggle = () => {
      this.isMinimized = !this.isMinimized;
      if (this.chatListEl) {
        this.chatListEl.style.display = this.isMinimized ? 'none' : 'flex';
      }
      if (footer) {
        footer.style.display = this.isMinimized ? 'none' : 'flex';
      }
      if (this.isMinimized) {
        storedHeight = panel.offsetHeight || initHeight;
        panel.style.height = 'auto';
      } else {
        panel.style.height = `${storedHeight}px`;
      }
      if (minBtn) {
        minBtn.textContent = this.isMinimized ? '+' : '−';
      }
      if (!this.isMinimized && this.unreadBadgeEl) {
        this.unreadBadgeEl.style.display = 'none';
      }
    };

    // -------------------------------------------------------------
    // 1. Drag-and-Drop Implementation (Header)
    // -------------------------------------------------------------
    let isDragging = false;
    let hasMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let panelStartLeft = 0;
    let panelStartTop = 0;

    header.addEventListener('pointerdown', (e: PointerEvent) => {
      if ((e.target as HTMLElement).id === 'ds-chatbot-minimize-btn') return;
      isDragging = true;
      hasMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;

      const rect = panel.getBoundingClientRect();
      panelStartLeft = rect.left;
      panelStartTop = rect.top;

      header.style.cursor = 'grabbing';
      panel.style.transition = 'none';
      try {
        header.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    header.addEventListener('pointermove', (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;

      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        hasMoved = true;
      }

      let newLeft = panelStartLeft + dx;
      let newTop = panelStartTop + dy;

      // Clamp to viewport
      const panelW = panel.offsetWidth || 275;
      const panelH = panel.offsetHeight || 100;
      const maxLeft = Math.max(0, window.innerWidth - panelW);
      const maxTop = Math.max(0, window.innerHeight - panelH);

      newLeft = Math.max(4, Math.min(newLeft, maxLeft - 4));
      newTop = Math.max(4, Math.min(newTop, maxTop - 4));

      panel.style.left = `${newLeft}px`;
      panel.style.top = `${newTop}px`;
    });

    const finishDrag = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      header.style.cursor = 'grab';
      panel.style.transition = 'border-color 0.25s, box-shadow 0.25s';
      try {
        header.releasePointerCapture(e.pointerId);
      } catch (_) {}

      // Persist user's preferred placement in localStorage
      try {
        localStorage.setItem(
          'ds_chatbot_pos',
          JSON.stringify({ left: panel.offsetLeft, top: panel.offsetTop })
        );
      } catch (_) {}
    };

    header.addEventListener('pointerup', finishDrag);
    header.addEventListener('pointercancel', finishDrag);

    header.addEventListener('click', (e) => {
      if (hasMoved) return; // Don't toggle if it was a drag
      if (e.target !== minBtn) toggle();
    });

    minBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle();
    });

    // -------------------------------------------------------------
    // 2. Touch & Mouse Resizing Implementation (Bottom-Right Handle)
    // -------------------------------------------------------------
    let isResizing = false;
    let resizeStartX = 0;
    let resizeStartY = 0;
    let resizeStartW = 0;
    let resizeStartH = 0;

    resizeHandle.addEventListener('pointerdown', (e: PointerEvent) => {
      e.stopPropagation();
      isResizing = true;
      resizeStartX = e.clientX;
      resizeStartY = e.clientY;
      resizeStartW = panel.offsetWidth;
      resizeStartH = panel.offsetHeight;

      panel.style.transition = 'none';
      resizeHandle.style.background = `${this.currentThemeColor}44`;
      resizeHandle.style.transform = 'scale(1.15)';

      try {
        resizeHandle.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    resizeHandle.addEventListener('pointermove', (e: PointerEvent) => {
      if (!isResizing) return;
      e.stopPropagation();
      const dx = e.clientX - resizeStartX;
      const dy = e.clientY - resizeStartY;

      let newWidth = resizeStartW + dx;
      let newHeight = resizeStartH + dy;

      // Bounds clamping for phone and desktop screens
      const maxAllowedW = Math.max(200, window.innerWidth - panel.offsetLeft - 8);
      const maxAllowedH = Math.max(140, window.innerHeight - panel.offsetTop - 8);

      newWidth = Math.max(180, Math.min(newWidth, maxAllowedW));
      newHeight = Math.max(120, Math.min(newHeight, maxAllowedH));

      panel.style.width = `${newWidth}px`;
      panel.style.height = `${newHeight}px`;
      storedHeight = newHeight;
    });

    const finishResize = (e: PointerEvent) => {
      if (!isResizing) return;
      e.stopPropagation();
      isResizing = false;
      panel.style.transition = 'border-color 0.25s, box-shadow 0.25s';
      resizeHandle.style.background = 'rgba(255, 255, 255, 0.04)';
      resizeHandle.style.transform = '';

      try {
        resizeHandle.releasePointerCapture(e.pointerId);
      } catch (_) {}

      // Persist user's preferred dimensions in localStorage
      try {
        localStorage.setItem(
          'ds_chatbot_size',
          JSON.stringify({ width: panel.offsetWidth, height: panel.offsetHeight })
        );
      } catch (_) {}
    };

    resizeHandle.addEventListener('pointerup', finishResize);
    resizeHandle.addEventListener('pointercancel', finishResize);
  }

  // -------------------------------------------------------------
  // Rendering Messages
  // -------------------------------------------------------------

  private renderRoomMessages(): void {
    if (!this.chatListEl) return;

    const messages = this.messageHistory.get(this.activeRoomId) || [];
    if (messages.length === 0) {
      this.chatListEl.innerHTML = `
        <div style="font-size:9.5px; color:#64748b; font-style:italic; text-align:center; padding:10px 0;">
          No task logs yet. Complete chamber missions to view explanations!
        </div>
      `;
      return;
    }

    const html = messages
      .map((msg) => {
        const isClear = msg.type === 'level_clear';
        const isWelcome = msg.type === 'welcome';
        const borderColor = isClear ? '#facc15' : isWelcome ? this.currentThemeColor : '#34d399';
        const tagLabel = isClear ? '👑 LEVEL CLEARED' : isWelcome ? '👋 MISSION BRIEFING' : '✓ TASK COMPLETED';
        const tagBg = isClear ? 'rgba(250,204,21,0.18)' : isWelcome ? `${this.currentThemeColor}22` : 'rgba(52,211,153,0.18)';
        const tagColor = isClear ? '#fef08a' : isWelcome ? this.currentThemeColor : '#a7f3d0';

        const rewardHTML = msg.rewards
          ? `
          <div style="display:flex; gap:4px; flex-wrap:wrap; margin-top:5px;">
            ${msg.rewards.xp ? `<span style="background:rgba(56,189,248,0.15); border:1px solid rgba(56,189,248,0.4); border-radius:3px; padding:1px 5px; font-size:8.5px; font-weight:700; color:#7dd3fc; font-family:monospace;">+${msg.rewards.xp} XP</span>` : ''}
            ${msg.rewards.coins ? `<span style="background:rgba(250,204,21,0.15); border:1px solid rgba(250,204,21,0.4); border-radius:3px; padding:1px 5px; font-size:8.5px; font-weight:700; color:#fef08a; font-family:monospace;">+${msg.rewards.coins} Coins 🪙</span>` : ''}
            ${msg.rewards.gems ? `<span style="background:rgba(244,63,94,0.15); border:1px solid rgba(244,63,94,0.4); border-radius:3px; padding:1px 5px; font-size:8.5px; font-weight:700; color:#fca5a5; font-family:monospace;">+${msg.rewards.gems} Gem 💎</span>` : ''}
          </div>`
          : '';

        const questionHTML = msg.question
          ? `
          <div style="margin-top:4px; margin-bottom:4px; padding:3px 6px; background:rgba(253,224,71,0.08); border-left:2px solid #fde047; border-radius:0 3px 3px 0; font-size:9px; color:#fef9c3; line-height:1.35;">
            <span style="color:#fde047; font-weight:800; font-family:monospace;">❓ QUESTION:</span> ${this.esc(msg.question)}
          </div>`
          : '';

        const outputHTML = msg.output
          ? `
          <div style="margin-top:4px; margin-bottom:4px; padding:4px 6px; background:rgba(14,165,233,0.12); border:1px solid rgba(56,189,248,0.3); border-radius:4px; font-size:9px; color:#7dd3fc; font-family:monospace; word-break:break-word; line-height:1.35;">
            <span style="color:#38bdf8; font-weight:800;">📤 OUTPUT:</span> ${this.esc(msg.output)}
          </div>`
          : '';

        const explanationHTML = `
          <div style="margin-top:3px; color:#cbd5e1; line-height:1.45; font-size:9.5px;">
            <span style="color:#94a3b8; font-weight:700;">💡 CONCEPT:</span> ${this.esc(msg.text)}
          </div>
        `;

        const nextHTML = msg.nextTask
          ? `
          <div style="margin-top:4px; padding:3px 6px; background:rgba(255,255,255,0.03); border-left:2px solid ${borderColor}; border-radius:0 3px 3px 0; font-size:9px; color:#cbd5e1; line-height:1.35;">
            <span style="color:#94a3b8; font-weight:700; font-family:monospace;">👉 NEXT:</span> ${this.esc(msg.nextTask)}
          </div>`
          : '';

        return `
          <div style="
            background: rgba(15, 23, 42, 0.7);
            border-left: 3px solid ${borderColor};
            border-radius: 0 6px 6px 0;
            padding: 6px 8px;
            font-size: 10px;
          ">
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:3px;">
              <span style="background:${tagBg}; color:${tagColor}; border-radius:3px; padding:1px 4px; font-size:8px; font-weight:800; font-family:monospace;">${tagLabel}</span>
              <span style="font-size:8px; color:#475569; font-family:monospace;">${msg.timestamp}</span>
            </div>
            
            <div style="font-weight:700; color:#ffffff; margin-bottom:3px; font-size:10.5px;">${this.esc(msg.title)}</div>
            ${questionHTML}
            ${outputHTML}
            ${explanationHTML}

            ${rewardHTML}
            ${nextHTML}
          </div>
        `;
      })
      .join('');

    this.chatListEl.innerHTML = html;

    // Auto scroll to bottom
    this.chatListEl.scrollTop = this.chatListEl.scrollHeight;
  }

  private updateThemeBorder(): void {
    if (!this.panelEl) return;
    this.panelEl.style.borderColor = this.currentThemeColor;
    this.panelEl.style.boxShadow = `0 4px 20px rgba(0, 0, 0, 0.75), 0 0 15px ${this.currentThemeColor}22`;
    const nameEl = this.panelEl.querySelector<HTMLElement>('#ds-chatbot-botname');
    if (nameEl) nameEl.style.color = this.currentThemeColor;
  }

  private esc(str: string): string {
    return (str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
