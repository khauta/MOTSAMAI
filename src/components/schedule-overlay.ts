import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { X, Play, Pause, Rewind, FastForward } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

@customElement('schedule-overlay')
export class ScheduleOverlay extends LitElement {
  @property({ type: Boolean }) isOpen = false;
  @property({ type: Boolean }) isPlaying = false;

  static styles = css`
    :host {
      display: block;
    }

    .overlay {
      position: fixed;
      inset: 0;
      z-index: 100;
      background-color: var(--background-color);
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100dvh;
    }

    .modal {
      position: relative;
      width: 100%;
      max-width: 430px;
      height: 100%;
      background-color: var(--surface-color);
      box-shadow: var(--shadow-lg);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    @media (min-width: 768px) {
      .modal {
        height: 932px;
        border-radius: 3rem;
        border: 1px solid var(--border-light);
      }
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--spacing-md) var(--spacing-lg);
      border-bottom: 1px solid var(--border-light);
      background-color: var(--surface-color);
      position: sticky;
      top: 0;
      z-index: 20;
    }

    h1 {
      font-size: var(--font-size-lg);
      font-weight: bold;
      color: var(--text-dark);
      margin: 0;
    }

    .close-btn {
      padding: var(--spacing-sm);
      border-radius: 50%;
      border: none;
      background: transparent;
      color: var(--text-dark);
      cursor: pointer;
      transition: background-color 0.2s;
    }
    .close-btn:hover {
      background-color: rgba(0,0,0,0.05); /* hover:bg-gray-100 */
    }

    main {
      flex: 1;
      overflow-y: auto;
      padding-bottom: 160px; /* pb-40 equivalent */
      scrollbar-width: none; /* scrollbar-hide */
    }
    main::-webkit-scrollbar {
      display: none;
    }

    .schedule-item {
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-md);
      padding: var(--spacing-md);
      border-bottom: 1px solid var(--border-light);
      transition: background-color 0.2s;
    }
    .schedule-item:hover, .schedule-item.active {
      background-color: rgba(0,0,0,0.02); /* hover:bg-white/50 equivalent on off-white */
    }
    .schedule-item.active {
      background-color: rgba(0,0,0,0.04);
    }

    .cover-img {
      width: 64px;
      height: 64px;
      object-fit: cover;
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-sm);
    }

    .item-details {
      flex: 1;
    }

    .item-title {
      font-weight: bold;
      font-size: 15px;
      color: var(--text-dark);
      line-height: 1.2;
      margin: 0 0 2px 0;
    }

    .item-subtitle {
      color: var(--text-gray);
      font-size: var(--font-size-sm);
      margin: 0 0 4px 0;
      line-height: 1.3;
    }

    .item-time {
      color: #9ca3af; /* gray-400 */
      font-size: var(--font-size-sm);
      margin: 0;
    }
    .item-time.on-air {
      color: var(--brand-orange);
      font-weight: 500;
    }

    .player-section {
      position: absolute;
      bottom: 0;
      width: 100%;
      background-color: var(--surface-color);
      padding: var(--spacing-md) var(--spacing-lg) /* pb-8 */ 32px;
      box-shadow: 0 -10px 30px rgba(0,0,0,0.05);
      border-top: 1px solid var(--border-light);
      box-sizing: border-box;
    }

    .live-indicator-row {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      margin-bottom: var(--spacing-xl);
    }

    .progress-bar-bg {
      flex: 1;
      height: 6px;
      background-color: var(--border-light);
      border-radius: 9999px;
      position: relative;
      overflow: hidden;
    }

    .progress-bar-fill {
      position: absolute;
      left: 0;
      top: 0;
      height: 100%;
      width: 25%;
      background-color: var(--brand-orange);
      border-radius: 9999px;
    }

    .progress-bar-thumb {
      position: absolute;
      left: 25%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 16px;
      height: 16px;
      background-color: var(--brand-orange);
      border-radius: 50%;
      border: 2px solid var(--surface-color);
      box-shadow: var(--shadow-sm);
    }

    .live-badge {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .pulse-dot {
      width: 10px;
      height: 10px;
      background-color: #00CED1;
      border-radius: 50%;
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: .5; }
    }

    .live-text {
      color: #00CED1;
      font-weight: 900;
      font-size: var(--font-size-sm);
      letter-spacing: 0.05em;
    }

    .controls-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 8px;
      margin-bottom: 40px;
    }

    .control-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      background: transparent;
      border: none;
      cursor: pointer;
      color: var(--text-dark);
      padding: 0;
    }
    .control-btn.disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .icon-wrapper {
      position: relative;
    }
    
    .icon-wrapper svg {
      transition: transform 0.1s;
    }
    .control-btn:not(.disabled):active .icon-wrapper svg {
      transform: scale(0.95);
    }

    .play-pause-btn {
      width: 64px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid var(--text-dark);
      border-radius: 50%;
      background: transparent;
      color: var(--text-dark);
      cursor: pointer;
      transition: background-color 0.2s;
    }
    .play-pause-btn:active {
      background-color: rgba(0,0,0,0.05);
    }

    .btn-label-center {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 8px;
      font-weight: bold;
      text-transform: uppercase;
      margin-top: 4px;
    }
    .btn-label-number {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 10px;
      font-weight: 900;
      margin-top: 4px;
    }
  `;

