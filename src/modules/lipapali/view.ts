import { html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement, base, categoryName } from '../../ui';
import { content } from '../../platform/content/repository';
import type { Route } from '../../platform/router';
import { MATCHES, table, type Match } from './data';
import '../../ui/ms-article';
import '../../components/live-feed';

@customElement('lipapali-view')
export class LipapaliView extends MsElement {
  @property({ attribute: false }) route!: Route;

  static styles = [base, css`
    .match { display: grid; grid-template-columns: 1fr auto 1fr; gap: 14px; align-items: center; padding: 14px 4px; border-top: 1px solid var(--outline-variant); }
    .match > :first-child { text-align: right; }
    .match b { font-weight: 700; }
    .score { min-width: 74px; text-align: center; padding: 6px 10px; border-radius: 6px; background: var(--surface-container-highest); font: 800 18px/1.2 var(--font-display); }
    .on .score { background: var(--live); color: #160c06; }
    .match small { grid-column: 1 / -1; text-align: center; color: var(--on-surface-variant); font-size: 14px; }
    h3 { margin: 22px 0 8px; font-size: 18px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 12px 8px; text-align: center; border-top: 1px solid var(--outline-variant); }
    th:nth-child(2), td:nth-child(2) { text-align: left; width: 99%; }
    thead th { border: 0; font-size: 14px; color: var(--on-surface-variant); }
    td:last-child { font-weight: 800; }
    @media (max-width: 560px) { .opt { display: none; } }
  `];

  private match = (m: Match) => html`<li class="match ${m.live ? 'on' : ''}"><b>${m.home}</b><span class="score num">${m.score ? `${m.score[0]} - ${m.score[1]}` : m.time}</span><b>${m.away}</b>
    <small>${m.live ? this.t(`${m.live} minutes played`, `Metsotso e ${m.live}`) : m.ground}</small></li>`;

  private day(n: number) {
    if (n === 0) return this.t('Today', 'Kajeno');
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  private scores() {
    const days = (past: boolean) => [...new Set(MATCHES.filter((m) => (m.day < 0) === past).map((m) => m.day))].sort((a, b) => (past ? b - a : a - b));
    const list = (past: boolean) => days(past).map((d) => html`<h3>${this.day(d)}</h3><ul>${MATCHES.filter((m) => m.day === d).map(this.match)}</ul>`);
    return html`<div class="split"><div><h1>${this.t('Scores and fixtures', 'Liphetho le lipapali')}</h1>${list(false)}<h2 class="title" style="margin-top:40px">${this.t('Results', 'Liphetho')}</h2>${list(true)}</div><live-feed channel="lipapali"></live-feed></div>`;
  }

  private table() {
    return html`<section><h1 style="margin-bottom:16px">${this.t('League table', 'Tafole ea liki')}</h1><table class="num"><thead><tr><th></th><th>${this.t('Club', 'Sehlopha')}</th>
      <th><abbr title="Played">P</abbr></th><th class="opt">W</th><th class="opt">D</th><th class="opt">L</th><th><abbr title="Goal difference">GD</abbr></th><th>${this.t('Points', 'Lintlha')}</th></tr></thead>
      <tbody>${table().map((r, i) => html`<tr><td>${i + 1}</td><td><b>${r.club}</b></td><td>${r.p}</td><td class="opt">${r.w}</td><td class="opt">${r.d}</td><td class="opt">${r.l}</td><td>${r.gf - r.ga > 0 ? '+' : ''}${r.gf - r.ga}</td><td>${r.pts}</td></tr>`)}</tbody></table>
      <p class="muted small" style="margin-top:14px">${this.t('Clubs and results are invented for the preview.', 'Lihlopha le liphetho ke tsa mohlala.')}</p></section>`;
  }

  render() {
    const [kind, id] = this.route.rest;
    if (kind === 'article') return html`<ms-article slug=${id}></ms-article>`;
    if (kind === 'scores') return html`<div class="page">${this.scores()}</div>`;
    if (kind === 'tables') return html`<div class="page">${this.table()}</div>`;
    const category = kind === 'section' ? id : undefined;
    const items = content.query({ module: 'lipapali', category });
    const today = MATCHES.filter((m) => m.day === 0);
    return html`<div class="page">
      ${category ? html`<h1>${this.t(categoryName(category))}</h1><div class="grid">${items.map((i) => html`<ms-card .item=${i}></ms-card>`)}</div>
        ${items.length ? nothing : html`<ms-notice icon="sport" heading=${this.t('Nothing here yet', 'Ha ho letho hajoale')}></ms-notice>`}` : html`
        <div class="split"><div class="mosaic">${items.slice(0, 3).map((i, n) => html`<ms-card .item=${i} look=${n ? 'stack' : 'lead'}></ms-card>`)}</div>
          <section><div class="head" style="margin-bottom:4px"><h2>${this.t('Today', 'Kajeno')}</h2><a href="/lipapali/scores">${this.t('All scores', 'Tsohle')}</a></div><ul>${today.map(this.match)}</ul></section></div>
        <ms-rail heading=${this.t('Watch', 'Shebella')} .items=${[content.published('saturday-touchline'), content.published('motsamai-lebala')].filter((x) => !!x)}></ms-rail>
        <div class="grid">${items.slice(3).map((i) => html`<ms-card .item=${i}></ms-card>`)}</div>`}
    </div>`;
  }
}
