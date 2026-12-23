import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { localizationService, TranslationDictionary } from '../services/localization.service';
import './nav-drawer';

@customElement('app-shell')
export class AppShell extends LitElement {
  @state() private _drawerOpen = false;
  @property({ type: String }) activeTab: string = 'home';
  @state() private dict: TranslationDictionary = localizationService.getDictionary();

  private _unsubs: Array<() => void> = [];

  connectedCallback() {
    super.connectedCallback();
    this._unsubs.push(
      localizationService.subscribe((_, dict) => {
        this.dict = dict;
        this.requestUpdate();
      })
    );
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsubs.forEach(unsub => unsub());
  }

  static styles = css`
    :host {
      display: flex;
      min-height: 100vh;
      background-color: var(--surface-dim);
      color: var(--on-surface);
      width: 100%;
    }

    .material-symbols-outlined {
      font-family: 'Material Symbols Outlined';
      font-weight: normal;
      font-style: normal;
      font-size: 24px;
      line-height: 1;
      letter-spacing: normal;
      text-transform: none;
      display: inline-block;
      white-space: nowrap;
      word-wrap: normal;
      direction: ltr;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: optimizeLegibility;
      font-feature-settings: 'liga';
    }

    .sidebar-container {
      display: none;
      width: 240px;
      background-color: var(--surface-color);
      border-right: 1px solid var(--outline-variant);
      flex-direction: column;
      flex-shrink: 0;
      position: fixed;
      top: 72px;
      bottom: 0;
      left: 0;
      z-index: 90;
      box-sizing: border-box;
      padding: var(--spacing-md) 0;
    }

    @media (min-width: 768px) {
      .sidebar-container {
        display: flex;
      }
    }

    .sidebar-menu {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-unit);
      flex: 1;
    }

    .sidebar-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      color: var(--on-surface-variant);
      padding: 12px var(--spacing-lg);
      text-decoration: none;
      font-family: var(--font-body);
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
      transition: var(--transition-fast);
      border-left: 4px solid transparent;
    }

    .sidebar-item:hover {
      background-color: var(--surface-container-highest);
      color: var(--on-surface);
    }

    .sidebar-item.active {
      background-color: var(--secondary-container);
      color: var(--on-secondary-container);
      border-left-color: var(--primary-container);
    }

    .sidebar-item span {
      font-size: 20px;
    }

    .sidebar-footer {
      border-top: 1px solid var(--outline-variant);
      padding-top: var(--spacing-md);
      margin-top: var(--spacing-md);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-unit);
    }

    .shell-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
      /* padding bottom to account for sticky player */
      padding-bottom: 80px;
      padding-top: 72px; /* Top header gap */
    }

    @media (min-width: 768px) {
      .shell-content {
        padding-left: 240px; /* Sidebar gap */
      }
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

  private _selectTab(tab: string, e: Event) {
    e.preventDefault();
    this.activeTab = tab;
    this._drawerOpen = false;
    this.dispatchEvent(new CustomEvent('tab-changed', {
      detail: { tab },
      bubbles: true,
      composed: true
    }));
  }

  private _triggerSupportToast(e: Event) {
    e.preventDefault();
    this.dispatchEvent(new CustomEvent('show-toast', {
      detail: { message: 'Support center: Reach out to support@liparolafc.co.ls or check our documentation.', type: 'info' },
      bubbles: true,
      composed: true
    }));
  }

  private _triggerDisplayToast(e: Event) {
    e.preventDefault();
    this.dispatchEvent(new CustomEvent('show-toast', {
      detail: { message: 'Amber Sunset Theme and OLED Midnight Mode are managed in settings.', type: 'info' },
      bubbles: true,
      composed: true
    }));
  }

  private _triggerLocalImport(e: Event) {
    e.preventDefault();
    this._drawerOpen = false;
    this.dispatchEvent(new CustomEvent('request-local-file', {
      bubbles: true,
      composed: true
    }));
  }

  render() {
    return html`
      <!-- Mobile Sliding Drawer -->
      <nav-drawer .isOpen="${this._drawerOpen}" @close="${this._closeDrawer}">
        <div style="display: flex; flex-direction: column; gap: 16px; padding: var(--spacing-md);">
          <h3 style="margin-top:0;">${this.dict.menu}</h3>
          <a href="#" @click="${(e: Event) => this._selectTab('home', e)}" class="sidebar-item ${this.activeTab === 'home' ? 'active' : ''}" style="text-decoration:none; padding: 8px 0;">
            ${this.dict.liveRadio}
          </a>
          <a href="#" @click="${(e: Event) => this._selectTab('video', e)}" class="sidebar-item ${this.activeTab === 'video' ? 'active' : ''}" style="text-decoration:none; padding: 8px 0;">
            📺 Hub & Media
          </a>
          <a href="#" @click="${(e: Event) => this._triggerLocalImport(e)}" class="sidebar-item" style="text-decoration:none; padding: 8px 0;">
            📁 Import Local File
          </a>
          <a href="#" @click="${(e: Event) => this._selectTab('podcasts', e)}" class="sidebar-item ${this.activeTab === 'podcasts' ? 'active' : ''}" style="text-decoration:none; padding: 8px 0;">
            ${this.dict.podcasts}
          </a>
          <a href="#" @click="${(e: Event) => this._selectTab('profile', e)}" class="sidebar-item ${this.activeTab === 'profile' ? 'active' : ''}" style="text-decoration:none; padding: 8px 0;">
            👤 Pro Profile
          </a>
          <a href="#" @click="${(e: Event) => this._selectTab('settings', e)}" class="sidebar-item ${this.activeTab === 'settings' ? 'active' : ''}" style="text-decoration:none; padding: 8px 0;">
            ⚙️ Settings & Info
          </a>
        </div>
      </nav-drawer>

