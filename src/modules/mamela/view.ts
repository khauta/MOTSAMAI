import { html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement, every, base, categoryName, minutes } from '../../ui';
import '../../ui/ms-rest';
import { content } from '../../platform/content/repository';
import { continuing, isFollowing, library, toggleFollow } from '../../platform/library';
import { hhmm, maseruMinutes, onNow, scheduleFor } from '../../platform/schedule';
import { playItem } from '../../platform/playback';
import { availability } from '../../platform/region';
import { itemHref } from '../../platform/modules';
import { playbackService } from '../../services/playback.service';
import type { Route } from '../../platform/router';
import type { ContentItem } from '../../platform/types';
import '../../ui/ms-provenance';

@customElement('mamela-view')
export class MamelaView extends MsElement {
  @property({ attribute: false }) route!: Route;
  @state() private s = playbackService.getState();
  @state() private category = '';

  static styles = [base, css`
    .dial { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); }
    .station { position: relative; overflow: hidden; border-radius: var(--radius-xl); min-height: 210px; display: flex; flex-direction: column; justify-content: flex-end; padding: 18px; color: #fff; }
    .station ms-art { position: absolute; inset: 0; }
    .station::before { content: ''; position: absolute; inset: 0; z-index: 1; background: linear-gradient(transparent, rgba(14, 7, 3, .93) 72%); }
    .station > div { position: relative; z-index: 2; display: flex; align-items: end; justify-content: space-between; gap: 12px; }
    .station h2 { font-size: 23px; font-weight: 800; }
    .station h2 a:hover { text-decoration: underline; text-underline-offset: 4px; }
    .station p { font-size: 15px; }
    .play { flex: none; width: 54px; height: 54px; border: 0; border-radius: 50%; background: var(--primary-container); color: var(--ink); font-size: 19px; display: grid; place-items: center; }
    .play:hover { background: var(--primary-color); }
    .ep { display: grid; gap: 26px; }
    @media (min-width: 800px) { .ep { grid-template-columns: 340px 1fr; align-items: start; } }
    .ep > ms-art { aspect-ratio: 1; border-radius: var(--radius-xl); }
    .ep > div { display: grid; gap: 16px; }
    h1 { font-size: clamp(28px, 4.4vw, 46px); font-weight: 800; }
    .bars { display: flex; align-items: end; gap: 5px; height: 46px; }
    .bars i { flex: 1; max-width: 9px; background: var(--primary-container); border-radius: 3px; height: var(--h); transform-origin: bottom; }
    .bars.on i { animation: dance 1.1s ease-in-out infinite alternate; animation-delay: var(--w); }
    @keyframes dance { from { transform: scaleY(.35); } }
    @media (prefers-reduced-motion: reduce) { .bars.on i { animation: none; } }
    .day li { display: grid; grid-template-columns: 64px 1fr; gap: 14px; padding: 13px 10px; border-top: 1px solid var(--outline-variant); }
    .day li.now { background: color-mix(in srgb, var(--live) 20%, transparent); border-radius: var(--radius-md); }
    .cols { display: grid; gap: 32px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); }
  `];

  protected onConnect() {
    return [
      every(30_000, () => this.requestUpdate()),
      playbackService.subscribe((s) => {
        // Only redraw for changes this page shows, not on every tick of the clock.
        if (s.show?.id !== this.s.show?.id || s.isPlaying !== this.s.isPlaying) this.s = s;
      }),
    ];
  }

  private isOn = (i: ContentItem) => this.s.show?.id === i.id && this.s.isPlaying;

  private playBtn(i: ContentItem) {
    const on = this.isOn(i);
    return html`<button class="play" aria-label="${on ? this.t('Pause', 'Emisa') : this.t('Play', 'Bapala')} ${this.t(i.title)}" ?disabled=${!availability(i).ok} @click=${() => this.play(i)}><ms-icon name=${on ? 'pause' : 'play'} fill></ms-icon></button>`;
  }

  private play(i: ContentItem) {
    const first = this.s.show?.id !== i.id;
    void playItem(i);
    // The existing public counter covers Motsamai's own recordings.
    if (first && /^podcast-\d+$/.test(i.id)) import('../../services/api').then((a) => a.incrementPodcastViews(i.id)).catch(() => undefined);
  }

