import { html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement, base, categoryName } from '../../ui';
import { content } from '../../platform/content/repository';
import type { Route } from '../../platform/router';
import { RECIPES } from './recipes';

const UNITS: Record<string, string> = { tbsp: 'khaba e kholo', tsp: 'khabana', 'to taste': 'ho latela tatso', 'for frying': 'ea ho hadika' };

@customElement('lijo-view')
export class LijoView extends MsElement {
  @property({ attribute: false }) route!: Route;
  @state() private people = 4;
  @state() private category = '';

  static styles = [base, css`
    .r { display: grid; gap: 28px; }
    @media (min-width: 900px) { .r { grid-template-columns: 340px 1fr; } .r header { grid-column: 1 / -1; } }
    header { display: grid; gap: 14px; }
    header h1 { font-size: clamp(32px, 6vw, 56px); font-weight: 800; }
    header ms-art { aspect-ratio: 21 / 8; border-radius: var(--radius-xl); }
    .for { display: flex; align-items: center; gap: 10px; margin: 10px 0 14px; font-weight: 700; }
    .ing li { display: flex; justify-content: space-between; gap: 14px; padding: 11px 0; border-top: 1px solid var(--outline-variant); }
    .do { display: grid; gap: 18px; counter-reset: d; font-size: 18px; line-height: 1.6; }
    .do li { counter-increment: d; display: grid; grid-template-columns: 34px 1fr; }
    .do li::before { content: counter(d); font: 800 22px/1.3 var(--font-display); color: var(--primary-container); }
  `];

  render() {
    const [kind, id] = this.route.rest;
    if (kind === 'recipe') {
      const i = content.published(id);
      const r = RECIPES[id];
      if (!i || !r) return html`<div class="page"><ms-notice icon="food" heading=${this.t('That recipe is not on the stove', 'Risepe eo ha e eo')}><a class="btn" href="/lijo">${this.t('All recipes', 'Lirisepe tsohle')}</a></ms-notice></div>`;
      const qty = (n: number) => { const v = (n * this.people) / 4; const w = Math.floor(v); const f = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[Math.round((v - w) * 4) / 4]; return v >= 20 ? String(Math.round(v / 5) * 5) : f ? `${w || ''}${f}` : String(Math.round(v) || 1); };
      return html`<div class="page"><div class="r"><header><ms-art seed=${id}></ms-art><h1>${this.t(i.title)}</h1><p class="lead">${this.t(i.summary)}</p><p class="row"><span class="tag"><ms-icon name="clock"></ms-icon>${this.t(r.time)}</span></p><ms-actions .item=${i}></ms-actions></header>
        <section><h2 class="title">${this.t('You need', 'U hloka')}</h2><div class="for"><button class="btn icon sm" aria-label=${this.t('Fewer people', 'Fokotsa')} ?disabled=${this.people <= 2} @click=${() => (this.people -= 2)}>−</button><span class="num" role="status">${this.t(`For ${this.people}`, `Batho ba ${this.people}`)}</span><button class="btn icon sm" aria-label=${this.t('More people', 'Eketsa')} ?disabled=${this.people >= 20} @click=${() => (this.people += 2)}>+</button></div>
          <ul class="ing">${r.need.map(([n, unit, what]) => html`<li><span>${this.t(what)}</span><b class="num">${n ? `${qty(n)} ${this.t(unit, UNITS[unit])}` : this.t(unit, UNITS[unit])}</b></li>`)}</ul></section>
        <section><h2 class="title" style="margin-bottom:16px">${this.t('How to make it', 'Mokhoa')}</h2><ol class="do">${r.steps.map((s) => html`<li><p>${this.t(s)}</p></li>`)}</ol></section></div></div>`;
    }
    const all = content.query({ module: 'lijo' });
    const list = all.filter((i) => !this.category || i.category === this.category);
    return html`<div class="page"><div class="chips"><button class="chip" aria-pressed=${!this.category} @click=${() => (this.category = '')}>${this.t('All', 'Tsohle')}</button>${[...new Set(all.map((i) => i.category))].map((c) => html`<button class="chip" aria-pressed=${this.category === c} @click=${() => (this.category = c)}>${this.t(categoryName(c))}</button>`)}</div>
      ${this.category ? nothing : html`<div class="mosaic">${list.slice(0, 3).map((i, n) => html`<ms-card .item=${i} look=${n ? 'stack' : 'lead'}></ms-card>`)}</div>`}
      <div class="grid">${(this.category ? list : list.slice(3)).map((i) => html`<ms-card .item=${i}></ms-card>`)}</div>
      <ms-rail heading=${this.t('From the kitchen on mPlayer', 'Ho tsoa kichineng ea mPlayer')} .items=${content.query({ kind: 'video', category: 'food' })}></ms-rail></div>`;
  }
}
