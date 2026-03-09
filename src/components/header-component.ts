import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { User, Bell, Menu, Search } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

@customElement('header-component')
export class HeaderComponent extends LitElement {
  createRenderRoot() {
    return this; // Disable Shadow DOM for Tailwind
  }

  render() {
    return html`
      <header class="sticky top-0 z-50 bg-white border-b border-gray-100 px-4 h-16 flex items-center justify-between shadow-sm">
        <div class="flex items-center gap-4">
          <button aria-label="User Profile" class="p-1 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0">
            ${renderIcon(User, 'w-6 h-6 text-black')}
          </button>
          <button aria-label="Notifications" class="p-1 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0">
            ${renderIcon(Bell, 'w-6 h-6 text-black')}
          </button>
        </div>

        <div class="font-bold text-sm leading-tight tracking-wider text-black flex flex-col items-center flex-1 text-center">
          <span>LOGO</span>
          <span>PLACEHOLDER</span>
        </div>

        <div class="flex items-center gap-4">
          <button @click=${() => this.dispatchEvent(new CustomEvent('toggle-drawer', { bubbles: true, composed: true }))} aria-label="Menu" class="p-1 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0 md:hidden">
            ${renderIcon(Menu, 'w-6 h-6 text-black')}
          </button>
          <button aria-label="Search" class="p-1 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0">
            ${renderIcon(Search, 'w-6 h-6 text-black')}
          </button>
        </div>
      </header>
    `;
  }
}
