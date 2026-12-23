import { html, css, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { clock } from './format';
import { playbackService } from '../services/playback.service';
import { resolveMedia } from '../platform/storage';
import { toShow } from '../platform/playback';
import { availability } from '../platform/region';
import { library } from '../platform/library';
import { sessionCode } from '../platform/integrity';
import { itemHref } from '../platform/modules';
import { estimateMb, prefs } from '../platform/prefs';
import { router } from '../platform/router';
import { rest } from '../platform/queue';
import { toast } from '../platform/toast';
import { walker } from './mark';
import type { ContentItem } from '../platform/types';
import './ms-art';
import './ms-icon';
import './ms-notice';

/** Set when the next programme was chosen by the countdown, so it starts by itself. */
let rolling = '';

const STREAM = /\.(m3u8|mpd)(\?|$)/;

/**
 * The mPlayer screen. Nothing downloads until someone presses play. Leaving the page, or
 * choosing "Sound only", hands the same moment to the player bar as audio.
 */
@customElement('ms-stage')
export class MsStage extends MsElement {
  @property({ attribute: false }) item!: ContentItem;
  @property({ attribute: false }) next?: ContentItem;
  @state() private on = false;
  @state() private asking = false;
  @state() private ended = false;
  @state() private awake = true;
  @state() private s = playbackService.getState();
  @query('.screen') private screen!: HTMLElement;
  private idle = 0;
  @state() private count = 0;
  private counter = 0;

  static styles = [base, css`
    .screen { position: relative; aspect-ratio: 16 / 9; max-height: 78vh; width: 100%; background: #000; overflow: hidden; border-radius: var(--radius-xl); }
    .screen:fullscreen { border-radius: 0; max-height: none; }
    ms-art, video, stream-player { position: absolute; inset: 0; width: 100%; height: 100%; }
    video { object-fit: contain; background: #000; }
    .shade { position: absolute; inset: 0; background: linear-gradient(transparent 40%, rgba(12, 6, 3, .85)); display: grid; place-content: center; justify-items: center; gap: 14px; text-align: center; padding: 16px; }
    .shade.solid { background: rgba(12, 6, 3, .88); }
    .big { width: 84px; height: 84px; border-radius: 50%; border: 0; background: var(--primary-container); color: var(--ink); font-size: 30px; display: grid; place-items: center; transition: transform .2s; }
    .big:hover { transform: scale(1.06); background: var(--primary-color); }
    .shade p { background: rgba(12, 6, 3, .75); padding: 4px 12px; border-radius: 6px; font-size: 15px; }
    .shade.solid p { background: none; max-width: 44ch; }
    .mark { position: absolute; top: 14px; right: 16px; display: flex; gap: 8px; align-items: center; color: #fff; opacity: .62; font-weight: 700; font-size: 14px; pointer-events: none; }
    .mark svg { height: 30px; width: auto; }
    .code { position: absolute; font-size: 13px; color: #fff; opacity: .3; pointer-events: none; animation: roam 48s steps(1) infinite; }
    @keyframes roam { 0% { left: 5%; top: 12%; } 25% { left: 58%; top: 34%; } 50% { left: 22%; top: 60%; } 75% { left: 70%; top: 70%; } }
    .controls { position: absolute; inset: auto 0 0; padding: 40px 14px 10px; background: linear-gradient(transparent, rgba(12, 6, 3, .92)); color: #fff; transition: opacity .25s; }
    .asleep .controls { opacity: 0; }
    .asleep .controls:focus-within { opacity: 1; }
    .asleep { cursor: none; }
    .controls input[type=range] { width: 100%; height: 20px; margin: 0; accent-color: var(--primary-container); cursor: pointer; }
    .line { display: flex; align-items: center; gap: 2px; }
    .line button { min-width: 44px; height: 44px; border: 0; background: none; border-radius: 50%; display: inline-grid; place-items: center; font-weight: 700; }
    .line button:hover { background: rgba(255, 255, 255, .16); }
    .line .grow { flex: 1; }
    @media (max-width: 560px) { .opt { display: none !important; } }
  `];

  protected onConnect() {
    const key = (e: KeyboardEvent) => this.onKey(e);
    const end = (e: Event) => { if ((e as CustomEvent).detail.id !== this.item.id) return; this.ended = true; if (prefs.value.autoplay && this.next && !rest.value.until) this.countdown(); };
    window.addEventListener('keydown', key);
    playbackService.addEventListener('ended', end);
    return [
      playbackService.subscribe((s) => (this.s = s)),
      () => window.removeEventListener('keydown', key),
      () => playbackService.removeEventListener('ended', end),
      () => clearTimeout(this.idle),
      () => clearInterval(this.counter),
      () => this.release(),
    ];
  }

  private get media(): HTMLVideoElement | null {
    const stream = this.renderRoot.querySelector('stream-player');
    return this.renderRoot.querySelector('video') ?? stream?.shadowRoot?.querySelector('video') ?? null;
  }

  private get mine() {
    return this.s.show?.id === this.item.id;
  }

  protected willUpdate(c: Map<string, unknown>) {
    if (!c.has('item')) return;
    const old = c.get('item') as ContentItem | undefined;
    if (old?.id === this.item.id) return;
    if (old) {
      this.release();
      if (playbackService.getState().show?.id === old.id) playbackService.stop();
    }
    this.on = this.asking = this.ended = false;
    this.hold();
    if (rolling === this.item.id && !this.item.guidance) queueMicrotask(() => this.start());
    rolling = '';
    // Already playing in the bar: bring the picture back.
    if (playbackService.getState().show?.id === this.item.id && playbackService.getState().isPlaying) queueMicrotask(() => this.start());
  }

  private release() {
    const el = this.media;
    if (el && this.on) playbackService.releaseExternalMedia(el);
  }

  private ask = () => {
    if (this.item.guidance && !this.asking) this.asking = true;
    else void this.start();
  };

  private async start() {
    const item = this.item;
    if (!item.media || !availability(item).ok) return;
    try {
      const url = await resolveMedia(item.media.src);
      const before = playbackService.getState();
      const saved = library.value.progress[item.id];
      const at = before.show?.id === item.id ? before.currentTime : saved && saved.t / saved.d < 0.95 ? saved.t : 0;
      if (STREAM.test(url)) await import('../components/stream-player');
      this.asking = this.ended = false;
      this.on = true;
      await this.updateComplete;
      if (this.item !== item) return;
      let el = this.media;
      for (let i = 0; !el && i < 40; i++) {
        await new Promise((r) => setTimeout(r, 50));
        el = this.media;
      }
      if (!el) throw new Error('No video element');
      playbackService.registerExternalMedia(el);
      if (STREAM.test(url)) playbackService.adopt(toShow(item, url));
      else playbackService.play(toShow(item, url));
      if (at > 1 && item.kind !== 'live-tv') playbackService.seek(at);
      this.wake();
    } catch (e) {
      console.error('The screen could not start', e);
      this.on = false;
      toast(this.t('This video could not be played. Try again.', 'Video ena ha ea bapala. Leka hape.'), 'error');
    }
  }

  private countdown() {
    this.hold();
    this.count = 8;
    this.counter = window.setInterval(() => {
      this.count -= 1;
      if (this.count > 0 || !this.next) return;
      this.hold();
      rolling = this.next.id;
      router.go(itemHref(this.next));
    }, 1000);
  }

  private hold() {
    clearInterval(this.counter);
    this.count = 0;
  }

  private soundOnly() {
    this.release();
    this.on = false;
  }

  private wake = () => {
    this.awake = true;
    clearTimeout(this.idle);
    this.idle = window.setTimeout(() => { if (this.s.isPlaying) this.awake = false; }, 3000);
  };

  private onKey(e: KeyboardEvent) {
    const target = e.composedPath()[0] as HTMLElement;
    if (!this.on || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(target.tagName)) return;
    const act: Record<string, () => void> = {
      ' ': () => playbackService.togglePlay(), k: () => playbackService.togglePlay(),
      ArrowLeft: () => playbackService.skip(-10), ArrowRight: () => playbackService.skip(10),
      f: () => this.full(), m: () => playbackService.setVolume(this.s.volume ? 0 : 1),
    };
    if (!act[e.key]) return;
    e.preventDefault();
    act[e.key]();
    this.wake();
  }

  private full() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void this.screen.requestFullscreen?.().catch(() => undefined);
  }

  private poster() {
    const i = this.item;
    if (this.ended) {
      return html`<div class="shade solid">
        ${this.next ? html`<h2>${this.t('Up next', 'E latelang')}: ${this.t(this.next.title)}</h2>
          <a class="btn solid" href=${itemHref(this.next)}><ms-icon name="play" fill></ms-icon>${this.t('Watch next', 'Shebella e latelang')}${this.count ? ` · ${this.count}` : ''}</a>
          ${this.count ? html`<button class="btn" @click=${this.hold}>${this.t('Stay here', 'Lula mona')}</button>` : nothing}` : nothing}
        <button class="btn" @click=${() => { this.hold(); void this.start(); }}><ms-icon name="back"></ms-icon>${this.t('Watch again', 'Shebella hape')}</button></div>`;
    }
    if (this.asking) {
      return html`<div class="shade solid"><h2>${this.t(i.guidance)}</h2><p>${this.t('This programme may not suit everyone in the room.', 'Lenaneo lena le ka ’na la se tšoanele bohle.')}</p>
        <div class="row"><button class="btn solid" @click=${() => this.start()}>${this.t('Continue', 'Tsoela pele')}</button><button class="btn" @click=${() => (this.asking = false)}>${this.t('Go back', 'Khutla')}</button></div></div>`;
    }
    if (this.mine && this.s.isPlaying) {
      return html`<div class="shade solid"><ms-icon name="listen" style="font-size:34px"></ms-icon><p>${this.t('Playing as sound only, which uses far less data.', 'E bapala ka lentsoe feela, e sebelisa data e nyane.')}</p>
        <button class="btn" @click=${() => this.start()}><ms-icon name="tv"></ms-icon>${this.t('Bring the picture back', 'Khutlisa setšoantšo')}</button></div>`;
    }
    return html`<div class="shade"><button class="big" aria-label=${this.t('Play', 'Bapala')} @click=${this.ask}><ms-icon name="play" fill></ms-icon></button>
      ${i.duration ? html`<p>${this.t('About', 'Hoo e ka bang')} ${estimateMb(i.duration, 'video')} MB</p>` : nothing}</div>`;
  }

  render() {
    const i = this.item;
    if (!availability(i).ok) return html`<ms-gate .item=${i}></ms-gate>`;
    const { currentTime, duration, isPlaying, volume, speed } = this.s;
    const live = i.kind === 'live-tv';
    const showVideo = this.on && !this.ended;
    return html`
      <div class="screen ${showVideo && !this.awake && isPlaying ? 'asleep' : ''}" @pointermove=${this.wake} @focusin=${this.wake}>
        ${this.on && i.media ? STREAM.test(i.media.src)
          ? html`<stream-player .src=${i.media.src} .type=${i.media.type ?? 'application/x-mpegURL'}></stream-player>`
          : html`<video playsinline preload="none" ?loop=${live} @click=${() => playbackService.togglePlay()}></video>`
          : html`<ms-art .seed=${i.series ?? i.id} .src=${i.image ?? ''}></ms-art>`}
        ${showVideo ? html`
          ${i.watermark?.visual ? html`<div class="mark">${walker}${i.rights.exclusive ? i.source.name : 'mPlayer'}</div>${i.rights.exclusive ? html`<span class="code num" aria-hidden="true">${sessionCode}</span>` : nothing}` : nothing}
          <div class="controls">
            ${live ? nothing : html`<input type="range" min="0" max=${duration || 1} step="0.1" .value=${String(currentTime)} aria-label=${this.t('Position', 'Sebaka')} aria-valuetext=${clock(currentTime)}
              @input=${(e: Event) => playbackService.seek(Number((e.target as HTMLInputElement).value))} />`}
            <div class="line">
              <button aria-label=${isPlaying ? this.t('Pause', 'Emisa') : this.t('Play', 'Bapala')} @click=${() => playbackService.togglePlay()}><ms-icon name=${isPlaying ? 'pause' : 'play'} fill></ms-icon></button>
              ${live ? html`<span class="live">${this.t('Live', 'E phelang')}</span>` : html`
                <button aria-label=${this.t('Back 10 seconds', 'Morao metsotsoana e 10')} @click=${() => playbackService.skip(-10)}><ms-icon name="back"></ms-icon></button>
                <button aria-label=${this.t('Forward 10 seconds', 'Pele metsotsoana e 10')} @click=${() => playbackService.skip(10)}><ms-icon name="forward"></ms-icon></button>
                <span class="num small">${clock(currentTime)} / ${clock(duration)}</span>`}
              <span class="grow"></span>
              ${live ? nothing : html`<button class="opt" aria-label=${this.t('Speed', 'Lebelo')} @click=${() => playbackService.setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1)}>${speed}×</button>`}
              <button aria-label=${this.t('Sound only', 'Lentsoe feela')} title=${this.t('Sound only', 'Lentsoe feela')} @click=${this.soundOnly}><ms-icon name="listen"></ms-icon></button>
              <button class="opt" aria-label=${volume ? this.t('Mute', 'Khutsisa') : this.t('Unmute', 'Bula lentsoe')} @click=${() => playbackService.setVolume(volume ? 0 : 1)}><ms-icon name=${volume ? 'volume' : 'mute'}></ms-icon></button>
              ${document.pictureInPictureEnabled ? html`<button class="opt" aria-label=${this.t('Small window', 'Fensetere e nyane')} @click=${() => this.media?.requestPictureInPicture().catch(() => undefined)}><ms-icon name="pip"></ms-icon></button>` : nothing}
              <button aria-label=${this.t('Full screen', 'Skrini se tletseng')} @click=${this.full}><ms-icon name="full"></ms-icon></button>
            </div>
          </div>` : this.poster()}
      </div>`;
  }
}
