import { html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement, every, base, categoryName, minutes } from '../../ui';
import { content } from '../../platform/content/repository';
import { continuing, library } from '../../platform/library';
import { hhmm, maseruMinutes, onNow, scheduleFor } from '../../platform/schedule';
import { itemHref } from '../../platform/modules';
import { availability } from '../../platform/region';
import type { Route } from '../../platform/router';
import type { ContentItem } from '../../platform/types';
import '../../ui/ms-stage';
import '../../ui/ms-provenance';

const CATEGORIES = ['drama', 'documentary', 'comedy', 'music', 'factual', 'sport', 'food', 'children'];
const PX = 4; // guide pixels per minute

@customElement('mplayer-view')
export class MplayerView extends MsElement {
  @property({ attribute: false }) route!: Route;
  @state() private lead = 0;

  static styles = [base, css`
    .hero { position: relative; min-height: min(64vh, 560px); display: flex; align-items: flex-end; overflow: hidden; }
    .hero ms-art { position: absolute; inset: 0; }
    .hero::after { content: ''; position: absolute; inset: 0; background: linear-gradient(0deg, var(--surface-color) 2%, transparent 60%), linear-gradient(90deg, rgba(18, 9, 4, .88), transparent 75%); }
    .hero .in { position: relative; z-index: 1; width: 100%; max-width: 1320px; margin: 0 auto; padding: 48px var(--page-x) 32px; display: grid; gap: 14px; justify-items: start; }
    .hero h1 { font-size: clamp(36px, 7vw, 76px); font-weight: 800; letter-spacing: -.035em; line-height: 1; max-width: 13ch; color: #fff; }
    .hero p { max-width: 50ch; font-size: 18px; color: #f8e9df; }
    .pick { display: flex; gap: 4px; margin-left: -8px; }
    .pick button { width: 40px; height: 32px; border: 0; background: none; display: grid; place-items: center; }
    .pick i { width: 24px; height: 5px; border-radius: 3px; background: #fff; opacity: .4; }
    .pick [aria-pressed='true'] i { opacity: 1; background: var(--primary-container); }
    .channel { display: grid; grid-template-columns: minmax(130px, 240px) 1fr; gap: 20px; align-items: center; padding: 16px 0; border-top: 1px solid var(--outline-variant); }
    .channel ms-art { aspect-ratio: 16 / 9; border-radius: var(--radius-lg); }
    .channel:hover h2 { text-decoration: underline; text-underline-offset: 4px; }
    .track { height: 5px; border-radius: 3px; background: var(--surface-container-highest); max-width: 340px; margin: 8px 0; overflow: hidden; }
    .track i { display: block; height: 100%; background: var(--live); }
    .guide { overflow-x: auto; border-radius: var(--radius-lg); background: var(--surface-container-low); position: relative; }
    .gin { position: relative; width: calc(132px + 1440 * ${PX}px); }
    .grow { display: flex; border-top: 1px solid var(--outline-variant); height: 76px; }
    .grow > a.name { position: sticky; left: 0; z-index: 3; width: 132px; flex: none; background: var(--surface-container-high); display: flex; align-items: center; padding: 0 12px; font-weight: 700; font-size: 15px; }
    .slot { flex: none; border-right: 1px solid var(--outline-variant); padding: 10px 12px; overflow: clip; }
    .slot b { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 15px; }
    .slot span { font-size: 14px; color: var(--on-surface-variant); }
    .slot > div { position: sticky; left: 144px; max-width: max-content; }
    .slot.now { background: color-mix(in srgb, var(--live) 24%, transparent); }
    .hours { display: flex; padding-left: 132px; height: 36px; }
    .hours span { width: calc(60 * ${PX}px); flex: none; padding: 8px 0 0 6px; font-size: 14px; color: var(--on-surface-variant); }
    .needle { position: absolute; z-index: 2; top: 30px; bottom: 0; width: 2px; background: var(--live); }
    .tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 14px; }
    .tiles a { position: relative; aspect-ratio: 16 / 9; border-radius: var(--radius-lg); overflow: hidden; display: flex; align-items: flex-end; padding: 14px; font: 800 21px/1.1 var(--font-display); color: #fff; }
    .tiles ms-art { position: absolute; inset: 0; transition: transform .5s; }
    .tiles a:hover ms-art { transform: scale(1.05); }
    .tiles a::after { content: ''; position: absolute; inset: 40% 0 0; background: linear-gradient(transparent, rgba(12, 6, 3, .9)); }
    .tiles span { position: relative; z-index: 1; }
    .about { display: grid; gap: 16px; }
    .about h1 { font-size: clamp(28px, 4vw, 42px); font-weight: 800; }
    .eps li { border-top: 1px solid var(--outline-variant); padding: 14px 0; }
    .letters { display: flex; flex-wrap: wrap; gap: 4px; }
    .letters a { min-width: 40px; min-height: 40px; display: grid; place-items: center; border-radius: 6px; font-weight: 700; background: var(--surface-container); }
    .letters a:hover { background: var(--surface-container-highest); }
    .az { columns: 2 280px; column-gap: 32px; }
    .az section { break-inside: avoid; margin-bottom: 24px; scroll-margin-top: 130px; }
    .az li a { display: block; padding: 9px 0; font-weight: 600; }
    .az li a:hover { text-decoration: underline; text-underline-offset: 3px; }
  `];

