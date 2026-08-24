import { SoundFX } from '../systems/SoundFX';

export interface CustomDialogOptions {
  title: string;
  actionName: string;
  themeColor?: string;
  currentValue?: number;
  presets?: number[];
  onConfirm: (val: number) => void;
  onCancel?: () => void;
}

export class CustomValueDialog {
  private static instance: CustomValueDialog | null = null;
  private modalEl: HTMLElement | null = null;
  private isOpen = false;
  private currentValue = 50;
  private options: CustomDialogOptions | null = null;

  private constructor() {
    this.createDOM();
  }

  public static getInstance(): CustomValueDialog {
    if (!CustomValueDialog.instance) {
      CustomValueDialog.instance = new CustomValueDialog();
    }
    return CustomValueDialog.instance;
  }

  public isActive(): boolean {
    return this.isOpen;
  }

  public open(opts: CustomDialogOptions): void {
    this.options = opts;
    this.currentValue = opts.currentValue !== undefined ? opts.currentValue : 50;
    this.isOpen = true;

    if (!this.modalEl) this.createDOM();
    if (!this.modalEl) return;

    const color = opts.themeColor || '#eab308';
    this.modalEl.style.display = 'flex';

    // Update styling
    const dialogBox = this.modalEl.querySelector<HTMLElement>('#ds-custom-box')!;
    if (dialogBox) {
      dialogBox.style.borderColor = color;
      dialogBox.style.boxShadow = `0 0 30px ${color}44, 0 20px 40px rgba(0,0,0,0.9)`;
    }

    const titleEl = this.modalEl.querySelector<HTMLElement>('#ds-custom-title')!;
    if (titleEl) {
      titleEl.textContent = opts.title;
      titleEl.style.color = color;
    }

    const confirmBtn = this.modalEl.querySelector<HTMLButtonElement>('#ds-custom-confirm-btn')!;
    if (confirmBtn) {
      confirmBtn.textContent = `${opts.actionName} (${this.currentValue})`;
      confirmBtn.style.background = `linear-gradient(135deg, ${color}cc, ${color}66)`;
      confirmBtn.style.borderColor = color;
    }

    const inputEl = this.modalEl.querySelector<HTMLInputElement>('#ds-custom-input')!;
    if (inputEl) {
      inputEl.value = String(this.currentValue);
      setTimeout(() => inputEl.focus(), 50);
    }

    // Render preset buttons
    const presetsCont = this.modalEl.querySelector<HTMLElement>('#ds-custom-presets')!;
    if (presetsCont) {
      const presets = opts.presets || [10, 25, 42, 50, 75, 88, 99];
      presetsCont.innerHTML = presets
        .map(
          (p) => `
          <button class="ds-preset-chip" data-val="${p}" style="
            background: rgba(255,255,255,0.06);
            border: 1px solid rgba(255,255,255,0.15);
            border-radius: 6px;
            color: #ffffff;
            font-size: 11px;
            font-weight: 700;
            padding: 5px 10px;
            cursor: pointer;
            font-family: monospace;
            transition: all 0.15s;
          ">${p}</button>
        `
        )
        .join('');

      presetsCont.querySelectorAll<HTMLButtonElement>('.ds-preset-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = Number(btn.getAttribute('data-val'));
          this.setValue(val);
        });
      });
    }

    SoundFX.playPeek();
  }

  public close(): void {
    this.isOpen = false;
    if (this.modalEl) {
      this.modalEl.style.display = 'none';
    }
    if (this.options?.onCancel) {
      this.options.onCancel();
    }
  }

  private setValue(val: number): void {
    if (isNaN(val)) val = 0;
    val = Math.max(1, Math.min(999, Math.round(val)));
    this.currentValue = val;

    const inputEl = this.modalEl?.querySelector<HTMLInputElement>('#ds-custom-input');
    if (inputEl) inputEl.value = String(val);

    const confirmBtn = this.modalEl?.querySelector<HTMLButtonElement>('#ds-custom-confirm-btn');
    if (confirmBtn && this.options) {
      confirmBtn.textContent = `${this.options.actionName} (${val})`;
    }
  }

  private confirm(): void {
    const inputEl = this.modalEl?.querySelector<HTMLInputElement>('#ds-custom-input');
    const val = inputEl ? Number(inputEl.value) || this.currentValue : this.currentValue;

    if (this.options) {
      this.options.onConfirm(val);
    }
    this.close();
  }

  private createDOM(): void {
    if (typeof document === 'undefined') return;

    const existing = document.getElementById('ds-custom-modal-overlay');
    if (existing) {
      this.modalEl = existing;
      return;
    }

    const overlay = document.createElement('div');
    this.modalEl = overlay;
    overlay.id = 'ds-custom-modal-overlay';
    overlay.style.cssText = `
      position: fixed;
      top: 0; left: 0;
      width: 100vw; height: 100vh;
      background: rgba(0, 0, 0, 0.75);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      z-index: 20000;
      display: none;
      align-items: center;
      justify-content: center;
      font-family: 'Segoe UI', system-ui, sans-serif;
      user-select: none;
      padding: 16px;
      box-sizing: border-box;
    `;

    overlay.innerHTML = `
      <div id="ds-custom-box" style="
        background: #090e24;
        border: 2px solid #eab308;
        border-radius: 14px;
        width: 100%;
        max-width: 380px;
        padding: 18px 20px;
        box-shadow: 0 0 30px rgba(234, 179, 8, 0.3), 0 20px 40px rgba(0,0,0,0.9);
        display: flex;
        flex-direction: column;
        gap: 14px;
        color: #ffffff;
      ">
        <!-- Header -->
        <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:18px;">🔢</span>
            <span id="ds-custom-title" style="font-size:13px; font-weight:800; color:#eab308; letter-spacing:0.5px;">Insert Custom Value</span>
          </div>
          <button id="ds-custom-close-btn" style="
            background: none;
            border: none;
            color: #94a3b8;
            font-size: 18px;
            cursor: pointer;
            padding: 2px 6px;
            line-height: 1;
          ">✕</button>
        </div>

        <!-- Input & Steppers -->
        <div style="display:flex; align-items:center; gap:8px; justify-content:center;">
          <button id="ds-custom-minus-btn" style="
            width: 40px; height: 40px;
            background: rgba(255,255,255,0.08);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 8px;
            color: #ffffff;
            font-size: 18px;
            font-weight: 700;
            cursor: pointer;
            display: flex; align-items:center; justify-content:center;
          ">−</button>

          <input id="ds-custom-input" type="number" min="1" max="999" style="
            width: 130px; height: 44px;
            background: rgba(0, 0, 0, 0.6);
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-radius: 8px;
            color: #fde047;
            font-size: 22px;
            font-weight: 800;
            text-align: center;
            font-family: monospace;
            outline: none;
          " />

          <button id="ds-custom-plus-btn" style="
            width: 40px; height: 40px;
            background: rgba(255,255,255,0.08);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 8px;
            color: #ffffff;
            font-size: 18px;
            font-weight: 700;
            cursor: pointer;
            display: flex; align-items:center; justify-content:center;
          ">+</button>
        </div>

        <!-- Quick Presets -->
        <div>
          <div style="font-size:10px; color:#94a3b8; font-weight:700; margin-bottom:6px; font-family:monospace;">QUICK PRESETS:</div>
          <div id="ds-custom-presets" style="display:flex; flex-wrap:wrap; gap:6px;"></div>
        </div>

        <!-- On-Screen Numpad for Mobile -->
        <div id="ds-custom-numpad" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px;">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'CLR', 0, '⌫']
            .map(
              (key) => `
            <button class="ds-numpad-key" data-key="${key}" style="
              padding: 9px 0;
              background: rgba(255,255,255,0.06);
              border: 1px solid rgba(255,255,255,0.12);
              border-radius: 6px;
              color: #ffffff;
              font-size: 14px;
              font-weight: 700;
              font-family: monospace;
              cursor: pointer;
            ">${key}</button>
          `
            )
            .join('')}
        </div>

        <!-- Action Confirmation Button -->
        <button id="ds-custom-confirm-btn" style="
          width: 100%;
          padding: 11px 0;
          background: linear-gradient(135deg, #eab308cc, #eab30866);
          border: 1.5px solid #eab308;
          border-radius: 8px;
          color: #ffffff;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 0.5px;
          cursor: pointer;
          font-family: monospace;
          box-shadow: 0 4px 15px rgba(0,0,0,0.5);
          transition: transform 0.1s, opacity 0.15s;
        ">INSERT VALUE</button>
      </div>
    `;

    document.body.appendChild(overlay);

    // Event listeners
    const closeBtn = overlay.querySelector('#ds-custom-close-btn');
    const minusBtn = overlay.querySelector('#ds-custom-minus-btn');
    const plusBtn = overlay.querySelector('#ds-custom-plus-btn');
    const confirmBtn = overlay.querySelector('#ds-custom-confirm-btn');
    const inputEl = overlay.querySelector<HTMLInputElement>('#ds-custom-input');

    closeBtn?.addEventListener('click', () => this.close());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this.close();
    });

    minusBtn?.addEventListener('click', () => {
      this.setValue(this.currentValue - 5);
    });

    plusBtn?.addEventListener('click', () => {
      this.setValue(this.currentValue + 5);
    });

    inputEl?.addEventListener('input', () => {
      this.setValue(Number(inputEl.value));
    });

    inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.confirm();
      } else if (e.key === 'Escape') {
        this.close();
      }
    });

    confirmBtn?.addEventListener('click', () => this.confirm());

    // Numpad button clicks
    overlay.querySelectorAll<HTMLButtonElement>('.ds-numpad-key').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-key');
        if (k === 'CLR') {
          this.setValue(0);
        } else if (k === '⌫') {
          const str = String(this.currentValue);
          const next = str.length > 1 ? str.slice(0, -1) : '0';
          this.setValue(Number(next));
        } else {
          const num = Number(k);
          if (!isNaN(num)) {
            const next = this.currentValue === 0 ? String(num) : `${this.currentValue}${num}`;
            this.setValue(Number(next));
          }
        }
      });
    });
  }
}
