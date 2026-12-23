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
      background-color: var(--brand-blue, #103E7A);
      color: #ffffff;
    }
    nav {
      display: flex;
      align-items: center;
      gap: var(--spacing-lg);
      padding: var(--spacing-sm) var(--spacing-md);
      overflow-x: auto;
      white-space: nowrap;
      /* hide scrollbar */
      -ms-overflow-style: none;
      scrollbar-width: none;
    }
    nav::-webkit-scrollbar {
      display: none;
    }
    a {
      color: #ffffff;
      text-decoration: none;
      font-size: var(--font-size-base);
      font-weight: 600;
      padding: var(--spacing-sm) 0;
      position: relative;
      opacity: 0.8;
      transition: opacity 0.2s;
    }
    a.active {
      opacity: 1;
    }
    a.active::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 3px;
      background-color: var(--secondary-color);
    }
    a:hover {
      opacity: 1;
    }
    .search-container {
      margin-left: auto;
      display: flex;
      align-items: center;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      padding: 4px 12px;
      cursor: pointer;
    }
    .search-container:hover {
      background: rgba(255, 255, 255, 0.2);
    }
    .search-container span {
      font-size: var(--font-size-sm);
      font-weight: 500;
      margin-right: 8px;
    }
    svg {
      width: 16px;
      height: 16px;
    }
  `;

    render() {
        return html`
      <nav data-purpose="primary-navigation">
        <a href="#" class="active" aria-current="page">Home</a>
        <a href="#">Music</a>
        <a href="#" @click=${(e: Event) => { e.preventDefault(); this.dispatchEvent(new CustomEvent('open-podcasts', { bubbles: true, composed: true })); }}>Podcasts</a>
        <a href="#">My Sounds</a>
        
        <div class="search-container" aria-label="Search" @click=${() => this.dispatchEvent(new CustomEvent('open-search', { bubbles: true, composed: true }))}>
            <span>Search</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-search"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </div>
      </nav>
    `;
    }
}
