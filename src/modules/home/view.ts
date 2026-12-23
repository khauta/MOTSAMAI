import { html, css, nothing } from 'lit';
import { customElement } from 'lit/decorators.js';
import { MsElement, every, base } from '../../ui';
import { content } from '../../platform/content/repository';
import { continuing } from '../../platform/library';
import { modules } from '../../platform/modules';
import { placeName, region } from '../../platform/region';
import { maseruTime } from '../../platform/schedule';
import { forecast, SKY } from '../leholimo/data';
import type { ContentItem } from '../../platform/types';
import { prefs, togglePick, type HomeView as View } from '../../platform/prefs';
import { itemHref } from '../../platform/modules';
import { ago } from '../../ui';
import '../../components/live-feed';
import '../../ui/ms-horizon';
import './today';

const VIEWS: Array<[View, string, string]> = [['full', 'Everything', 'Tsohle'], ['brief', 'In brief', 'Ka bokhutšoane'], ['simple', 'Simple', 'E bonolo']];
/** Rails the full page already carries, so a pinned module is moved rather than repeated. */
const RAILS = ['mplayer', 'litaba', 'tsa-bana'];

@customElement('home-view')
export class HomeView extends MsElement {
  static styles = [base, css`
    .hello { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 28px; }
    h1 { font-size: clamp(30px, 5vw, 46px); font-weight: 800; display: flex; align-items: center; gap: 14px; }
    .wx { display: flex; align-items: center; gap: 12px; padding: 10px 18px; border-radius: var(--radius-full); background: var(--surface-container-high); font-weight: 600; }
    .wx:hover { background: var(--surface-container-highest); }
    .wx ms-icon { font-size: 22px; color: var(--primary-color); }
    .page { gap: 48px; }
    .views { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: -26px; }
    .hello { align-items: flex-start; }
    ms-horizon .wx { background: rgba(12, 6, 10, .55); }
    ms-horizon .wx ms-icon { color: #ffd27a; }
    @media (max-width: 640px) { ms-horizon .wx { white-space: nowrap; padding: 8px 14px; gap: 10px; font-size: 15px; } ms-horizon .wx .muted { display: none; } }
    ms-horizon .muted { color: #f0dccb; }
    .big { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); }
    .big a { display: flex; align-items: center; gap: 20px; min-height: 104px; padding: 18px 24px; border-radius: var(--radius-xl); background: color-mix(in srgb, var(--a) 26%, var(--surface-container)); font: 800 26px/1.2 var(--font-display); }
    .big a:hover { background: color-mix(in srgb, var(--a) 40%, var(--surface-container)); }
    .big ms-icon { font-size: 32px; color: var(--a); }
    .big small { display: block; font: 500 17px/1.4 var(--font-body); margin-top: 3px; }
    details { border-top: 1px solid var(--outline-variant); }
    summary { cursor: pointer; padding: 16px 0; font: 700 20px/1.35 var(--font-display); }
    details div { display: grid; gap: 12px; padding: 0 0 20px; max-width: 66ch; }
    details a { color: var(--primary-color); font-weight: 600; }
    .door { position: relative; }
    .door a { height: 100%; padding-right: 58px; }
    .door button { position: absolute; top: 8px; right: 8px; width: 44px; height: 44px; border: 0; border-radius: 50%; background: none; color: var(--on-surface-variant); }
    .door button:hover { background: rgba(255, 255, 255, .1); }
    .door button[aria-pressed='true'] { color: #f6c56b; }
    .screen { background: var(--surface-container-lowest); margin: 0 calc(var(--page-x) * -1); padding: 30px var(--page-x); }
    @media (min-width: 1400px) { .screen { border-radius: var(--radius-xxl); } }
    .doors { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr)); }
    .doors a { display: flex; gap: 14px; padding: 16px; border-radius: var(--radius-lg); background: color-mix(in srgb, var(--a) 20%, var(--surface-container)); }
    .doors a:hover { background: color-mix(in srgb, var(--a) 34%, var(--surface-container)); }
    .doors ms-icon { font-size: 22px; color: var(--a); }
    .doors strong { display: block; font: 700 18px/1.3 var(--font-display); }
    .top { display: grid; gap: 32px; }
    @media (min-width: 1000px) { .top { grid-template-columns: minmax(0, 1fr) 300px; } }
  `];

  protected onConnect() {
    return [every(20_000, () => this.requestUpdate())];
  }

  /** Six large doors, for anyone who wants less on the screen. */
  private simple() {
    const big = [['mamela', 'Radio and podcasts', 'Seea-le-moea'], ['litaba', 'Read the news', 'Bala litaba'], ['mplayer', 'Watch television', 'Shebella TV'], ['leholimo', 'See the weather', 'Boemo ba leholimo'], ['tsa-bana', 'For the children', 'Bakeng sa bana'], ['mine', 'What you saved', 'Tseo u li bolokileng']];
    return html`<nav class="big" aria-label=${this.t('Main doors', 'Mamati a maholo')}>${big.map(([id, en, st]) => { const m = modules.find((x) => x.id === id)!; return html`<a href=${m.path} style="--a:${m.accent}"><ms-icon name=${m.icon}></ms-icon><span>${this.t(m.name)}<small>${this.t(en, st)}</small></span></a>`; })}</nav>`;
  }

  /** Headlines first; each opens in place. */
  private brief() {
    const list = content.query({ kind: 'article', limit: 60 }).sort((a, b) => b.publishedAt - a.publishedAt).slice(0, 8);
    return html`<section><h2 class="title" style="margin-bottom:12px">${this.t('Eight things, one minute', 'Lintho tse robeli, motsotso o le mong')}</h2>
      ${list.map((i) => html`<details><summary>${this.t(i.title)}</summary><div><p>${this.t(i.summary)}</p><p class="small muted">${this.t(modules.find((m) => m.id === i.module)?.name)} · ${ago(i.publishedAt, this.locale)}</p><p><a href=${itemHref(i)}>${this.t('Read the whole story', 'Bala pale eohle')}</a></p></div></details>`)}</section>`;
  }

