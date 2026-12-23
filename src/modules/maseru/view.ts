import { html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement, base } from '../../ui';
import { content } from '../../platform/content/repository';
import { DISTRICTS, region } from '../../platform/region';
import type { Route } from '../../platform/router';
import { forecast, SKY } from '../leholimo/data';
import '../../components/live-feed';

@customElement('maseru-view')
export class MaseruView extends MsElement {
  @property({ attribute: false }) route!: Route;
  static styles = [base, css`
    .top { position: relative; min-height: 260px; border-radius: var(--radius-xxl); overflow: hidden; display: flex; align-items: end; padding: 28px; color: #fff; }
    .top ms-art { position: absolute; inset: 0; }
    .top::before { content: ''; position: absolute; inset: 0; z-index: 1; background: linear-gradient(transparent 10%, rgba(12, 6, 3, .92)); }
    .top > div { position: relative; z-index: 2; display: flex; flex-wrap: wrap; gap: 16px 28px; justify-content: space-between; align-items: end; width: 100%; }
    h1 { font-size: clamp(40px, 8vw, 76px); font-weight: 800; letter-spacing: -.035em; line-height: 1; }
  `];

  render() {
    const d = DISTRICTS.find((x) => x.code === this.route.rest[0]) ?? DISTRICTS[0];
    const wx = forecast(d.code, 1)[0];
    const capital = d.code === 'LS-A';
    const name = this.t(d.name);
    return html`<div class="page">
      <nav class="chips" aria-label=${this.t('Districts', 'Litereke')}>${DISTRICTS.map((x) => html`<a class="chip" href="/maseru/${x.code}" aria-current=${x.code === d.code ? 'page' : 'false'}>${this.t(x.name)}</a>`)}</nav>
      <section class="top"><ms-art seed="place-${d.code}" variant="maluti"></ms-art><div><div><h1>${name}</h1><p>${this.t('Main town', 'Toropo e kholo')}: ${d.town}</p></div>
        <div class="row"><a class="btn" href="/leholimo/${d.code}" style="background:rgba(12,6,3,.7)"><ms-icon name=${SKY[wx.sky].icon}></ms-icon>${wx.max}° ${this.t(SKY[wx.sky].name)}</a>
        ${region.value === d.code ? html`<span class="tag"><ms-icon name="check"></ms-icon>${this.t('Your district', 'Setereke sa hau')}</span>` : html`<button class="btn solid" @click=${() => region.set(d.code)}>${this.t('Make this my district', 'Etsa sena setereke sa ka')}</button>`}</div></div></section>
      <div class="split"><div class="grid">${[...content.query({ module: 'litaba', category: capital ? 'maseru' : 'lesotho' }), ...content.query({ module: 'litaba', category: 'lesotho' }), ...content.query({ module: 'maeto', limit: 2 }), ...content.query({ module: 'khoebo', limit: 2 })].filter((x, i, a) => a.indexOf(x) === i).map((i) => html`<ms-card .item=${i}></ms-card>`)}</div><live-feed max="4"></live-feed></div>
      <ms-rail heading=${this.t('Local radio', 'Seea-le-moea sa lehae')} href="/mamela/stations" .items=${content.query({ kind: 'live-radio' })}></ms-rail></div>`;
  }
}
