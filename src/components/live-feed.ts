import { html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement, every, base, ago } from '../ui';
import { live, type LiveEvent } from '../platform/live';
import { getModule } from '../platform/modules';

/** Real-time updates. Any module can place one and choose its channel. */
@customElement('live-feed')
export class LiveFeed extends MsElement {
  @property() channel = 'all';
  @property({ type: Number }) max = 6;
  @state() private items: LiveEvent[] = [];
  @state() private live = false;
  private stop?: () => void;

  static styles = [base, css`
    .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    h2 { font-size: 20px; }
    li { padding: 12px 0; border-top: 1px solid var(--outline-variant); display: grid; gap: 3px; }
    li:first-child { border-top: 0; }
    li.new { animation: arrive .5s ease-out; }
    @keyframes arrive { from { opacity: 0; transform: translateY(-10px); } }
    @media (prefers-reduced-motion: reduce) { li.new { animation: none; } }
    .meta { font-size: 14px; color: var(--on-surface-variant); display: flex; gap: 10px; }
    .meta b { color: var(--a); }
    a:hover { text-decoration: underline; text-underline-offset: 3px; }
    .key { font-weight: 700; }
  `];

  protected onConnect() {
    return [every(30_000, () => this.requestUpdate()), () => this.stop?.()];
  }

  protected willUpdate(c: Map<string, unknown>) {
    if (!c.has('channel')) return;
    this.stop?.();
    this.items = [];
    this.stop = live.connect(this.channel,
      (e) => { this.items = [e, ...this.items.filter((i) => i.id !== e.id)].slice(0, this.max); },
      (on) => { this.live = on; });
  }

  render() {
    return html`
      <div class="top"><h2>${this.t('Happening now', 'Ho etsahala joale')}</h2>
        ${this.live ? html`<span class="live">${this.t('Live', 'E phelang')}</span>` : html`<span class="muted small">${this.t('Reconnecting', 'E a hokela')}</span>`}</div>
      <ol>${this.items.map((e, n) => {
        const m = getModule(e.module);
        return html`<li class=${n === 0 ? 'new' : ''} style="--a:${m?.accent ?? 'inherit'}">
          <span class="meta">${m ? html`<b>${this.t(m.name)}</b>` : nothing}${ago(e.at, this.locale)}</span>
          ${e.href ? html`<a class=${e.key ? 'key' : ''} href=${e.href}>${this.t(e.text)}</a>` : html`<span>${this.t(e.text)}</span>`}
        </li>`;
      })}</ol>`;
  }
}
