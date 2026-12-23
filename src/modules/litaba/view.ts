import { html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement, base, categoryName } from '../../ui';
import { content } from '../../platform/content/repository';
import type { Route } from '../../platform/router';
import '../../ui/ms-article';
import '../../components/live-feed';

@customElement('litaba-view')
export class LitabaView extends MsElement {
  @property({ attribute: false }) route!: Route;
  static styles = [base, css`
    aside { display: grid; grid-template-columns: minmax(0, 1fr); gap: 32px; }
    ol.most { margin-top: 10px; }
    .wide { max-width: 760px; }
    live-feed.big { font-size: 18px; }
  `];

  render() {
    const [kind, id] = this.route.rest;
    if (kind === 'article') return html`<ms-article slug=${id}></ms-article>`;
    if (kind === 'live') {
      return html`<div class="page"><div class="split"><live-feed class="big" max="30"></live-feed>
        <aside><ms-rail heading=${this.t('Live now', 'E phelang')} .items=${content.query({ kind: ['live-tv', 'live-radio'], limit: 4 })}></ms-rail></aside></div></div>`;
    }
    const category = kind === 'section' ? id : undefined;
    const items = content.query({ module: 'litaba', category });
    if (category) {
      return html`<div class="page"><h1>${this.t(categoryName(category))}</h1>
        ${items.length ? html`<div class="grid">${items.map((i) => html`<ms-card .item=${i}></ms-card>`)}</div>`
          : html`<ms-notice icon="news" heading=${this.t('Nothing here yet', 'Ha ho letho hajoale')} text=${this.t('Check the top stories while this desk warms up.', 'Bala tse ka sehloohong.')}><a class="btn" href="/litaba">${this.t('Top stories', 'Tse ka sehloohong')}</a></ms-notice>`}</div>`;
    }
    const talk = [...content.query({ category: 'talk' }), ...content.query({ category: 'factual' }), ...content.query({ category: 'documentary' })];
    return html`<div class="page">
      <div class="split">
        <div class="mosaic">${items.slice(0, 3).map((i, n) => html`<ms-card .item=${i} look=${n ? 'stack' : 'lead'}></ms-card>`)}</div>
        <aside><live-feed max="4"></live-feed></aside>
      </div>
      <div class="grid">${items.slice(3, 7).map((i) => html`<ms-card .item=${i}></ms-card>`)}</div>
      <ms-rail heading=${this.t('Hear it, see it', 'Mamela, bona')} .items=${talk}></ms-rail>
      <section class="wide"><h2 class="title">${this.t('Worth your time', 'Tse lokelang nako ea hau')}</h2>
        <ol class="most">${['verify-photo', 'clinic-questions', 'mobile-money', 'solar-room', 'wetlands'].map((x) => content.published(x)).map((i, n) => (i ? html`<li><ms-card look="text" .rank=${n + 1} .item=${i}></ms-card></li>` : nothing))}</ol></section>
    </div>`;
  }
}
