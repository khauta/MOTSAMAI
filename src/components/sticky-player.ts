import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { Pause, Play, SkipBack, SkipForward } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';
import { RadioShow } from '../types';

@customElement('sticky-player')
export class StickyPlayer extends LitElement {
  @property({ type: Object }) show?: RadioShow;
  @property({ type: Boolean }) isPlaying = false;
  @property({ type: Number }) currentTime = 0;
  @property({ type: Number }) duration = 0;

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }
    footer {
      position: fixed;
      bottom: 0;
      left: 0;
      width: 100%;
      background-color: var(--surface-color);
      box-shadow: 0 -4px 6px -1px rgba(0,0,0,0.1);
      z-index: 50;
      border-top: 2px solid var(--border-light);
    }
    
    .progress-track {
      position: relative;
      width: 100%;
      height: 2px;
      background-color: #e5e7eb; /* gray-200 */
      cursor: pointer;
      transition: height 0.2s;
    }
    .progress-track:hover {
      height: 4px;
    }
    
    .progress-fill {
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      background-color: var(--brand-orange);
      transition: width 0.1s linear;
    }

    .player-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--spacing-sm) var(--spacing-md);
      cursor: pointer;
    }

    .track-info {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      max-width: 70%;
    }

    .track-title {
      font-weight: bold;
      font-size: var(--font-size-sm);
      color: var(--text-dark);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .track-desc {
      font-size: 10px; /* xs equivalent */
      color: var(--text-gray);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .play-btn {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      border: 2px solid var(--text-dark);
      color: var(--text-dark);
      background-color: transparent;
      transition: background-color 0.2s;
      flex-shrink: 0;
      cursor: pointer;
      z-index: 10;
    }
    .play-btn:hover {
      background-color: rgba(0,0,0,0.05); /* hover:bg-gray-100 */
    }

    .skip-btn {
      background: none;
      border: none;
      color: var(--text-gray);
      cursor: pointer;
      padding: var(--spacing-xs);
      z-index: 10;
      transition: color 0.2s;
    }
    .skip-btn:hover {
      color: var(--text-dark);
    }
    .controls-group {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
    }
  `;

  private _togglePlay() {
    this.dispatchEvent(new CustomEvent('toggle-play', {
      bubbles: true,
      composed: true
    }));
  }

  private _handleSeek(e: MouseEvent) {
    const progressBar = e.currentTarget as HTMLElement;
    const rect = progressBar.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    const seekTime = percentage * (this.duration || 1);

    this.dispatchEvent(new CustomEvent('seek', {
      detail: { time: seekTime },
      bubbles: true,
      composed: true
    }));
  }

  private _openSchedule(e: Event) {
    // Prevent opening if clicking buttons
    if ((e.target as HTMLElement).closest('button')) return;

    this.dispatchEvent(new CustomEvent('open-schedule', {
      bubbles: true,
      composed: true
    }));
  }

  private _skipTime(seconds: number, e: Event) {
    e.stopPropagation();
    const newTime = Math.max(0, Math.min(this.duration || Infinity, this.currentTime + seconds));
    this.dispatchEvent(new CustomEvent('seek', {
      detail: { time: newTime },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    if (!this.show) return html``;

    const progressPercent = this.duration > 0 ? (this.currentTime / this.duration) * 100 : 0;

    return html`
      <footer data-purpose="sticky-player">
        <!-- Progress Bar at the top of the footer -->
        <div class="progress-track" @click=${this._handleSeek}>
          <div class="progress-fill" style="width: ${progressPercent}%;"></div>
        </div>
        <!-- Player Controls Content -->
        <div class="player-controls" @click=${this._openSchedule}>
          <!-- Track Info Mini -->
          <div class="track-info">
            <span class="track-title">${this.show.title}</span>
            <span class="track-desc">${this.show.description}</span>
          </div>
          <!-- Mini Play/Pause Button -->
          <div class="controls-group">
              <button @click=${(e: Event) => this._skipTime(-15, e)} aria-label="Skip Back 15s" class="skip-btn">
                ${renderIcon(SkipBack, 'w-5 h-5')}
              </button>
              <button @click=${this._togglePlay} aria-label="Play/Pause" class="play-btn">
                ${this.isPlaying ? renderIcon(Pause, 'w-4 h-4 fill-current') : renderIcon(Play, 'w-4 h-4 fill-current translate-x-0.5')}
              </button>
              <button @click=${(e: Event) => this._skipTime(15, e)} aria-label="Skip Forward 15s" class="skip-btn">
                ${renderIcon(SkipForward, 'w-5 h-5')}
              </button>
          </div>
        </div>
      </footer>
    `;
  }
}