  protected onConnect() {
    return [every(30_000, () => this.requestUpdate())];
  }

  protected updated() {
    // Open the guide at the current hour.
    const g = this.renderRoot.querySelector<HTMLElement>('.guide');
    if (g && !g.dataset.placed) {
      g.dataset.placed = '1';
      g.scrollLeft = Math.max(0, maseruMinutes() * PX - 90);
    }
  }

  private hero(picks: ContentItem[]) {
    const i = picks[this.lead % picks.length];
    if (!i) return nothing;
    return html`<section class="hero"><ms-art seed=${i.series ?? i.id} variant=${i.image ? '' : 'maluti'} .src=${i.image ?? ''}></ms-art><div class="in">
      <h1>${this.t(i.title)}</h1><p>${this.t(i.summary)}</p>
      <div class="row"><a class="btn solid" href=${itemHref(i)}><ms-icon name="play" fill></ms-icon>${this.t('Watch', 'Shebella')} · ${minutes(i.duration)}</a></div>
      <div class="pick" role="group" aria-label=${this.t('Featured programmes', 'Mananeo a khethiloeng')}>${picks.map((p, n) => html`<button aria-label=${this.t(p.title)} aria-pressed=${n === this.lead % picks.length} @click=${() => (this.lead = n)}><i></i></button>`)}</div>
    </div></section>`;
  }

  private front() {
    const videos = content.query({ module: 'mplayer', kind: 'video' });
    const long = videos.filter((v) => v.category !== 'shorts');
    const by = (c: string) => videos.filter((v) => v.category === c);
    return html`${this.hero(long.filter((v) => v.featured).slice(0, 4))}<div class="page">
      <ms-rail heading=${this.t('Carry on watching', 'Tsoela pele ho shebella')} .items=${this.pick(continuing()).filter((i) => i.kind === 'video')}></ms-rail>
      <ms-rail heading=${this.t('Live channels', 'Likanale tse phelang')} href="/mplayer/live" .items=${content.query({ kind: 'live-tv' })}></ms-rail>
      <ms-rail look="poster" heading=${this.t('New this week', 'Tse ncha bekeng ena')} .items=${[...long].sort((a, b) => b.publishedAt - a.publishedAt)}></ms-rail>
      <ms-rail heading=${this.t('Real lives, real places', 'Bophelo ba nnete')} href="/mplayer/category/documentary" .items=${by('documentary')}></ms-rail>
      <ms-rail look="poster" heading=${this.t('Over in a minute', 'Ka motsotso feela')} href="/mplayer/shorts" .items=${by('shorts')}></ms-rail>
      <ms-rail heading=${this.t('Drama and laughter', 'Tšoantšiso le litšeho')} href="/mplayer/category/drama" .items=${[...by('drama'), ...by('comedy')]}></ms-rail>
      <section><h2 class="title" style="margin-bottom:16px">${this.t('Browse by mood', 'Khetha ka maikutlo')}</h2>${this.tiles()}</section>
    </div>`;
  }