      <!-- Persistent PC Sidebar -->
      <aside class="sidebar-container">
        <nav class="sidebar-menu">
          <a class="sidebar-item ${this.activeTab === 'home' ? 'active' : ''}" @click=${(e: Event) => this._selectTab('home', e)} href="#">
            <span class="material-symbols-outlined">home</span>
            <span>Home</span>
          </a>
          <a class="sidebar-item ${this.activeTab === 'video' ? 'active' : ''}" @click=${(e: Event) => this._selectTab('video', e)} href="#">
            <span class="material-symbols-outlined">explore</span>
            <span>Explores</span>
          </a>
          <a class="sidebar-item ${this.activeTab === 'podcasts' ? 'active' : ''}" @click=${(e: Event) => this._selectTab('podcasts', e)} href="#">
            <span class="material-symbols-outlined">reorder</span>
            <span>Drops</span>
          </a>
          <a class="sidebar-item ${this.activeTab === 'profile' ? 'active' : ''}" @click=${(e: Event) => this._selectTab('profile', e)} href="#">
            <span class="material-symbols-outlined">person</span>
            <span>Profile</span>
          </a>
          <a class="sidebar-item ${this.activeTab === 'settings' ? 'active' : ''}" @click=${(e: Event) => this._selectTab('settings', e)} href="#">
            <span class="material-symbols-outlined">settings</span>
            <span>Settings</span>
          </a>
          <a class="sidebar-item" @click=${this._triggerLocalImport} href="#">
            <span class="material-symbols-outlined">folder_open</span>
            <span>Import Local File</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <a class="sidebar-item" @click=${this._triggerSupportToast} href="#">
            <span class="material-symbols-outlined">help</span>
            <span>Support</span>
          </a>
          <a class="sidebar-item" @click=${this._triggerDisplayToast} href="#">
            <span class="material-symbols-outlined">monitor</span>
            <span>Display</span>
          </a>
        </div>
      </aside>

      <div class="shell-content">
        <!-- Render top header slot -->
        <slot name="header" @toggle-drawer="${this._toggleDrawer}"></slot>
        
        <!-- Main Content Area -->
        <main class="shell-main custom-scrollbar">
          <slot></slot>
        </main>
      </div>
    `;
  }
}
