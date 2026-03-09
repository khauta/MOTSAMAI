import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { RadioShow } from '../types';

@customElement('up-next')
export class UpNext extends LitElement {
    @property({ type: Object }) show?: RadioShow;

    createRenderRoot() {
        return this;
    }

    render() {
        if (!this.show) return html``;

        return html`
      <div class="px-4 py-6 bg-white border-t border-gray-100 pb-32">
        <div class="mb-2">
          <span class="text-xs font-bold uppercase tracking-wide text-black">
            Up Next:
          </span>
          <span class="text-xs font-medium text-gray-600 ml-1">
            ${this.show.startTime} - ${this.show.endTime}
          </span>
        </div>
        
        <h3 class="text-lg font-bold text-black mb-1">
          ${this.show.title}
        </h3>
        
        <p class="text-gray-700 text-sm leading-relaxed">
          ${this.show.description}
        </p>

        <div class="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-500 truncate">
           Produced by the nivo acting the world on roo | Radio 1
        </div>
      </div>
    `;
    }
}
