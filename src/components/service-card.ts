import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('service-card')
export class ServiceCard extends LitElement {
  @property() title = '';
  @property() subtitle = '';
  @property({ type: Boolean }) isPremium = false;

  static styles = css`
    :host {
      display: block;
      margin-bottom: var(--spacing-md);
    }
    .card {
      background: var(--surface-color, #fff);
      border-radius: var(--radius-md, 8px);
      padding: var(--spacing-md, 16px);
      box-shadow: var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.1));
      border-left: 4px solid transparent;
      transition: box-shadow 0.2s ease, transform 0.2s ease;
      cursor: pointer;
    }
    .card:hover {
      box-shadow: var(--shadow-md, 0 4px 6px rgba(0,0,0,0.1));
      transform: translateY(-2px);
    }
    .card:active {
      transform: translateY(0);
      background: rgba(0,0,0,0.02);
    }
    .card.premium {
      border-left-color: var(--primary-color, #6200ee);
    }
    h3 { 
      margin: 0 0 var(--spacing-xs, 4px) 0; 
      font-size: var(--font-size-lg, 16px);
      color: var(--text-color);
    }
    p { 
      margin: 0; 
      font-size: var(--font-size-sm, 12px); 
      color: #666; 
    }

    /* Dark mode text adjustment */
    @media (prefers-color-scheme: dark) {
      p { color: #aaa; }
      .card:active { background: rgba(255,255,255,0.05); }
    }
  `;

  render() {
    return html`
      <div 
        class="card ${this.isPremium ? 'premium' : ''}" 
        role="button" 
        tabindex="0"
        @keydown="${(e: KeyboardEvent) => { if(e.key === 'Enter' || e.key === ' ') this.click(); }}"
      >
        <h3>${this.title}</h3>
        <p>${this.subtitle}</p>
        <slot></slot>
      </div>
    `;
  }
}
