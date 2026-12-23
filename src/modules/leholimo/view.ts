import { html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement, base } from '../../ui';
import { DISTRICTS, region } from '../../platform/region';
import { router, type Route } from '../../platform/router';
import { forecast, SKY } from './data';

@customElement('leholimo-view')
export class LeholimoView extends MsElement {
  @property({ attribute: false }) route!: Route;

  static styles = [base, css`
    .now { position: relative; border-radius: var(--radius-xxl); overflow: hidden; padding: 30px; min-height: 260px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 20px; }
    .now ms-art { position: absolute; inset: 0; }
    .now::before { content: ''; position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, rgba(18, 9, 4, .92), rgba(18, 9, 4, .45)); }
    .now > div { position: relative; z-index: 2; color: #fff; }
    .deg { font: 800 clamp(64px, 12vw, 104px)/1 var(--font-display); letter-spacing: -.04em; }
    dl { display: grid; grid-template-columns: auto auto; gap: 6px 18px; font-size: 16px; }
    dd { font-weight: 700; }
    .week { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(104px, 1fr); gap: 10px; overflow-x: auto; }
    .week li { background: var(--surface-container); border-radius: var(--radius-lg); padding: 16px 12px; display: grid; justify-items: center; gap: 8px; text-align: center; }
    .week ms-icon { font-size: 26px; color: var(--primary-color); }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 13px 10px; border-top: 1px solid var(--outline-variant); }
    thead th { border: 0; font-size: 14px; color: var(--on-surface-variant); }
    td button { border: 0; background: none; padding: 4px 0; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; text-decoration-color: var(--outline); }
    @media (max-width: 560px) { .opt { display: none; } }
  `];

  render() {
    const asked = this.route.rest[0] || (region.value.startsWith('LS-') ? region.value : 'LS-A');
    const place = DISTRICTS.find((d) => d.code === asked) ?? DISTRICTS[0];
    const days = forecast(place.code);
    const d = days[0];
    const name = (date: Date, i: number) => (i === 0 ? this.t('Today', 'Kajeno') : this.locale === 'st'
      ? ['Sontaha', 'Mantaha', 'Labobeli', 'Laboraro', 'Labone', 'Labohlano', 'Moqebelo'][date.getDay()]
      : date.toLocaleDateString('en-GB', { weekday: 'long' }));
    return html`<div class="page">
      <section class="now"><ms-art seed=${place.code} variant="maluti"></ms-art>
        <div><h1>${this.t(place.name)}</h1><p class="deg num">${d.max}°</p><p>${this.t(SKY[d.sky].name)}, ${this.t('low of', 'bonyane')} ${d.min}°</p></div>
        <div><dl class="num"><dt>${this.t('Chance of rain', 'Monyetla oa pula')}</dt><dd>${d.rain}%</dd><dt>${this.t('Wind', 'Moea')}</dt><dd>${d.wind} km/h</dd></dl></div></section>
      <section><h2 class="title" style="margin-bottom:14px">${this.t('The week ahead', 'Beke e tlang')}</h2>
        <ol class="week">${days.map((x, i) => html`<li><strong>${name(x.date, i)}</strong><ms-icon name=${SKY[x.sky].icon}></ms-icon><span class="small">${this.t(SKY[x.sky].name)}</span><span class="num"><b>${x.max}°</b> <span class="muted">${x.min}°</span></span></li>`)}</ol></section>
      <section><h2 class="title">${this.t('All ten districts today', 'Litereke tsohle kajeno')}</h2>
        <table><thead><tr><th>${this.t('District', 'Setereke')}</th><th>${this.t('Sky', 'Leholimo')}</th><th>${this.t('High', 'Holimo')}</th><th>${this.t('Low', 'Tlase')}</th><th class="opt">${this.t('Rain', 'Pula')}</th></tr></thead>
        <tbody>${DISTRICTS.map((x) => { const f = forecast(x.code, 1)[0]; return html`<tr><td><button @click=${() => router.go(`/leholimo/${x.code}`)}>${this.t(x.name)}</button></td><td><ms-icon name=${SKY[f.sky].icon}></ms-icon> <span class="opt">${this.t(SKY[f.sky].name)}</span></td><td class="num">${f.max}°</td><td class="num">${f.min}°</td><td class="num opt">${f.rain}%</td></tr>`; })}</tbody></table>
        <p class="muted small" style="margin-top:14px">${this.t('Sample values for the preview. Do not plan a journey on them.', 'Lipalo tsa mohlala. U se ke ua rera leeto ka tsona.')}</p></section>
    </div>`;
  }
}
