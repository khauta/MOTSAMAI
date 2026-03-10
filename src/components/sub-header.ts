import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { ChevronDown } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

@customElement('sub-header')
export class SubHeader extends LitElement {
    static styles = css`
    :host {
      display: block;
      width: 100%;
    }
    section {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--spacing-sm) var(--spacing-md);
      border-bottom: 1px solid var(--border-light);
      background-color: var(--surface-color);
    }
    h1 {
      font-size: 32px;
      font-weight: 800;
      color: var(--brand-orange);
      letter-spacing: -0.05em;
      margin: 0;
      line-height: 1;
    }
    button {
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--text-dark);
      background: transparent;
      border: none;
      padding: 0;
      cursor: pointer;
      transition: opacity 0.2s;
    }
    button:hover {
      opacity: 0.7;
    }
    svg {
      width: 16px;
      height: 16px;
    }
  `;



    render() {
        return html`
      <section data-purpose="brand-subheader">
        <h1>SOUNDS</h1>
        <button aria-label="Dropdown Menu">
            Menu
            ${renderIcon(ChevronDown)}
        </button>
      </section>
    `;
    }
}
