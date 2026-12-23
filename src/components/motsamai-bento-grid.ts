import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

@customElement('motsamai-bento-grid')
export class MotsamaiBentoGrid extends LitElement {
  @property({ type: String }) title = 'Morning Devotion: A New Light';
  @property({ type: String }) subtitle = '4.2M views • 12 mins';
  @property({ type: String }) imageUrl = '';
  @property({ type: String }) badge = '';
  @property({ type: String }) badgeType = 'primary'; // 'primary' or 'secondary'

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .bento-card {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      border-radius: var(--radius-xl);
      border: 1px solid rgba(255, 255, 255, 0.05);
      background-color: var(--surface-container);
      overflow: hidden;
      cursor: pointer;
      box-shadow: var(--shadow-md);
      transition: var(--transition-smooth);
    }

    .bento-card:hover {
      border-color: rgba(255, 122, 0, 0.4);
      transform: translateY(-2px);
      box-shadow: 0 12px 30px rgba(255, 122, 0, 0.1);
    }

    .card-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .bento-card:hover .card-img {
      transform: scale(1.08);
    }

    .content-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(22, 12, 6, 0.95) 0%, rgba(22, 12, 6, 0.3) 60%, rgba(22, 12, 6, 0) 100%);
      padding: var(--spacing-lg);
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      z-index: 5;
    }

    .badge {
      font-family: var(--font-technical);
      font-size: 10px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: var(--radius-sm);
      width: fit-content;
      margin-bottom: var(--spacing-sm);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #ffffff;
    }

    .badge.primary {
      background-color: var(--primary-container);
    }

    .badge.secondary {
      background-color: var(--secondary-container);
      color: var(--on-secondary-container);
    }

    h3 {
      font-family: var(--font-display);
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.25;
      margin: 0 0 var(--spacing-xs) 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    p {
      font-family: var(--font-body);
      font-size: 13px;
      color: var(--on-surface-variant);
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `;

  render() {
    return html`
      <div class="bento-card">
        <img 
          class="card-img" 
          src="${ifDefined(this.imageUrl)}" 
          alt="${this.title}"
          loading="lazy"
        />
        
        <div class="content-overlay">
          ${this.badge ? html`
            <span class="badge ${this.badgeType}">
              ${this.badge}
            </span>
          ` : null}
          <h3>${this.title}</h3>
          <p>${this.subtitle}</p>
        </div>
      </div>
    `;
  }
}
