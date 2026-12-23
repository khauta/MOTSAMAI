import { html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { MsElement } from '../ui/base';
import { X, Download } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

@customElement('pwa-install-prompt')
export class PwaInstallPrompt extends MsElement {
    @state() private showPrompt = false;
    private deferredPrompt: any = null;
    private installDelay = 3 * 60 * 1000; // 3 minutes in milliseconds

    static styles = css`
        :host {
            display: block;
        }

        .overlay {
            position: fixed;
            inset: 0;
            z-index: 1000;
            display: flex;
            align-items: flex-end;
            justify-content: center;
            background-color: rgba(0, 0, 0, 0.4);
            backdrop-filter: blur(2px);
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s ease-in-out;
        }

        .overlay.visible {
            opacity: 1;
            pointer-events: auto;
        }

        .bottom-sheet {
            background-color: var(--surface-color, #ffffff);
            width: 100%;
            max-width: 500px;
            border-radius: var(--radius-lg, 16px) var(--radius-lg, 16px) 0 0;
            padding: var(--spacing-xl, 24px);
            box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
            transform: translateY(100%);
            transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            display: flex;
            flex-direction: column;
            gap: var(--spacing-md, 16px);
            padding-bottom: calc(var(--spacing-xl, 24px) + env(safe-area-inset-bottom));
        }

        .overlay.visible .bottom-sheet {
            transform: translateY(0);
        }

        .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        h3 {
            margin: 0;
            font-size: var(--font-size-xl, 20px);
            color: var(--text-dark, #111111);
            font-weight: bold;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .close-btn {
            background: transparent;
            border: none;
            color: var(--text-gray, #555555);
            padding: 8px;
            cursor: pointer;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background-color 0.2s;
        }

        .close-btn:hover {
            background-color: rgba(0, 0, 0, 0.05);
        }

        p {
            margin: 0;
            color: var(--text-gray, #555555);
            font-size: var(--font-size-base, 16px);
            line-height: 1.5;
        }

        .actions {
            display: flex;
            gap: var(--spacing-md, 16px);
            margin-top: var(--spacing-sm, 8px);
        }

        button {
            flex: 1;
            padding: 14px var(--spacing-md, 16px);
            border-radius: 9999px;
            font-weight: bold;
            font-size: var(--font-size-base, 16px);
            cursor: pointer;
            border: none;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }

        .btn-dismiss {
            background-color: var(--surface-container-highest);
            color: var(--text-dark, #111111);
        }

        .btn-dismiss:hover {
            background-color: var(--surface-bright);
        }

        .btn-install {
            background-color: var(--brand-orange, #FF5500);
            color: var(--ink);
            box-shadow: 0 4px 6px -1px rgba(255, 85, 0, 0.2);
        }

        .btn-install:hover {
            background-color: var(--primary-color);
        }
    `;

    connectedCallback() {
        super.connectedCallback();
        
        // Listen for the beforeinstallprompt event globally
        window.addEventListener('beforeinstallprompt', (e) => {
            // Prevent Chrome 67 and earlier from automatically showing the prompt
            e.preventDefault();
            // Stash the event so it can be triggered later.
            this.deferredPrompt = e;
            
            // Check if we haven't already dismissed it recently (optional enhancement)
            const hasDismissed = localStorage.getItem('sounds-radio-pwa-dismissed');
            
            if (!hasDismissed) {
                // Set the 3 minute timer
                setTimeout(() => {
                    this.showPrompt = true;
                }, this.installDelay);
            }
        });

        // Also listen for successful installation to clean up
        window.addEventListener('appinstalled', () => {
            this.showPrompt = false;
            this.deferredPrompt = null;
            console.log('PWA was installed');
        });
    }

    private _dismiss() {
        this.showPrompt = false;
        // Remember that the user dismissed it so we don't nag them again this session
        localStorage.setItem('sounds-radio-pwa-dismissed', 'true');
    }

    private async _installApp() {
        if (!this.deferredPrompt) {
            // Fallback if event isn't available but user clicks somehow
            alert(this.t('To install, use your browser’s “Add to Home Screen” option.', 'Ho kenya, sebelisa khetho ea “Add to Home Screen” sebatling sa hau.'));
            return;
        }

        // Show the install prompt
        this.deferredPrompt.prompt();

        // Wait for the user to respond to the prompt
        const { outcome } = await this.deferredPrompt.userChoice;
        console.log(`User response to the install prompt: ${outcome}`);

        // We've used the prompt, and can't use it again, throw it away
        this.deferredPrompt = null;
        this.showPrompt = false;
    }

    render() {
        return html`
            <div class="overlay ${this.showPrompt ? 'visible' : ''}">
                <div class="bottom-sheet">
                    <div class="header">
                        <h3>
                            ${renderIcon(Download, 'w-6 h-6')}
                            ${this.t('Install Motsamai', 'Kenya Motsamai mohaleng')}
                        </h3>
                        <button class="close-btn" @click=${this._dismiss} aria-label=${this.t('Close', 'Koala')}>
                            ${renderIcon(X, 'w-6 h-6')}
                        </button>
                    </div>
                    
                    <p>
                        ${this.t('Put Motsamai on your home screen. It opens faster, fills the screen and plays your downloads offline.', 'Beha Motsamai skrineng sa mohala oa hau. E buleha kapele, e tlala skrine, ’me e bapala tseo u li jarolotseng ntle le marang-rang.')}
                    </p>

                    <div class="actions">
                        <button class="btn-dismiss" @click=${this._dismiss}>
                            ${this.t('Not now', 'Eseng hona joale')}
                        </button>
                        <button class="btn-install" @click=${this._installApp}>
                            ${this.t('Install', 'Kenya')}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
}
