import { html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { categoryName } from './format';
import { content } from '../platform/content/repository';
import { itemHref } from '../platform/modules';
import type { Route } from '../platform/router';
import type { ContentItem } from '../platform/types';
import './ms-article';
import './ms-rail';

/** Films and sound that sit naturally beside each magazine. */
const COMPANIONS: Record<string, string[]> = {
  setso: ['stage-maseru', 'accordion-hour', 'highland-stories', 'hat-short'],
  maeto: ['mountain-kingdom', 'river-people', 'snow-short', 'mountain-kingdom-2'],
  tlhaho: ['river-people', 'mountain-kingdom', 'water-cycle', 'photosynthesis'],
  khoebo: ['side-hustle', 'market-short', 'student-room'],
  bophelo: ['pot-and-fire', 'dawn-songs', 'papa-moroho', 'likhobe'],
  boqapi: ['late-desk', 'podcast-4', 'linear', 'khotla'],
};

/** Shared by the magazine modules. A module needing more replaces `load` in its manifest. */
@customElement('magazine-view')
export class MagazineView extends MsElement {
  @property({ attribute: false }) route!: Route;
  @property() module = '';
  static styles = [base];

  render() {
    const [kind, id] = this.route.rest;
    if (kind === 'article') return html`<ms-article slug=${id}></ms-article>`;
    const category = kind === 'section' ? id : undefined;
    const items = content.query({ module: this.module, category });
    const lead = items.slice(0, 3);
    const rest = items.slice(3);
    const beside = (COMPANIONS[this.module] ?? []).map((c) => content.published(c)).filter((c): c is ContentItem => !!c && !!itemHref(c));
    return html`<div class="page">
      ${category ? html`<h1 class="title">${this.t(categoryName(category))}</h1>` : nothing}
      ${items.length ? html`<div class="mosaic">${lead.map((i, n) => html`<ms-card .item=${i} look=${n ? 'stack' : 'lead'}></ms-card>`)}</div>`
        : html`<ms-notice heading=${this.t('Nothing here yet', 'Ha ho letho hajoale')} text=${this.t('The first story in this section is still being written.', 'Pale ea pele e ntse e ngoloa.')}></ms-notice>`}
      ${rest.length ? html`<div class="grid">${rest.map((i) => html`<ms-card .item=${i}></ms-card>`)}</div>` : nothing}
      ${category ? nothing : html`<ms-rail heading=${this.t('Watch and listen', 'Shebella le ho mamela')} .items=${beside}></ms-rail>`}
    </div>`;
  }
}