  private dial() {
    return html`<div class="dial">${content.query({ kind: 'live-radio' }).map((i) => {
      const now = onNow(i.id).now;
      return html`<section class="station"><ms-art seed=${i.id}></ms-art><div><span><span class="live">${this.t('Live', 'E phelang')}</span>
        <h2><a href=${itemHref(i)}>${this.t(i.title)}</a></h2><p>${availability(i).ok ? this.t(now?.title) : this.t('Not in your area', 'Eseng sebakeng sena')}</p></span>${this.playBtn(i)}</div></section>`;
    })}</div>`;
  }

  private front() {
    const by = (c: string) => content.query({ kind: 'audio', category: c });
    return html`<div class="page">${this.dial()}
      <ms-rail look="square" heading=${this.t('Carry on listening', 'Tsoela pele ho mamela')} .items=${this.pick(continuing()).filter((i) => i.kind === 'audio')}></ms-rail>
      <ms-rail look="square" heading=${this.t('Only on Motsamai', 'Motsamai feela')} note=${this.t('Special editions our partner stations made for this platform', 'Likhatiso tseo liteishene li re etselitseng tsona')} href="/mamela/only-here" .items=${content.query({ kind: 'audio', exclusive: true })}></ms-rail>
      <ms-rail look="square" heading=${this.t('Good talk', 'Meqoqo e monate')} .items=${[...by('talk'), ...by('business'), ...by('stories')]}></ms-rail>
      <ms-rail look="square" heading=${this.t('Faith and reflection', 'Tumelo le boinahano')} .items=${by('faith')}></ms-rail>
      <ms-rail look="square" heading=${this.t('Learn with your ears', 'Ithute ka litsebe')} .items=${[...by('learning'), ...by('music')]}></ms-rail></div>`;
  }

  private podcasts() {
    const all = content.query({ kind: 'audio' });
    const cats = [...new Set(all.map((i) => i.category))];
    return html`<div class="page"><div class="chips" role="group" aria-label=${this.t('Categories', 'Mekhahlelo')}>
      <button class="chip" aria-pressed=${!this.category} @click=${() => (this.category = '')}>${this.t('All', 'Tsohle')}</button>
      ${cats.map((c) => html`<button class="chip" aria-pressed=${this.category === c} @click=${() => (this.category = c)}>${this.t(categoryName(c))}</button>`)}</div>
      <div class="grid">${all.filter((i) => !this.category || i.category === this.category).map((i) => html`<ms-card look="square" .item=${i}></ms-card>`)}</div></div>`;
  }

  private daySchedule(id: string) {
    const m = maseruMinutes();
    return html`<ol class="day">${scheduleFor(id).map((s) => html`<li class=${m >= s.start && m < s.end ? 'now' : ''}><span class="num muted">${hhmm(s.start)}</span><b>${this.t(s.title)}</b></li>`)}</ol>`;
  }

  private bars(on: boolean) {
    return html`<div class="bars ${on ? 'on' : ''}" aria-hidden="true">${Array.from({ length: 34 }, (_, n) => html`<i style="--h:${28 + Math.abs(Math.sin(n * 1.7) * 72)}%;--w:-${(n * 0.37) % 1.1}s"></i>`)}</div>`;
  }

  private station(id: string) {
    const i = content.published(id);
    if (i?.kind !== 'live-radio') return this.missing();
    const following = isFollowing(i.source.id);
    return html`<div class="page"><ms-gate .item=${i}><div class="ep"><ms-art seed=${i.id}></ms-art><div>
      <span class="live">${this.t('Live', 'E phelang')}</span><h1>${this.t(i.title)}</h1><p class="lead">${this.t(i.summary)}</p>${this.bars(this.isOn(i))}
      <div class="row">${this.playBtn(i)}<button class="btn ${following ? 'on' : ''}" aria-pressed=${following} @click=${() => toggleFollow(i.source.id)}><ms-icon name=${following ? 'check' : 'plus'}></ms-icon>${following ? this.t('Following', 'U latela') : this.t('Follow', 'Latela')}</button></div>
      <p class="muted small">${this.t('Preview: a Motsamai recording stands in for the live stream.', 'Mohlala: khatiso ea Motsamai e nkile sebaka sa seea-le-moea.')}</p></div></div></ms-gate>
      <ms-rail look="square" heading=${this.t('Special editions', 'Likhatiso tse khethehileng')} .items=${content.query({ kind: 'audio', source: i.source.id })}></ms-rail>
      <section><h2 class="title" style="margin-bottom:12px">${this.t('Today', 'Kajeno')}</h2>${this.daySchedule(i.id)}</section></div>`;
  }

