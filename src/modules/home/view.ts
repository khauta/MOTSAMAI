import { html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { MsElement, every, base } from '../../ui';
import { walker } from '../../ui/mark';
import { content } from '../../platform/content/repository';
import { continuing } from '../../platform/library';
import { modules } from '../../platform/modules';
import { placeName, region } from '../../platform/region';
import { maseruTime } from '../../platform/schedule';
import { forecast, SKY } from '../leholimo/data';
import type { ContentItem } from '../../platform/types';
import '../../components/live-feed';

@customElement('home-view')
export class HomeView extends MsElement {
  static styles = [base, css`
    .hello { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 28px; }
    h1 { font-size: clamp(30px, 5vw, 46px); font-weight: 800; display: flex; align-items: center; gap: 14px; }
    h1 svg { height: 1.25em; width: auto; color: var(--primary-container); flex: none; }
    .wx { display: flex; align-items: center; gap: 12px; padding: 10px 18px; border-radius: var(--radius-full); background: var(--surface-container-high); font-weight: 600; }
    .wx:hover { background: var(--surface-container-highest); }
    .wx ms-icon { font-size: 22px; color: var(--primary-color); }
    .page { gap: 48px; }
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

  render() {
    const hour = Number(maseruTime().slice(0, 2));
    const place = this.t(placeName(region.value));
    const day = hour < 12 ? this.t(`Good morning, ${place}`, `Lumelang, ${place}`) : hour < 18 ? this.t(`Good afternoon, ${place}`, `Helang, ${place}`) : this.t(`Good evening, ${place}`, `Mantsiboea a monate, ${place}`);
    const wx = forecast(region.value.startsWith('LS-') ? region.value : 'LS-A')[0];
    const pick = (ids: string[]) => ids.map((id) => content.published(id)).filter((i): i is ContentItem => !!i);
    const top = pick(['maseru-mornings', 'mountain-kingdom', 'fixture-guide', 'late-desk', 'water-highlands']);
    const live = content.query({ kind: ['live-tv', 'live-radio'] });
    return html`<div class="page">
      <div class="hello"><h1>${walker}${day}</h1>
        <a class="wx" href="/leholimo"><ms-icon name=${SKY[wx.sky].icon}></ms-icon><span class="num">${wx.max}° / ${wx.min}°</span><span>${this.t(SKY[wx.sky].name)}</span><span class="num muted">${maseruTime()}</span></a></div>
      <div class="top">
        <div class="mosaic">${top.slice(0, 3).map((i, n) => html`<ms-card .item=${i} look=${n ? 'stack' : 'lead'}></ms-card>`)}</div>
        <live-feed></live-feed>
      </div>
      <ms-rail heading=${this.t('Carry on', 'Tsoela pele')} .items=${pick(continuing())}></ms-rail>
      <ms-rail heading=${this.t('On air now', 'E moeeng hona joale')} href="/mamela/stations" .items=${live}></ms-rail>
      <section class="screen"><ms-rail look="poster" heading="mPlayer" note=${this.t('Films, series and shorts from Lesotho', 'Lifilimi, letoto le tse khuts’oane')} href="/mplayer" .items=${content.query({ module: 'mplayer', kind: 'video', limit: 10 })}></ms-rail></section>
      <ms-rail heading="Litaba" href="/litaba" .items=${content.query({ module: 'litaba', limit: 8 }).slice(1)}></ms-rail>
      <ms-rail look="square" heading=${this.t('Only on Motsamai', 'Motsamai feela')} note=${this.t('Special editions from partner stations', 'Likhatiso tse khethehileng tsa liteishene')} href="/mamela/only-here" .items=${content.query({ kind: 'audio', exclusive: true })}></ms-rail>
      <ms-rail heading="Tsa-Bana" note=${this.t('Learn something before supper', 'Ithute ho hong pele ho lijo')} href="/tsa-bana" .items=${content.query({ module: 'tsa-bana', limit: 8 })}></ms-rail>
      <div class="grid">${pick(['litema-walls', 'sani-road', 'spiral-aloe', 'papa-moroho', 'first-stall', 'winter-chest', 'solar-room', 'horse-racing']).map((i) => html`<ms-card .item=${i}></ms-card>`)}</div>
      <section><h2 class="title" style="margin-bottom:16px">${this.t('Every door is open', 'Mamati ohle a bulehile')}</h2>
        <div class="doors">${modules.filter((m) => m.nav !== 'hidden' && m.id !== 'home').map((m) => html`<a href=${m.path} style="--a:${m.accent}"><ms-icon name=${m.icon}></ms-icon><span><strong>${this.t(m.name)}</strong><span class="muted small">${this.t(m.tagline)}</span></span></a>`)}</div></section>
    </div>`;
  }
}
