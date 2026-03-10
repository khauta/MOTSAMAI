import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('resume-prompt')
export class ResumePrompt extends LitElement {
    @property({ type: String }) showTitle = '';
    @property({ type: Number }) timestamp = 0;

    static styles = css`
        :host {
            display: block;
        }

        .overlay {
            position: fixed;
            inset: 0;
            z-index: 100;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(4px);
            padding: var(--spacing-md);
        }

        .modal {
            background-color: var(--surface-color);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-2xl);
            padding: var(--spacing-xl);
            max-width: 384px; /* max-w-sm */
            width: 100%;
            animation: popIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes popIn {
            0% { opacity: 0; transform: scale(0.95); }
            100% { opacity: 1; transform: scale(1); }
        }

        h3 {
            font-size: var(--font-size-xl);
            font-weight: bold;
            color: var(--text-dark);
            margin: 0 0 var(--spacing-sm) 0;
        }

        p {
            color: var(--text-gray);
            margin: 0 0 var(--spacing-xl) 0;
            line-height: 1.5;
        }

        .show-title {
            font-weight: bold;
            color: var(--text-dark);
        }

        .actions {
            display: flex;
            gap: var(--spacing-md);
        }

        button {
            flex: 1;
            padding: var(--spacing-sm) var(--spacing-md);
            border-radius: var(--radius-sm);
            font-weight: bold;
            font-size: var(--font-size-base);
            cursor: pointer;
            transition: all 0.2s;
            border: none;
        }

        .btn-dismiss {
            background-color: transparent;
            color: var(--text-gray);
        }
        .btn-dismiss:hover {
            background-color: rgba(0,0,0,0.05); /* hover:bg-gray-100 */
        }

        .btn-resume {
            background-color: var(--brand-orange);
            color: white;
            box-shadow: var(--shadow-sm);
        }
        .btn-resume:hover {
            background-color: #e03e00; /* Darker orange */
        }
    `;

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
      <div class="overlay">
        <div class="modal">
          <h3>Resume Playback?</h3>
          <p>
            You were listening to <span class="show-title">"${this.showTitle}"</span>. 
            Would you like to pick up where you left off?
          </p>
          
          <div class="actions">
            <button @click=${this._handleDismiss} class="btn-dismiss">
              No, Thanks
            </button>
            <button @click=${this._handleResume} class="btn-resume">
              Resume
            </button>
          </div>
        </div>
      </div>
    `;
    }
}