  private episode(id: string) {
    const i = content.published(id);
    if (i?.kind !== 'audio') return this.missing();
    const more = content.query({ kind: 'audio', exclude: i.id });
    const near = [...more.filter((m) => m.series === i.series && i.series), ...more.filter((m) => m.source.id === i.source.id && m.series !== i.series), ...more.filter((m) => m.source.id !== i.source.id && m.category === i.category), ...more].filter((m, n, a) => a.indexOf(m) === n).slice(0, 8);
    const on = this.isOn(i);
    return html`<div class="page"><ms-gate .item=${i}><div class="ep"><ms-art seed=${i.series ?? i.id} .src=${i.image ?? ''}></ms-art><div>
      <p class="muted">${i.series ? `${i.series} · ${this.t('Episode', 'Karolo')} ${i.episode} · ` : ''}${i.source.name}</p>
      <h1>${this.t(i.title)}</h1><p class="lead">${this.t(i.summary)}</p>${this.bars(on)}
      <div class="row"><button class="btn solid" @click=${() => this.play(i)}><ms-icon name=${on ? 'pause' : 'play'} fill></ms-icon>${on ? this.t('Pause', 'Emisa') : this.t('Listen', 'Mamela')}${i.duration ? ` · ${minutes(i.duration)}` : ''}</button><ms-rest label></ms-rest></div>
      <ms-actions .item=${i}></ms-actions><ms-provenance .item=${i}></ms-provenance></div></div></ms-gate>
      <ms-rail look="square" heading=${this.t('Listen next', 'Mamela e latelang')} .items=${near}></ms-rail></div>`;
  }

  private pick(ids: string[]) {
    return ids.map((id) => content.published(id)).filter((i): i is ContentItem => !!i);
  }

  private missing() {
    return html`<div class="page"><ms-notice icon="listen" heading=${this.t('That recording is not here', 'Khatiso eo ha e eo')}><a class="btn" href="/mamela">${this.t('Back to Listen', 'Khutlela ho Mamela')}</a></ms-notice></div>`;
  }

  private mine() {
    const saved = this.pick(library.value.saved).filter((i) => i.kind === 'audio');
    const followed = content.query({ kind: ['audio', 'live-radio'] }).filter((i) => isFollowing(i.source.id));
    return html`<div class="page">${saved.length || followed.length ? html`
      <ms-rail look="square" heading=${this.t('Saved', 'Tse bolokiloeng')} .items=${saved}></ms-rail>
      <ms-rail look="square" heading=${this.t('From stations you follow', 'Ho tsoa liteisheneng tseo u li latelang')} .items=${followed}></ms-rail>`
      : html`<ms-notice icon="listen" heading=${this.t('Your shelf is empty', 'Shelefo ea hau ha e na letho')} text=${this.t('Follow a station or save an episode to find it here.', 'Latela seteishene kapa u boloke karolo.')}><a class="btn" href="/mamela/podcasts">${this.t('Browse podcasts', 'Sheba lipodcast')}</a></ms-notice>`}</div>`;
  }

  render() {
    const [kind, id] = this.route.rest;
    switch (kind) {
      case undefined: return this.front();
      case 'stations': return html`<div class="page">${this.dial()}</div>`;
      case 'station': return this.station(id);
      case 'episode': return this.episode(id);
      case 'podcasts': return this.podcasts();
      case 'only-here': return html`<div class="page"><p class="lead">${this.t('Partner stations license these editions to Motsamai alone. Each opens with our whistle and carries its own record of who made it.', 'Liteishene li fane ka likhatiso tsena ho Motsamai feela. E ’ngoe le e ’ngoe e qala ka mololi oa rona.')}</p>
        <div class="grid">${content.query({ kind: 'audio', exclusive: true }).map((i) => html`<ms-card look="square" .item=${i}></ms-card>`)}</div></div>`;
      case 'schedule': return html`<div class="page"><div class="cols">${content.query({ kind: 'live-radio' }).map((s) => html`<section><h2 style="margin-bottom:10px"><a href=${itemHref(s)}>${this.t(s.title)}</a></h2>${this.daySchedule(s.id)}</section>`)}</div></div>`;
      case 'mine': return this.mine();
      default: return this.missing();
    }
  }
}
