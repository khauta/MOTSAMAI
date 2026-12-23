import { html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement } from '../ui/base';
import { X } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

@customElement('motsamai-bottom-sheet')
export class MotsamaiBottomSheet extends MsElement {
  @property({ type: Boolean }) isOpen = false;
  @property({ type: String }) sheetTitle = '';

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('keydown', this._handleKeyDown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this._handleKeyDown);
  }

  private _handleKeyDown = (e: KeyboardEvent) => {
    if (this.isOpen && e.key === 'Escape') {
      this._close();
    }
  };

  private _close() {
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  private _handleContentClick(e: MouseEvent) {
    e.stopPropagation();
  }

  static styles = css`
    :host {
      display: block;
    }

    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background-color: var(--overlay-dark, rgba(0, 0, 0, 0.4));
      backdrop-filter: blur(2px);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }

    .backdrop.visible {
      opacity: 1;
      pointer-events: auto;
    }

    .sheet-container {
      background-color: var(--surface-color, #ffffff);
      width: 100%;
      max-width: 480px;
      height: 90dvh;
      border-radius: var(--radius-lg, 24px) var(--radius-lg, 24px) 0 0;
      box-shadow: var(--shadow-xl);
      transform: translateY(100%);
      transition: transform 0.4s cubic-bezier(0.32, 0.72, 0, 1);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-sizing: border-box;
      padding-bottom: env(safe-area-inset-bottom);
    }

    @media (min-width: 768px) {
      .sheet-container {
        height: 800px;
        border-radius: var(--radius-lg);
        margin-bottom: var(--spacing-lg);
      }
    }

    .backdrop.visible .sheet-container {
      transform: translateY(0);
    }

    /* Drag handle indicator bar */
    .drag-handle-zone {
      height: 24px;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
    }

    .drag-handle {
      width: 40px;
      height: 4px;
      background-color: var(--border-light, #e5e7eb);
      border-radius: var(--radius-full);
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 var(--spacing-lg) var(--spacing-md) var(--spacing-lg);
      border-bottom: 1px solid var(--border-light);
      background-color: var(--surface-color);
    }

    h2 {
      font-size: 18px;
      font-weight: 800;
      color: var(--text-dark);
      margin: 0;
    }

    .close-btn {
      padding: var(--spacing-sm);
      border-radius: 50%;
      border: none;
      background: transparent;
      color: var(--text-dark);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition-fast);
    }

    .close-btn:hover {
      background-color: var(--border-light);
    }

    .content-body {
      flex: 1;
      overflow-y: auto;
      scrollbar-width: none;
    }

    .content-body::-webkit-scrollbar {
      display: none;
    }
  `;

  render() {
    return html`
      <div class="backdrop ${this.isOpen ? 'visible' : ''}" @click=${this._close}>
        <div class="sheet-container" @click=${this._handleContentClick}>
          
          <!-- Drag handle indicator for mobile PWA feel -->
          <div class="drag-handle-zone" @click=${this._close}>
            <div class="drag-handle"></div>
          </div>

          <header>
            <h2>${this.sheetTitle}</h2>
            <button @click=${this._close} class="close-btn" aria-label=${this.t('Close', 'Koala')}>
              ${renderIcon(X, 'w-6 h-6')}
            </button>
          </header>

          <div class="content-body">
            <slot></slot>
          </div>

        </div>
      </div>
    `;
  }
}
