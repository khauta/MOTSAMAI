import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { User, Bell, Menu, Search } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

@customElement('header-component')
export class HeaderComponent extends LitElement {
  static styles = css`
    :host {
      display: block;
      width: 100%;
    }
    nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--spacing-sm) var(--spacing-md);
      background-color: var(--surface-color);
      border-bottom: 1px solid var(--border-light);
    }
    .icon-group {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      color: var(--text-dark);
    }
    button {
      background: none;
      border: none;
      cursor: pointer;
      color: inherit;
      padding: var(--spacing-xs);
      border-radius: var(--radius-sm);
      transition: background-color 0.2s, opacity 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    button:hover {
      opacity: 0.7;
      background-color: rgba(0,0,0,0.05);
    }
    .logo {
      font-weight: bold;
      font-size: var(--font-size-lg);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-dark);
    }
    .menu-btn {
      display: flex;
    }
    @media (min-width: 768px) {
      .menu-btn {
        display: none;
      }
    }
    svg {
      width: 24px;
      height: 24px;
    }
  `;

  render() {
    return html`
      <nav data-purpose="top-navigation">
        <div class="icon-group">
          <button aria-label="User Profile">
            ${renderIcon(User)}
          </button>
          <button aria-label="Notifications">
            ${renderIcon(Bell)}
          </button>
        </div>
        
        <div class="logo">
          LOGO PLACEHOLDER
        </div>

        <div class="icon-group">
          <button class="menu-btn" @click=${() => this.dispatchEvent(new CustomEvent('toggle-drawer', { bubbles: true, composed: true }))} aria-label="Menu">
            ${renderIcon(Menu)}
          </button>
          <button aria-label="Search" @click=${() => this.dispatchEvent(new CustomEvent('open-search', { bubbles: true, composed: true }))}>
            ${renderIcon(Search)}
          </button>
        </div>
      </nav>
    `;
  }
}
