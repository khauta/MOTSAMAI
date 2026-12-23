import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { Play, Pause, RotateCcw, RotateCw, SkipForward, Volume2 } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

@customElement('motsamai-audio-controller')
export class MotsamaiAudioController extends LitElement {
  @property({ type: Boolean }) isPlaying = false;
  @property({ type: Number }) currentTime = 0;
  @property({ type: Number }) duration = 0;
  @property({ type: Number }) volume = 1;
  @property({ type: Number }) speed = 1;
  @property({ type: Boolean }) isLive = false;

  static styles = css`
    :host {
      display: block;
      width: 100%;
      background-color: transparent;
      padding: var(--spacing-md) 0;
    }

    .controls-container {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
    }

    .buttons-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 380px;
      margin: 0 auto;
      width: 100%;
      padding: 0 var(--spacing-sm);
    }

    .control-btn {
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--spacing-xs);
      border-radius: 50%;
      transition: var(--transition-fast);
      position: relative;
    }

    .control-btn:hover {
      background-color: rgba(255, 255, 255, 0.08);
    }

    .control-btn:active {
      transform: scale(0.95);
    }

    .play-pause-btn {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background-color: var(--brand-orange, #FF5500);
      color: #ffffff;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 6px 20px rgba(255, 85, 0, 0.4);
      transition: var(--transition-fast);
    }

    .play-pause-btn:hover {
      background-color: #ff661a;
      transform: scale(1.04);
      box-shadow: 0 8px 24px rgba(255, 85, 0, 0.5);
    }

    .play-pause-btn:active {
      transform: scale(0.96);
    }

    .btn-label-center {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 8px;
      font-weight: 800;
      text-transform: uppercase;
      margin-top: 4px;
      pointer-events: none;
    }

    .btn-label-number {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 10px;
      font-weight: 900;
      margin-top: 4px;
      pointer-events: none;
    }

    /* Slider Container */
    .slider-row {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      max-width: 380px;
      margin: 0 auto;
      width: 100%;
      padding: 0 var(--spacing-sm);
    }

    .volume-box {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      flex: 1;
    }

    .volume-icon {
      opacity: 0.8;
      display: flex;
      align-items: center;
    }

    .volume-slider-wrapper {
      position: relative;
      flex: 1;
      height: 24px;
      display: flex;
      align-items: center;
    }

    .volume-input {
      width: 100%;
      height: 4px;
      border-radius: var(--radius-full);
      background-color: rgba(255, 255, 255, 0.2);
      appearance: none;
      outline: none;
      cursor: pointer;
    }

    .volume-input::-webkit-slider-thumb {
      appearance: none;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background-color: var(--brand-orange, #FF5500);
      border: 2px solid #ffffff;
      box-shadow: var(--shadow-sm);
      transition: transform 0.1s;
    }

    .volume-input::-webkit-slider-thumb:active {
      transform: scale(1.3);
    }

    .volume-input::-moz-range-thumb {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background-color: var(--brand-orange, #FF5500);
      border: 2px solid #ffffff;
      box-shadow: var(--shadow-sm);
      transition: transform 0.1s;
    }

    .volume-badge {
      font-size: 13px;
      font-weight: 800;
      padding: 4px 8px;
      border-radius: var(--radius-full);
      background-color: rgba(255, 255, 255, 0.1);
      width: 32px;
      text-align: center;
    }

    /* Speed Badge */
    .speed-btn {
      font-size: 13px;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: var(--radius-full);
      background-color: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.15);
      cursor: pointer;
      color: inherit;
      transition: var(--transition-fast);
      min-width: 42px;
      text-align: center;
    }

    .speed-btn:hover {
      background-color: rgba(255, 255, 255, 0.2);
    }

    .speed-btn:active {
      transform: scale(0.95);
    }
  `;

  private _togglePlay() {
    this.dispatchEvent(new CustomEvent('toggle-play', { bubbles: true, composed: true }));
  }

  private _seekTo(time: number) {
    this.dispatchEvent(new CustomEvent('seek', { detail: { time }, bubbles: true, composed: true }));
  }

  private _skipTime(seconds: number) {
    const newTime = Math.max(0, Math.min(this.duration || Infinity, this.currentTime + seconds));
    this._seekTo(newTime);
  }

  private _cycleSpeed() {
    const speeds = [1, 1.25, 1.5, 2];
    const currentIndex = speeds.indexOf(this.speed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    const nextSpeed = speeds[nextIndex];
    this.dispatchEvent(new CustomEvent('set-speed', { detail: { speed: nextSpeed }, bubbles: true, composed: true }));
  }

  private _handleVolumeInput(e: Event) {
    const target = e.target as HTMLInputElement;
    const volume = Number(target.value);
    this.dispatchEvent(new CustomEvent('set-volume', { detail: { volume }, bubbles: true, composed: true }));
  }

  render() {
    return html`
      <div class="controls-container">
        
        <!-- Controls Buttons Row -->
        <div class="buttons-row">
          
          <!-- Restart/Skip Start -->
          <button class="control-btn" @click=${() => this._seekTo(0)} aria-label="Skip to Start">
            <div class="icon-wrapper">
              ${renderIcon(RotateCcw, 'w-8 h-8')}
              <span class="btn-label-center">Start</span>
            </div>
          </button>

          <!-- Rewind 20s -->
          <button class="control-btn" @click=${() => this._skipTime(-20)} aria-label="Rewind 20 Seconds">
            <div class="icon-wrapper">
              ${renderIcon(RotateCcw, 'w-9 h-9')}
              <span class="btn-label-number">20</span>
            </div>
          </button>

          <!-- Large Circle Play/Pause Button -->
          <button class="play-pause-btn" @click=${this._togglePlay} aria-label="${this.isPlaying ? 'Pause' : 'Play'}">
            ${this.isPlaying 
              ? renderIcon(Pause, 'w-8 h-8 fill-current') 
              : renderIcon(Play, 'w-8 h-8 fill-current translate-x-0.5')
            }
          </button>

          <!-- Fast-Forward 20s -->
          <button class="control-btn" @click=${() => this._skipTime(20)} aria-label="Fast Forward 20 Seconds">
            <div class="icon-wrapper">
              ${renderIcon(RotateCw, 'w-9 h-9')}
              <span class="btn-label-number">20</span>
            </div>
          </button>

          <!-- Jump to Live -->
          <button class="control-btn ${!this.isLive ? 'disabled' : ''}" @click=${() => this._seekTo(this.duration)} ?disabled=${!this.isLive} aria-label="Jump to Live">
            <div class="icon-wrapper">
              ${renderIcon(SkipForward, 'w-8 h-8')}
              <span class="btn-label-center">Live</span>
            </div>
          </button>

        </div>

        <!-- Volume and Speed Slider Row -->
        <div class="slider-row">
          <div class="volume-box">
            <span class="volume-icon" aria-hidden="true">
              ${renderIcon(Volume2, 'w-5 h-5')}
            </span>
            <div class="volume-slider-wrapper">
              <input 
                class="volume-input"
                type="range" 
                min="0" 
                max="1" 
                step="0.05"
                .value=${String(this.volume)}
                @input=${this._handleVolumeInput}
                aria-label="Volume level"
              />
            </div>
            <span class="volume-badge" aria-label="Volume setting">
              ${Math.round(this.volume * 10)}
            </span>
          </div>

          <!-- Speed Cycle Button -->
          <button class="speed-btn" @click=${this._cycleSpeed} aria-label="Playback speed">
            ${this.speed}x
          </button>
        </div>

      </div>
    `;
  }
}
