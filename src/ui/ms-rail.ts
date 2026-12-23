import { html, css, nothing } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import type { ContentItem } from '../platform/types';
import './ms-card';
import './ms-icon';

/** A titled, sideways-scrolling row. Swipe on phones; arrows on a mouse. */
@customElement('ms-rail')
export class MsRail extends MsElement {
  @property() heading = '';
  @property() note = '';
  @property() href = '';
  @property({ attribute: false }) items: ContentItem[] = [];
  @property({ reflect: true }) look: 'stack' | 'poster' | 'square' = 'stack';
  @query('ul') private track!: HTMLElement;

  static styles = [base, css`
    ul { display: grid; grid-auto-flow: column; grid-auto-columns: min(72vw, 270px); gap: 18px; overflow-x: auto; scroll-snap-type: x proximity; scroll-padding: 4px;
      scrollbar-width: none; padding: 4px; margin: -4px; }
    :host([look='poster']) ul { grid-auto-columns: min(52vw, 208px); }
    :host([look='square']) ul { grid-auto-columns: min(42vw, 184px); }
    li { scroll-snap-align: start; }
    .arrows { display: none; gap: 6px; }
    @media (hover: hover) and (min-width: 760px) { .arrows { display: flex; } }
    .head { align-items: center; margin-bottom: 14px; }
    .right { display: flex; align-items: center; gap: 14px; }
    .note { margin-top: 2px; }
  `];

  private move(dir: number) {
    this.track.scrollBy({ left: dir * this.track.clientWidth * 0.85, behavior: 'smooth' });
  }

  render() {
    if (!this.items.length) return nothing;
    return html`
      <section aria-label=${this.heading}>
        <div class="head">
          <div><h2>${this.heading}</h2>${this.note ? html`<p class="muted small note">${this.note}</p>` : nothing}</div>
          <div class="right">
            ${this.href ? html`<a href=${this.href}>${this.t('See all', 'Bona tsohle')}<span class="sr">: ${this.heading}</span></a>` : nothing}
            ${this.items.length > 4 ? html`<div class="arrows">
              <button class="btn icon sm" aria-label="${this.t('Back', 'Morao')}" @click=${() => this.move(-1)}><ms-icon name="left"></ms-icon></button>
              <button class="btn icon sm" aria-label="${this.t('Forward', 'Pele')}" @click=${() => this.move(1)}><ms-icon name="right"></ms-icon></button>
            </div>` : nothing}
          </div>
        </div>
        <ul>${this.items.map((i) => html`<li><ms-card .item=${i} look=${this.look}></ms-card></li>`)}</ul>
      </section>`;
  }
}
