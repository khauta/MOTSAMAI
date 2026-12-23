import { html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { ago, categoryName, minutes, playable } from './format';
import { itemHref } from '../platform/modules';
import { availability } from '../platform/region';
import { progressOf } from '../platform/library';
import { onNow } from '../platform/schedule';
import type { ContentItem } from '../platform/types';
import './ms-art';
import './ms-icon';

/**
 * One card for all content.
 * stack: picture over text. row: small picture beside text. poster: tall picture.
 * square: sound. lead: largest, for the top of a page. text: headline only.
 */
@customElement('ms-card')
export class MsCard extends MsElement {
  @property({ attribute: false }) item!: ContentItem;
  @property({ reflect: true }) look: 'stack' | 'row' | 'poster' | 'square' | 'lead' | 'text' = 'stack';
  @property({ type: Number }) rank = 0;

  static styles = [base, css`
    a { display: grid; gap: 12px; height: 100%; align-content: start; }
    .pic { position: relative; border-radius: var(--radius-lg); overflow: hidden; }
    ms-art { aspect-ratio: 16 / 9; transition: transform .5s cubic-bezier(.16, 1, .3, 1); }
    a:hover ms-art { transform: scale(1.035); }
    h3 { font-size: 18px; font-weight: 700; }
    a:hover h3 { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; text-decoration-color: var(--primary-container); }
    .text { display: grid; gap: 6px; align-content: start; }
    .sum { color: var(--on-surface-variant); font-size: 15px; line-height: 1.5; }
    .meta { font-size: 14px; color: var(--on-surface-variant); display: flex; flex-wrap: wrap; gap: 2px 10px; align-items: center; }
    .corner { position: absolute; left: 8px; bottom: 8px; display: flex; gap: 6px; align-items: center; }
    .corner span { background: rgba(22, 12, 6, .88); color: #fff; font-size: 13px; font-weight: 600; padding: 3px 8px; border-radius: 6px; display: inline-flex; gap: 5px; align-items: center; }
    .corner .now { background: var(--live); color: #160c06; }
    .bar { position: absolute; inset: auto 0 0; height: 5px; background: rgba(0, 0, 0, .55); }
    .bar i { display: block; height: 100%; background: var(--primary-container); }
    .off ms-art { filter: grayscale(.85) brightness(.6); }

    :host([look='row']) a { grid-template-columns: 124px 1fr; gap: 14px; }
    :host([look='row']) h3 { font-size: 16px; }
    :host([look='row']) .sum { display: none; }
    :host([look='poster']) ms-art { aspect-ratio: 3 / 4; }
    :host([look='square']) ms-art { aspect-ratio: 1; }
    :host([look='square']) h3 { font-size: 16px; }
    :host([look='lead']) h3 { font-size: clamp(26px, 3.4vw, 40px); font-weight: 800; }
    :host([look='lead']) .sum { font-size: 17px; }
    :host([look='text']) a { grid-template-columns: auto 1fr; gap: 14px; padding: 14px 0; border-top: 1px solid var(--outline-variant); }
    .rank { font: 800 28px/1 var(--font-display); color: var(--primary-container); min-width: 28px; }
  `];

  render() {
    const i = this.item;
    if (!i) return nothing;
    const ok = availability(i).ok;
    const live = i.kind === 'live-tv' || i.kind === 'live-radio';
    const now = live ? onNow(i.id).now : undefined;
    const done = progressOf(i.id);
    const pic = this.look !== 'text';
    const compact = this.look === 'square' || this.look === 'poster';
    return html`
      <a href=${itemHref(i)} class=${ok ? '' : 'off'}>
        ${pic ? html`
          <div class="pic">
            <ms-art .seed=${i.series ?? i.id} .src=${i.image ?? ''}></ms-art>
            <div class="corner">
              ${!ok ? html`<span><ms-icon name="lock"></ms-icon>${this.t('Not in your area', 'Eseng sebakeng sena')}</span>`
                : live ? html`<span class="now">${this.t('Live', 'E phelang')}</span>`
                : playable(i) && i.duration ? html`<span><ms-icon name=${i.kind === 'audio' ? 'listen' : 'play'}></ms-icon>${minutes(i.duration)}</span>` : nothing}
              ${i.rights.exclusive && ok ? html`<span>${this.t('Only here', 'Mona feela')}</span>` : nothing}
            </div>
            ${done > 0.01 ? html`<div class="bar"><i style="width:${done * 100}%"></i></div>` : nothing}
          </div>` : this.rank ? html`<span class="rank">${this.rank}</span>` : html`<span></span>`}
        <div class="text">
          <h3>${this.t(i.title)}</h3>
          ${compact || this.look === 'text' ? nothing : html`<p class="sum">${now ? html`${this.t('Now', 'Joale')}: ${this.t(now.title)}` : this.t(i.summary)}</p>`}
          <p class="meta">
            ${live ? this.t(compact && now ? now.title : i.summary)
              : playable(i) ? html`<span>${i.source.name}</span>`
              : html`<span>${this.t(categoryName(i.category))}</span>${i.kind === 'article' ? html`<span>${ago(i.publishedAt, this.locale)}</span>` : nothing}`}
          </p>
        </div>
      </a>`;
  }
}
