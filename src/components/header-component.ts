import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { localizationService, TranslationDictionary } from '../services/localization.service';

@customElement('header-component')
export class HeaderComponent extends LitElement {
  @state() private dict: TranslationDictionary = localizationService.getDictionary();
  @state() private activeTab: string = 'home';

  private _unsub: (() => void) | null = null;

  connectedCallback() {
    super.connectedCallback();
    this._unsub = localizationService.subscribe((_, dict) => {
      this.dict = dict;
      this.requestUpdate();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
  }

  static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 72px;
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

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 var(--gutter);
      background-color: var(--surface-container-low);
      border-bottom: 1px solid var(--outline-variant);
      height: 72px;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      box-sizing: border-box;
    }

    .left-section {
      display: flex;
      align-items: center;
      gap: 32px;
    }

    .brand-name {
      font-family: var(--font-display);
      font-size: 24px;
      font-weight: 800;
      color: var(--primary-container);
      text-decoration: none;
      cursor: pointer;
      letter-spacing: -0.01em;
    }

    .nav-tabs {
      display: none;
      align-items: center;
      gap: 24px;
    }

    @media (min-width: 768px) {
      .nav-tabs {
        display: flex;
      }
    }

    .nav-tab {
      background: none;
      border: none;
      color: var(--on-surface-variant);
      font-family: var(--font-display);
      font-size: 15px;
      font-weight: 600;
      padding: 6px 12px;
      cursor: pointer;
      transition: var(--transition-fast);
      border-radius: var(--radius-sm);
      text-decoration: none;
    }

    .nav-tab:hover {
      background-color: var(--surface-variant);
      color: var(--on-surface);
    }

    .nav-tab.active {
      color: var(--primary-container);
      font-weight: 700;
      border-bottom: 2px solid var(--primary-container);
      border-radius: 0;
      padding-bottom: 2px;
    }

    .right-section {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    /* Search bar */
    .search-bar {
      position: relative;
      display: none;
    }

    @media (min-width: 640px) {
      .search-bar {
        display: block;
      }
    }

    .search-input {
      background-color: var(--surface-container-lowest);
      border: 1px solid var(--outline-variant);
      border-radius: var(--radius-full);
      padding: 8px 16px;
      padding-right: 40px;
      width: 200px;
      font-size: 13px;
      outline: none;
      color: var(--on-surface);
      font-family: var(--font-body);
      transition: var(--transition-fast);
    }

    .search-input:focus {
      width: 260px;
      border-color: var(--primary-container);
      box-shadow: 0 0 10px rgba(255, 122, 0, 0.2);
    }

    .search-icon {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 18px;
      color: var(--on-surface-variant);
      pointer-events: none;
    }

    .utilities {
      display: flex;
      gap: 8px;
    }

    .util-btn {
      background: none;
      border: none;
      color: var(--on-surface-variant);
      cursor: pointer;
      padding: 8px;
      border-radius: var(--radius-full);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition-fast);
    }

    .util-btn:hover {
      background-color: var(--surface-variant);
      color: var(--on-surface);
    }

    .util-btn span {
      font-size: 20px;
    }

    .sign-in-btn {
      background-color: var(--primary-container);
      color: var(--on-primary-container);
      font-family: var(--font-display);
      font-size: 14px;
      font-weight: 700;
      padding: 8px 20px;
      border-radius: var(--radius-full);
      border: none;
      cursor: pointer;
      transition: opacity 0.2s;
    }

    .sign-in-btn:hover {
      opacity: 0.9;
    }

    .menu-btn {
      display: flex;
    }

    @media (min-width: 768px) {
      .menu-btn {
        display: none;
      }
    }
  `;

  private _selectTab(tab: string, e: Event) {
    e.preventDefault();
    this.activeTab = tab;
    this.dispatchEvent(new CustomEvent('tab-changed', {
      detail: { tab },
      bubbles: true,
      composed: true
    }));
  }

  private _toggleDrawer() {
    this.dispatchEvent(new CustomEvent('toggle-drawer', { bubbles: true, composed: true }));
  }

  private _triggerSearch() {
    this.dispatchEvent(new CustomEvent('open-search', { bubbles: true, composed: true }));
  }

  private _toggleLanguage() {
    const current = localizationService.getLanguage();
    const next = current === 'en' ? 'st' : 'en';
    localizationService.setLanguage(next);
    
    this.dispatchEvent(new CustomEvent('show-toast', {
      detail: { 
        message: next === 'en' ? 'Language switched to English' : 'Puo e fetotsoe ho Sesotho', 
        type: 'success' 
      },
      bubbles: true,
      composed: true
    }));
  }

  private _triggerSupport() {
    this.dispatchEvent(new CustomEvent('show-toast', {
      detail: { message: 'Support center: Reach out to support@liparolafc.co.ls or check our documentation.', type: 'info' },
      bubbles: true,
      composed: true
    }));
  }

  private _triggerNotifications() {
    this.dispatchEvent(new CustomEvent('show-toast', {
      detail: { message: 'No new notifications.', type: 'info' },
      bubbles: true,
      composed: true
    }));
  }

  private _triggerSignIn() {
    this.dispatchEvent(new CustomEvent('show-toast', {
      detail: { message: 'Account Sign In synced automatically for Pro Member Marcus Holloway.', type: 'success' },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    return html`
      <header>
        <div class="left-section">
          <!-- Logo link -->
          <a class="brand-name" @click=${(e: Event) => this._selectTab('home', e)} href="#">
            Motsamai
          </a>
          
          <!-- Desktop navigation tabs -->
          <nav class="nav-tabs">
            <button 
              class="nav-tab ${this.activeTab === 'home' ? 'active' : ''}" 
              @click=${(e: Event) => this._selectTab('home', e)}
            >
              Home
            </button>
            <button 
              class="nav-tab ${this.activeTab === 'video' ? 'active' : ''}" 
              @click=${(e: Event) => this._selectTab('video', e)}
            >
              Video
            </button>
            <button 
              class="nav-tab ${this.activeTab === 'podcasts' ? 'active' : ''}" 
              @click=${(e: Event) => this._selectTab('podcasts', e)}
            >
              Podcasts
            </button>
            <button 
              class="nav-tab ${this.activeTab === 'profile' ? 'active' : ''}" 
              @click=${(e: Event) => this._selectTab('profile', e)}
            >
              Profile
            </button>
          </nav>
        </div>

        <div class="right-section">
          <!-- Desktop Search -->
          <div class="search-bar" @click=${this._triggerSearch}>
            <input class="search-input" placeholder="Search content..." type="text" readonly />
            <span class="material-symbols-outlined search-icon">search</span>
          </div>

          <!-- Utility Icons -->
          <div class="utilities">
            <button class="util-btn" aria-label="Support" @click=${this._triggerSupport}>
              <span class="material-symbols-outlined">help</span>
            </button>
            <button class="util-btn" aria-label="Language" @click=${this._toggleLanguage}>
              <span class="material-symbols-outlined">language</span>
            </button>
            <button class="util-btn" aria-label="Notifications" @click=${this._triggerNotifications}>
              <span class="material-symbols-outlined">notifications</span>
            </button>
            
            <!-- Mobile Menu Trigger -->
            <button class="util-btn menu-btn" @click=${this._toggleDrawer} aria-label="Open menu">
              <span class="material-symbols-outlined">menu</span>
            </button>
          </div>

          <button class="sign-in-btn" @click=${this._triggerSignIn}>Sign In</button>
        </div>
      </header>
    `;
  }
}
