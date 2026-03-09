import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('resume-prompt')
export class ResumePrompt extends LitElement {
    @property({ type: String }) showTitle = '';
    @property({ type: Number }) timestamp = 0;

    createRenderRoot() {
        return this;
    }

    private _handleResume() {
        this.dispatchEvent(new CustomEvent('resume', {
            bubbles: true,
            composed: true
        }));
    }

    private _handleDismiss() {
        this.dispatchEvent(new CustomEvent('dismiss', {
            bubbles: true,
            composed: true
        }));
    }

    render() {
        if (!this.showTitle) return html``;

        return html`
      <div class="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full animate-in fade-in zoom-in duration-200">
          <h3 class="text-xl font-bold text-black mb-2">Resume Playback?</h3>
          <p class="text-gray-600 mb-6">
            You were listening to <span class="font-bold text-black">"${this.showTitle}"</span>. 
            Would you like to pick up where you left off?
          </p>
          
          <div class="flex gap-3">
            <button
              @click=${this._handleDismiss}
              class="flex-1 px-4 py-2 text-gray-600 font-bold hover:bg-gray-100 rounded-lg transition-colors"
            >
              No, Thanks
            </button>
            <button
              @click=${this._handleResume}
              class="flex-1 px-4 py-2 bg-[#ff4500] text-white font-bold hover:bg-[#e03e00] rounded-lg transition-colors shadow-sm"
            >
              Resume
            </button>
          </div>
        </div>
      </div>
    `;
    }
}
