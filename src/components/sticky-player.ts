import { html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { MsElement, base, clock } from '../ui';
import { itemHref } from '../platform/modules';
import { router } from '../platform/router';
import { content } from '../platform/content/repository';
import { onNow } from '../platform/schedule';
import '../ui/ms-rest';
import { playbackService } from '../services/playback.service';

const SPEEDS = [1, 1.25, 1.5, 2, 0.75];

/** The player that follows people around the platform. */
@customElement('sticky-player')
export class StickyPlayer extends MsElement {
  @state() private s = playbackService.getState();

  static styles = [base, css`
    footer { position: fixed; z-index: 54; inset: auto 0 0; background: var(--surface-container-high); box-shadow: 0 -6px 24px rgba(0, 0, 0, .35); }
    @media (max-width: 899px) { footer { bottom: calc(59px + env(safe-area-inset-bottom)); } :host([kids]) footer { bottom: 0; } }
    .in { display: flex; align-items: center; gap: 14px; height: 72px; padding: 0 var(--page-x); }
    .what { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1; }
    ms-art { width: 48px; height: 48px; border-radius: var(--radius-md); flex: none; }
    .what div { min-width: 0; }
    .what strong, .what span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .what strong { font-family: var(--font-display); font-size: 16px; }
    .what span { font-size: 14px; color: var(--on-surface-variant); }
    a:hover strong { text-decoration: underline; }
    button { border: 0; background: none; width: 44px; height: 44px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; flex: none; }
    button:hover { background: var(--surface-container-highest); }
    .play { background: var(--primary-container); color: var(--ink); width: 50px; height: 50px; font-size: 18px; }
    .play:hover { background: var(--primary-color); }
    input[type=range] { position: absolute; inset: -9px 0 auto; width: 100%; height: 18px; margin: 0; appearance: none; background: none; cursor: pointer; }
    input[type=range]::-webkit-slider-runnable-track { height: 5px; background: linear-gradient(90deg, var(--primary-container) var(--p), var(--outline-variant) var(--p)); }
    input[type=range]::-moz-range-track { height: 5px; background: linear-gradient(90deg, var(--primary-container) var(--p), var(--outline-variant) var(--p)); }
    input[type=range]::-webkit-slider-thumb { appearance: none; width: 15px; height: 15px; margin-top: -5px; border-radius: 50%; background: var(--primary-container); }
    input[type=range]::-moz-range-thumb { width: 15px; height: 15px; border: 0; border-radius: 50%; background: var(--primary-container); }
    @media (max-width: 640px) { .wide { display: none; } .in { gap: 6px; height: 64px; } }
  `];

  protected onConnect() {
    return [playbackService.subscribe((s) => (this.s = s)), router.subscribe(() => this.requestUpdate())];
  }

  render() {
    const { show, currentTime, duration, isPlaying, speed } = this.s;
    if (!show) return nothing;
    const item = content.get(show.id);
    const now = show.isLive ? onNow(show.id).now : undefined;
    const p = duration > 0 && isFinite(duration) ? (currentTime / duration) * 100 : 0;
    const href = item ? itemHref(item) : '/device';
    return html`
      <footer aria-label=${this.t('Player', 'Sebapali')}>
        ${show.isLive ? nothing : html`<input type="range" min="0" max=${duration || 1} step="1" .value=${String(currentTime)} style="--p:${p}%"
          aria-label=${this.t('Position', 'Sebaka')} aria-valuetext="${clock(currentTime)} / ${clock(duration)}"
          @input=${(e: Event) => playbackService.seek(Number((e.target as HTMLInputElement).value))} />`}
        <div class="in">
          <a class="what" href=${href}>
            <ms-art .seed=${item?.series ?? show.id} .src=${item?.image ?? ''}></ms-art>
            <div><strong>${item ? this.t(item.title) : show.title}</strong><span>${now ? this.t(now.title) : show.presenters || show.description}</span></div>
          </a>
          ${show.isLive ? html`<span class="live">${this.t('Live', 'E phelang')}</span>` : html`
            <span class="num small muted wide">${clock(currentTime)} / ${clock(duration)}</span>
            <button class="wide" aria-label=${this.t('Speed', 'Lebelo')} @click=${() => playbackService.setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}>${speed}×</button>
            <button class="wide" aria-label=${this.t('Back 15 seconds', 'Morao metsotsoana e 15')} @click=${() => playbackService.skip(-15)}><ms-icon name="back"></ms-icon></button>`}
          <ms-rest class="wide" ?live=${!!show.isLive}></ms-rest>
          <button class="play" aria-label=${isPlaying ? this.t('Pause', 'Emisa') : this.t('Play', 'Bapala')} @click=${() => playbackService.togglePlay()}><ms-icon name=${isPlaying ? 'pause' : 'play'} fill></ms-icon></button>
          ${show.isLive ? nothing : html`<button aria-label=${this.t('Forward 15 seconds', 'Pele metsotsoana e 15')} @click=${() => playbackService.skip(15)}><ms-icon name="forward"></ms-icon></button>`}
          <button aria-label=${this.t('Close player', 'Koala')} @click=${() => playbackService.stop()}><ms-icon name="close"></ms-icon></button>
        </div>
      </footer>`;
  }
}
