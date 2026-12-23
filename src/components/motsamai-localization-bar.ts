import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { localizationService, SupportedLanguage } from '../services/localization.service';

@customElement('motsamai-localization-bar')
export class MotsamaiLocalizationBar extends LitElement {
  @state() private activeLang: SupportedLanguage = 'st';

  private unsubscribe: (() => void) | null = null;

  connectedCallback() {
    super.connectedCallback();
    this.unsubscribe = localizationService.subscribe((lang) => {
      this.activeLang = lang;
      this.requestUpdate();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.unsubscribe) this.unsubscribe();
  }

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }
    
    .bar-container {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--spacing-sm);
      padding: var(--spacing-xs) var(--spacing-md);
      background-color: var(--surface-color);
      border-bottom: 1px solid var(--border-light);
    }

    .lang-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      font-size: 13px;
      font-weight: 700;
      border: 1px solid var(--border-light);
      background-color: var(--surface-color);
      color: var(--text-gray);
      border-radius: var(--radius-full);
      cursor: pointer;
      transition: var(--transition-fast);
    }

    .lang-btn:hover {
      background-color: rgba(0,0,0,0.02);
    }

    .lang-btn.active {
      background-color: var(--primary-container);
      color: #ffffff;
      border-color: var(--primary-container);
    }

    .flag-emoji {
      font-size: 15px;
    }
  `;

  private _selectLanguage(lang: SupportedLanguage) {
    localizationService.setLanguage(lang);
  }

  render() {
    return html`
      <div class="bar-container">
        <button 
          class="lang-btn ${this.activeLang === 'st' ? 'active' : ''}" 
          @click=${() => this._selectLanguage('st')}
          aria-label="Toggle Sesotho"
        >
          <span class="flag-emoji">🇱🇸</span> Sesotho
        </button>
        <button 
          class="lang-btn ${this.activeLang === 'en' ? 'active' : ''}" 
          @click=${() => this._selectLanguage('en')}
          aria-label="Toggle English"
        >
          <span class="flag-emoji">🇬🇧</span> English
        </button>
      </div>
    `;
  }
}
