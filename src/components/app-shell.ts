import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import './nav-drawer';

@customElement('app-shell')
export class AppShell extends LitElement {
  @state() private _drawerOpen = false;

  static styles = css`
    :host {
      display: flex;
      min-height: 100vh;
      background: var(--background-color, #f5f5f5);
      color: var(--text-color, #333);
      width: 100%;
    }
    
    .shell-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
      /* padding bottom to account for sticky player */
      padding-bottom: 80px; 
    }

    .shell-main {
      flex: 1;
      overflow-y: auto;
    }
  `;

  private _toggleDrawer() {
    this._drawerOpen = !this._drawerOpen;
  }

  private _closeDrawer() {
    this._drawerOpen = false;
  }

  render() {
    return html`
      <!-- Desktop Sidebar / Mobile Drawer -->
      <nav-drawer .isOpen="${this._drawerOpen}" @close="${this._closeDrawer}">
        <slot name="navigation"></slot>
      </nav-drawer>

      <div class="shell-content">
        <!-- Allows triggering the drawer from elsewhere by exposing a generic header slot -->
        <slot name="header" @toggle-drawer="${this._toggleDrawer}"></slot>
        
        <!-- Main Content Area -->
        <main class="shell-main">
          <slot></slot>
        </main>
      </div>
    `;
  }
}