  private _close() {
    this.dispatchEvent(new CustomEvent('close-schedule', { bubbles: true, composed: true }));
  }

  render() {
    if (!this.isOpen) return html``;

    return html`
      <div class="overlay">
        <div class="modal">
          
          <header>
            <h1>Schedule</h1>
            <button @click=${this._close} class="close-btn">
              ${renderIcon(X, 'w-6 h-6')}
            </button>
          </header>

          <main>
            ${this._renderScheduleItems()}
          </main>

          <div class="player-section">
            ${this._renderPlayerControls()}
          </div>
        </div>
      </div>
    `;
  }

  private _renderScheduleItems() {
    return html`
      <div class="schedule-item hover">
        <img alt="Pete Tong's Hot Mix Cover" class="cover-img" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDViDPPx_V0kKbAeRZIXI9kNviP9VT14IaKhnIZ0dzlrdbg6ZlzriupXnPPPgfNmA7A08nvzaTsrj4U3zB4ikA1HCWPTWHNIVbLJUahrM8QUTcnPw_11oVbrYfeboRi2OPNVM6juufuR0QUkAkF4zmkzmcSuc9I9DavUH4tZHr92KfYEJbHVc5SOlJGKQVYV4-UDR7V9Td1jNFxx8YfY3n6aVA3nIzjYc-nHVkcdETdq8geQVQl6Z65dyNFe4lCZvJhQSDEIS9F4f4S"/>
        <div class="item-details">
          <h2 class="item-title">Pete Tong's Hot Mix</h2>
          <p class="item-subtitle">Samer Soltan</p>
          <p class="item-time">03:30 - 04:00</p>
        </div>
      </div>
      <div class="schedule-item hover">
        <img alt="Radio 1 Dance Party Starters Cover" class="cover-img" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCWHQxIm1LBWsSXxZhasMR_w8299VIiSK5pGbefnR6gnJMm3PEEQ0DFuKPa4_RTbRTA7L0dsDQ6rSH69X6i_iNkSMMLHDxhIQsIKMi17MTIY3HesKUdQkDxu_RdWxLrvMzL7yt8ARgy6Bd_8SHlnUVJsFK3h95OnWYlpR8cWbu-IjWfOfNywddwQyp3qAJVqFHL1U3diBvDLv1hfWD12XxklOnuj5W85tmmCAG9k54VY2vjoQIqtGQxN4l57WOdQ9ujwUCYrsULvHqO"/>
        <div class="item-details">
          <h2 class="item-title">Radio 1 Dance Party Starters</h2>
          <p class="item-subtitle">Sonny Fodera, Clemintine Douglas, Alexis Jordan...</p>
          <p class="item-time">04:00 - 05:00</p>
        </div>
      </div>
      <div class="schedule-item active">
        <img alt="Radio 1 Weekend Breakfast Cover" class="cover-img" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCWQ-sjvFZaXHmZqtOrvA5kPTMBBa1w9OFjm_LmbeaI2gpamhGcsDsETHtZ040PFgoPvtc7lZO8dTZ3MLo-vhrN2cBAqB0oPywl6ND4m6HIsn__uGHkrAmHBtsY81dMCHQc41oLOA00vmLNPZ7BDFdeiKqQvt1_eTJdwkdmWkBC9Ha2xaMvMc1ttGgKJKT70GVN8VM9n8piQCZZHPImFtHr7eiFZBMWLtz3PN8IMByAQmMEcKUaRy6gmg2Z4dUxzc6f7rRB6xM_tYHD"/>
        <div class="item-details">
          <h2 class="item-title">Radio 1 Weekend Breakfast</h2>
          <p class="item-subtitle">with James Cusack</p>
          <p class="item-time on-air">07:00 - 10:00 (On Air)</p>
        </div>
      </div>
    `;
  }

  private _renderPlayerControls() {
    return html`
      <div class="live-indicator-row">
        <div class="progress-bar-bg">
          <div class="progress-bar-fill"></div>
          <div class="progress-bar-thumb"></div>
        </div>
        <div class="live-badge">
          <div class="pulse-dot"></div>
          <span class="live-text">LIVE</span>
        </div>
      </div>
      <div class="controls-row">
        <button class="control-btn">
          <div class="icon-wrapper">
            ${renderIcon(Rewind, 'w-8 h-8')}
            <span class="btn-label-center">Start</span>
          </div>
        </button>
        <button class="control-btn">
          <div class="icon-wrapper">
            ${renderIcon(Rewind, 'w-10 h-10')}
            <span class="btn-label-number">20</span>
          </div>
        </button>
        <button class="play-pause-btn">
          ${this.isPlaying ? renderIcon(Pause, 'w-8 h-8') : renderIcon(Play, 'w-8 h-8 translate-x-1')}
        </button>
        <button class="control-btn disabled">
          <div class="icon-wrapper">
            ${renderIcon(FastForward, 'w-10 h-10')}
            <span class="btn-label-number">20</span>
          </div>
        </button>
        <button class="control-btn disabled">
          <div class="icon-wrapper">
            ${renderIcon(FastForward, 'w-8 h-8')}
            <span class="btn-label-center">Live</span>
          </div>
        </button>
      </div>
    `;
  }
}