  private pick(ids: string[]) {
    return ids.map((id) => content.published(id)).filter((i): i is ContentItem => !!i);
  }

  private tiles() {
    return html`<div class="tiles">${CATEGORIES.map((c) => html`<a href="/mplayer/category/${c}"><ms-art seed="cat-${c}"></ms-art><span>${this.t(categoryName(c))}</span></a>`)}</div>`;
  }

  private channels() {
    const m = maseruMinutes();
    return html`<div class="page"><section>${content.query({ kind: 'live-tv' }).map((c) => {
      const { now, next } = onNow(c.id);
      const ok = availability(c).ok;
      return html`<a class="channel" href=${itemHref(c)}><ms-art seed=${c.id}></ms-art><div><h2>${this.t(c.title)}</h2>
        ${now ? html`<p><span class="live">${this.t('Now', 'Joale')}</span> <b>${this.t(now.title)}</b></p><div class="track"><i style="width:${((m - now.start) / (now.end - now.start)) * 100}%"></i></div>
        <p class="muted small num">${this.t('Next', 'E latelang')}: ${next ? `${hhmm(next.start)} ${this.t(next.title)}` : ''}</p>` : nothing}
        ${ok ? nothing : html`<p class="tag"><ms-icon name="lock"></ms-icon>${this.t('Not in your area', 'Eseng sebakeng sena')}</p>`}</div></a>`;
    })}</section></div>`;
  }

  private guide() {
    const m = maseruMinutes();
    return html`<div class="page"><section><h1 style="margin-bottom:16px">${this.t('Today on air', 'Kajeno moeeng')}</h1>
      <div class="guide" tabindex="0" aria-label=${this.t('TV guide, scrolls sideways', 'Lenaneo la TV')}><div class="gin">
        <div class="hours num">${Array.from({ length: 24 }, (_, h) => html`<span>${hhmm(h * 60)}</span>`)}</div>
        ${content.query({ kind: 'live-tv' }).map((c) => html`<div class="grow"><a class="name" href=${itemHref(c)}>${this.t(c.title)}</a>${scheduleFor(c.id).map((s) => html`
          <div class="slot ${m >= s.start && m < s.end ? 'now' : ''}" style="width:${(s.end - s.start) * PX}px"><div><b>${this.t(s.title)}</b><span class="num">${hhmm(s.start)}</span></div></div>`)}</div>`)}
        <div class="needle" style="left:${132 + m * PX}px"></div></div></div></section></div>`;
  }

  private az() {
    const shows = new Map<string, ContentItem>();
    for (const v of content.query({ module: 'mplayer', kind: 'video' })) shows.set(v.series ?? this.t(v.title), shows.get(v.series ?? '') ?? v);
    const names = [...shows.entries()].map(([k, i]) => ({ name: i.series && i.episode !== 1 ? k : this.t(i.title), item: i })).sort((a, b) => a.name.localeCompare(b.name));
    const letters = [...new Set(names.map((n) => n.name[0].toUpperCase()))];
    const jump = (e: Event, l: string) => { e.preventDefault(); this.renderRoot.querySelector(`#l-${l}`)?.scrollIntoView({ behavior: 'smooth' }); };
    return html`<div class="page"><nav class="letters" aria-label="A-Z">${letters.map((l) => html`<a href="#l-${l}" @click=${(e: Event) => jump(e, l)}>${l}</a>`)}</nav>
      <div class="az">${letters.map((l) => html`<section id="l-${l}"><h2>${l}</h2><ul>${names.filter((n) => n.name[0].toUpperCase() === l).map((n) => html`<li><a href=${itemHref(n.item)}>${n.name}</a></li>`)}</ul></section>`)}</div></div>`;
  }