  render() {
    const hour = Number(maseruTime().slice(0, 2));
    const place = this.t(placeName(region.value));
    const day = hour < 12 ? this.t(`Good morning, ${place}`, `Lumelang, ${place}`) : hour < 18 ? this.t(`Good afternoon, ${place}`, `Helang, ${place}`) : this.t(`Good evening, ${place}`, `Mantsiboea a monate, ${place}`);
    const wx = forecast(region.value.startsWith('LS-') ? region.value : 'LS-A')[0];
    const pick = (ids: string[]) => ids.map((id) => content.published(id)).filter((i): i is ContentItem => !!i);
    const top = pick(['maseru-mornings', 'mountain-kingdom', 'fixture-guide', 'late-desk', 'water-highlands']);
    const live = content.query({ kind: ['live-tv', 'live-radio'] });
    const { view, picks } = prefs.value;
    const pinned = picks.map((id) => modules.find((m) => m.id === id)).filter((m) => !!m);
    return html`<div class="page">
      <ms-horizon sky=${wx.sky}><div class="hello"><h1>${day}</h1>
        <a class="wx" href="/leholimo"><ms-icon name=${SKY[wx.sky].icon}></ms-icon><span class="num">${wx.max}° / ${wx.min}°</span><span>${this.t(SKY[wx.sky].name)}</span><span class="num muted">${maseruTime()}</span></a></div></ms-horizon>
      <div class="views" role="group" aria-label=${this.t('Home view', 'Ponahalo ea leqephe')}>${VIEWS.map(([v, en, st]) => html`<button class="chip" aria-pressed=${view === v} @click=${() => prefs.patch({ view: v })}>${this.t(en, st)}</button>`)}</div>
      ${view === 'simple' ? this.simple() : view === 'brief' ? this.brief() : nothing}
      ${view === 'full' ? html`<div class="top">
        <div class="mosaic">${top.slice(0, 3).map((i, n) => html`<ms-card .item=${i} look=${n ? 'stack' : 'lead'}></ms-card>`)}</div>
        <live-feed></live-feed>
      </div>` : nothing}
      <ms-rail heading=${this.t('Carry on', 'Tsoela pele')} .items=${pick(continuing())}></ms-rail>
      ${view === 'simple' ? nothing : html`<home-today></home-today>`}
      ${view === 'full' ? html`${pinned.map((m) => html`<ms-rail heading=${this.t(m.name)} note=${this.t(m.tagline)} href=${m.path} look=${m.id === 'mplayer' ? 'poster' : 'stack'} .items=${content.query({ module: m.id, limit: 10 })}></ms-rail>`)}
      <ms-rail heading=${this.t('On air now', 'E moeeng hona joale')} href="/mamela/stations" .items=${live}></ms-rail>
      ${picks.includes(RAILS[0]) ? nothing : html`<section class="screen"><ms-rail look="poster" heading="mPlayer" note=${this.t('Films, series and shorts from Lesotho', 'Lifilimi, letoto le tse khuts’oane')} href="/mplayer" .items=${content.query({ module: 'mplayer', kind: 'video', limit: 10 })}></ms-rail></section>`}
      ${picks.includes(RAILS[1]) ? nothing : html`<ms-rail heading=${this.t('News', 'Litaba')} href="/litaba" .items=${content.query({ module: 'litaba', limit: 8 }).slice(1)}></ms-rail>`}
      <ms-rail look="square" heading=${this.t('Only on Motsamai', 'Motsamai feela')} note=${this.t('Special editions from partner stations', 'Likhatiso tse khethehileng tsa liteishene')} href="/mamela/only-here" .items=${content.query({ kind: 'audio', exclusive: true })}></ms-rail>
      ${picks.includes(RAILS[2]) ? nothing : html`<ms-rail heading="Tsa-Bana" note=${this.t('Learn something before supper', 'Ithute ho hong pele ho lijo')} href="/tsa-bana" .items=${content.query({ module: 'tsa-bana', limit: 8 })}></ms-rail>`}
      <div class="grid">${pick(['litema-walls', 'sani-road', 'spiral-aloe', 'papa-moroho', 'first-stall', 'winter-chest', 'solar-room', 'horse-racing']).map((i) => html`<ms-card .item=${i}></ms-card>`)}</div>
      <section><h2 class="title" style="margin-bottom:16px">${this.t('Every door is open', 'Mamati ohle a bulehile')}</h2><p class="muted" style="margin:-8px 0 16px">${this.t('Tap a star to bring that door to the top of this page.', 'Tobetsa naleli ho tlisa lemati leo holimo leqepheng lena.')}</p>
        <div class="doors">${modules.filter((m) => m.nav !== 'hidden' && m.id !== 'home').map((m) => html`<div class="door"><a href=${m.path} style="--a:${m.accent}"><ms-icon name=${m.icon}></ms-icon><span><strong>${this.t(m.name)}</strong><span class="muted small">${this.t(m.tagline)}</span></span></a>${content.query({ module: m.id, limit: 1 }).length ? html`<button aria-pressed=${picks.includes(m.id)} aria-label=${this.t(`Bring ${m.name.en} to the top`, `Tlisa ${m.name.st ?? m.name.en} holimo`)} @click=${() => togglePick(m.id)}><ms-icon name="star" ?fill=${picks.includes(m.id)}></ms-icon></button>` : nothing}</div>`)}</div></section>` : nothing}
    </div>`;
  }
}
