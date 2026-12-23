import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { Play, Pause, Share2, Heart, Eye } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

@customElement('motsamai-media-card')
export class MotsamaiMediaCard extends LitElement {
  @property({ type: String }) title = '';
  @property({ type: String }) subtitle = '';
  @property({ type: String }) timeLabel = '';
  @property({ type: String }) imageUrl = '';
  @property({ type: String }) mediaId = '';
  @property({ type: Boolean }) isPlaying = false;
  @property({ type: Boolean }) isLive = false;
  @property({ type: Number }) viewsCount = 0;
  @property({ type: Boolean }) isLiked = false;

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .card-container {
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-md);
      padding: var(--spacing-md);
      border-bottom: 1px solid var(--border-light);
      background-color: var(--surface-color);
      transition: var(--transition-fast);
    }

    .card-container:hover {
      background-color: rgba(0,0,0,0.02);
    }

    .card-container.active {
      background-color: rgba(255, 85, 0, 0.04);
    }

    .thumbnail-box {
      width: 72px;
      height: 72px;
      position: relative;
      border-radius: var(--radius-sm);
      overflow: hidden;
      box-shadow: var(--shadow-sm);
      flex-shrink: 0;
      background-color: var(--border-light);
    }

    .thumbnail-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .details-box {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0; /* truncate support */
    }

    .title-txt {
      font-weight: 700;
      font-size: 15px;
      color: var(--text-dark);
      margin: 0 0 2px 0;
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .subtitle-txt {
      color: var(--text-gray);
      font-size: var(--font-size-sm);
      margin: 0 0 6px 0;
      line-height: 1.35;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .time-badge {
      font-size: 12px;
      font-weight: 500;
      color: var(--text-gray);
      margin: 0;
    }

    .time-badge.live {
      color: var(--brand-orange);
      font-weight: 700;
    }

    .actions-deck {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-top: 4px;
    }

    .action-btn {
      background: none;
      border: none;
      padding: 4px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-gray);
      transition: var(--transition-fast);
    }

    .action-btn:hover {
      color: var(--text-dark);
      transform: scale(1.08);
    }

    .action-btn:active {
      transform: scale(0.95);
    }

    .action-btn.play {
      color: var(--brand-orange);
    }

    .action-btn.share {
      color: #25D366; /* WhatsApp active green */
    }

    .action-btn.like.liked {
      color: #e11d48; /* Red heart */
    }

    .views-counter {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      font-weight: 600;
      color: var(--text-gray);
    }
  `;

  private _onPlay() {
    this.dispatchEvent(new CustomEvent('play-media', {
      detail: { mediaId: this.mediaId },
      bubbles: true,
      composed: true
    }));
  }

  private _onShare(e: Event) {
    e.stopPropagation();
    this.dispatchEvent(new CustomEvent('share-media', {
      detail: { mediaId: this.mediaId },
      bubbles: true,
      composed: true
    }));
  }

  private _onLike(e: Event) {
    e.stopPropagation();
    this.isLiked = !this.isLiked;
    this.dispatchEvent(new CustomEvent('like-media', {
      detail: { mediaId: this.mediaId, liked: this.isLiked },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    return html`
      <div class="card-container ${this.isPlaying ? 'active' : ''}">
        
        <!-- Left Thumbnail -->
        <div class="thumbnail-box">
          <img 
            class="thumbnail-img" 
            src="${ifDefined(this.imageUrl)}" 
            alt="${this.title}"
            loading="lazy"
          />
        </div>

        <!-- Center Details and Action deck -->
        <div class="details-box">
          <h3 class="title-txt">${this.title}</h3>
          <p class="subtitle-txt">${this.subtitle}</p>
          <p class="time-badge ${this.isLive ? 'live' : ''}">
            ${this.timeLabel}
          </p>

          <div class="actions-deck">
            
            <!-- Play/Pause small trigger -->
            <button class="action-btn play" @click=${this._onPlay} aria-label="Play item">
              ${this.isPlaying ? renderIcon(Pause, 'w-5 h-5 fill-current') : renderIcon(Play, 'w-5 h-5 fill-current')}
            </button>

            <!-- Share trigger -->
            <button class="action-btn share" @click=${this._onShare} aria-label="Share via WhatsApp">
              ${renderIcon(Share2, 'w-5 h-5')}
            </button>

            <!-- Like trigger -->
            <button class="action-btn like ${this.isLiked ? 'liked' : ''}" @click=${this._onLike} aria-label="Like item">
              ${this.isLiked ? renderIcon(Heart, 'w-5 h-5 fill-current') : renderIcon(Heart, 'w-5 h-5')}
            </button>

            <!-- Dynamic Views Counter from Firestore -->
            ${this.viewsCount > 0 ? html`
              <div class="views-counter" aria-label="${this.viewsCount} views">
                ${renderIcon(Eye, 'w-4 h-4')}
                <span>${this.viewsCount}</span>
              </div>
            ` : null}

          </div>
        </div>

      </div>
    `;
  }
}