  private watch(id: string) {
    const i = content.published(id);
    if (!i || (i.kind !== 'video' && i.kind !== 'live-tv')) return this.missing();
    const eps = i.series ? content.query({ series: i.series, kind: 'video' }).sort((a, b) => (a.episode ?? 0) - (b.episode ?? 0)) : [];
    const next = eps.find((e) => (e.episode ?? 0) > (i.episode ?? 0));
    const like = content.query({ module: 'mplayer', kind: 'video', category: i.category, exclude: i.id }).filter((x) => x.series !== i.series || !i.series);
    const more = like.length ? like : content.query({ module: 'mplayer', kind: 'video', exclude: i.id, limit: 8 });
    const slot = i.kind === 'live-tv' ? onNow(i.id) : undefined;
    return html`<div class="page"><ms-stage .item=${i} .next=${next}></ms-stage>
      <div class="split"><div class="about">
        ${i.series ? html`<p class="muted">${i.series} · ${this.t('Episode', 'Karolo')} ${i.episode}</p>` : nothing}
        <h1>${this.t(i.title)}</h1>
        ${slot?.now ? html`<p><span class="live">${this.t('Now', 'Joale')}</span> <b>${this.t(slot.now.title)}</b> <span class="muted num">${this.t('until', 'ho fihlela')} ${hhmm(slot.now.end)}</span></p>` : nothing}
        <p class="lead">${this.t(i.summary)}</p>
        <p class="row small">${i.duration ? html`<span class="tag">${minutes(i.duration)}</span>` : nothing}<span class="tag">${this.t(categoryName(i.category))}</span>${i.guidance ? html`<span class="tag">${this.t(i.guidance)}</span>` : nothing}</p>
        <ms-actions .item=${i}></ms-actions>
        ${eps.length > 1 ? html`<section class="eps"><h2 class="title" style="margin:16px 0 12px">${this.t('Episodes', 'Likarolo')}</h2><ol>${eps.map((e) => html`<li><ms-card look="row" .item=${e}></ms-card></li>`)}</ol></section>` : nothing}
      </div><ms-provenance .item=${i}></ms-provenance></div>
      <ms-rail heading=${this.t('You might also like', 'U ka rata le tsena')} .items=${more}></ms-rail></div>`;
  }

  private missing() {
    return html`<div class="page"><ms-notice icon="tv" heading=${this.t('That programme is not here', 'Lenaneo leo ha le eo')} text=${this.t('It may have finished its run.', 'Mohlomong nako ea lona e felile.')}><a class="btn" href="/mplayer">${this.t('Back to mPlayer', 'Khutlela ho mPlayer')}</a></ms-notice></div>`;
  }

  private list(title: string, items: ContentItem[], look = 'stack') {
    return html`<div class="page"><h1>${title}</h1>${items.length ? html`<div class="grid">${items.map((i) => html`<ms-card .item=${i} look=${look as 'stack'}></ms-card>`)}</div>`
      : html`<ms-notice icon="tv" heading=${this.t('Nothing here yet', 'Ha ho letho hajoale')} text=${this.t('Save a programme with the Save button and it will wait for you here.', 'Tobetsa Boloka lenaneong, ’me le tla u emela mona.')}><a class="btn" href="/mplayer">${this.t('Find something to watch', 'Batla seo u ka se shebellang')}</a></ms-notice>`}</div>`;
  }

  render() {
    const [kind, id] = this.route.rest;
    switch (kind) {
      case undefined: return this.front();
      case 'watch': return this.watch(id);
      case 'live': return this.channels();
      case 'guide': return this.guide();
      case 'categories': return html`<div class="page">${this.tiles()}</div>`;
      case 'category': return this.list(this.t(categoryName(id ?? '')), content.query({ module: 'mplayer', kind: 'video', category: id }));
      case 'shorts': return this.list(this.t('Shorts', 'Tse khuts’oane'), content.query({ category: 'shorts' }), 'poster');
      case 'az': return this.az();
      case 'mine': return this.list(this.t('My list', 'Lethathamo la ka'), this.pick(library.value.saved).filter((i) => i.kind === 'video'));
      default: return this.missing();
    }
  }
}
