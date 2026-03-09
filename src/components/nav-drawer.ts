import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('nav-drawer')
export class NavDrawer extends LitElement {
  @property({ type: Boolean }) isOpen = false;

  static styles = css`
    :host {
      display: block;
    }

    .drawer-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      z-index: 40;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s ease;
    }

    .drawer-backdrop.open {
      opacity: 1;
      pointer-events: auto;
    }

    .drawer-panel {
      position: fixed;
      top: 0;
      bottom: 0;
      left: 0;
      width: 280px;
      background: var(--surface-color, #fff);
      z-index: 50;
      transform: translateX(-100%);
      transition: transform 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
      box-shadow: var(--shadow-lg);
      padding: var(--spacing-md);
      /* Use safe area for top if necessary, but app-shell manages it usually */
    }

    .drawer-panel.open {
      transform: translateX(0);
    }

    @media (min-width: 768px) {
      .drawer-backdrop {
        display: none;
      }
      .drawer-panel {
        position: relative;
        transform: translateX(0);
        width: 100%;
        box-shadow: none;
        border-right: 1px solid rgba(0,0,0,0.1);
      }
    }
  `;

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('keydown', this._handleKeyDown);
  }

  disconnectedCallback() {
    window.removeEventListener('keydown', this._handleKeyDown);
    super.disconnectedCallback();
  }

  private _handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.isOpen) {
      this._close();
    }
  }

  private _close() {
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  render() {
    return html`
      <div 
        class="drawer-backdrop ${this.isOpen ? 'open' : ''}" 
        @click="${this._close}"
        aria-hidden="true"
      ></div>
      <aside 
        class="drawer-panel ${this.isOpen ? 'open' : ''}" 
        role="navigation" 
        aria-label="Main navigation"
      >
        <slot></slot>
      </aside>
    `;
  }
}
