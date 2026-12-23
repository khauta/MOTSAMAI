import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { localizationService } from '../services/localization.service';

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
            right: 16px;
            left: 16px;
            bottom: calc(var(--player-h) + 76px);
            z-index: 58;
            display: flex;
            justify-content: flex-end;
            pointer-events: none;
        }

        .modal {
            background-color: var(--surface-container-highest);
            pointer-events: auto;
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-2xl);
            padding: 20px;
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
            margin: 0 0 14px 0;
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
            color: var(--ink);
            box-shadow: var(--shadow-sm);
        }
        .btn-resume:hover {
            background-color: var(--primary-color);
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

        const t = localizationService.getDictionary();
        return html`
      <div class="overlay">
        <div class="modal" role="region" aria-label=${t.resumeConfirm}>
          <h3>${this.showTitle}</h3>
          <p>${t.resumePrompt}</p>
          <div class="actions">
            <button @click=${this._handleDismiss} class="btn-dismiss">${t.dismiss}</button>
            <button @click=${this._handleResume} class="btn-resume">${t.resumeConfirm}</button>
          </div>
        </div>
      </div>
    `;
    }
}
