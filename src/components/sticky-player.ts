import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { Pause, Play } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';
import { RadioShow } from '../types';

@customElement('sticky-player')
export class StickyPlayer extends LitElement {
  @property({ type: Object }) show?: RadioShow;
  @property({ type: Boolean }) isPlaying = false;
  @property({ type: Number }) currentTime = 0;
  @property({ type: Number }) duration = 0;

  createRenderRoot() {
    return this;
  }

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

  render() {
    if (!this.show) return html``;

    const progressPercent = this.duration > 0 ? (this.currentTime / this.duration) * 100 : 0;

    return html`
      <div class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-40">
        <!-- Progress Bar Line -->
        <div 
          class="w-full h-1 bg-gray-200 cursor-pointer hover:h-2 transition-all group"
          @click=${this._handleSeek}
        >
          <div 
            class="h-full bg-[#ff4500] relative transition-all duration-100 ease-linear"
            style="width: ${progressPercent}%"
          >
              <div class="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#ff4500] rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        </div>

        <div class="flex items-center justify-between px-4 py-3 h-20" @click=${this._openSchedule}>
          <div class="flex flex-col justify-center overflow-hidden mr-4 cursor-pointer">
            <span class="font-bold text-black truncate text-base">
              ${this.show.title}
            </span>
            <span class="text-sm text-gray-600 truncate">
              ${this.show.description}
            </span>
          </div>

          <button 
            @click=${this._togglePlay}
            class="flex-shrink-0 w-12 h-12 flex items-center justify-center border-2 border-black rounded-full hover:bg-gray-50 transition-colors"
            aria-label="${this.isPlaying ? "Pause" : "Play"}"
          >
            ${this.isPlaying
        ? renderIcon(Pause, 'w-6 h-6 fill-black')
        : renderIcon(Play, 'w-6 h-6 fill-black translate-x-0.5')
      }
          </button>
        </div>
      </div>
    `;
  }
}
