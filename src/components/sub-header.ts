import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('sub-header')
export class SubHeader extends LitElement {
    createRenderRoot() {
        return this;
    }

    render() {
        return html`
      <div class="flex items-center justify-start gap-6 px-4 py-4 border-b border-gray-100 text-sm font-bold tracking-wide text-gray-500 overflow-x-auto whitespace-nowrap scrollbar-hide">
        <button class="text-black border-b-2 border-black pb-0.5">SubHeader 1</button>
        <button class="hover:text-black transition-colors">SubHeader 2</button>
        <button class="hover:text-black transition-colors">SubHeader 3</button>
      </div>
    `;
    }
}
