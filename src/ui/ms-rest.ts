import { html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { rest, restIn } from '../platform/queue';
import './ms-icon';

/** Sleep timer: a moon that opens a short list. */
@customElement('ms-rest')
export class MsRest extends MsElement {
  @property({ type: Boolean }) label = false;
  @property({ type: Boolean }) live = false;
  @state() private open = false;

  static styles = [base, css`
    :host { position: relative; display: inline-block; }
    .round { border: 0; background: none; min-width: 44px; height: 44px; border-radius: 22px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; font-weight: 700; font-size: 14px; }
    .round:hover { background: var(--surface-container-highest); }
    .on { color: var(--primary-color); }
    .menu { position: absolute; z-index: 70; bottom: calc(100% + 10px); right: 0; width: 230px; padding: 8px; background: var(--surface-container-highest); border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); display: grid; }
    :host([label]) .menu { left: 0; right: auto; }
    .menu button { border: 0; background: none; text-align: left; min-height: 44px; padding: 0 12px; border-radius: var(--radius-md); font-weight: 600; }
    .menu button:hover, .menu button[aria-pressed='true'] { background: var(--surface-bright); }
    .menu p { padding: 6px 12px; font-size: 14px; }
  `];

  protected onConnect() {
    const away = (e: Event) => { if (!e.composedPath().includes(this)) this.open = false; };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') this.open = false; };
    document.addEventListener('click', away);
    document.addEventListener('keydown', esc);
    const tick = setInterval(() => rest.value.until && this.requestUpdate(), 15_000);
    return [rest.subscribe(() => this.requestUpdate()), () => clearInterval(tick), () => document.removeEventListener('click', away), () => document.removeEventListener('keydown', esc)];
  }

  private choose(m: number | 'end' | null) {
    restIn(m);
    this.open = false;
  }

  render() {
    const { until } = rest.value;
    const left = typeof until === 'number' ? Math.max(1, Math.ceil((until - Date.now()) / 60_000)) : 0;
    const name = this.t('Sleep timer', 'Nako ea ho robala');
    const say = until === 'end' ? this.t('At the end', 'Qetellong') : left ? `${left} min` : '';
    return html`
      <button class="${this.label ? 'btn' : 'round'} ${until ? 'on' : ''}" aria-label="${name}${say ? `: ${say}` : ''}" aria-expanded=${this.open} @click=${() => (this.open = !this.open)}><ms-icon name="moon"></ms-icon>${this.label ? say || name : say}</button>
      ${this.open ? html`<div class="menu" role="group" aria-label=${name}><p class="muted">${this.t('Stop the sound, softly', 'Emisa molumo, butle')}</p>
        ${[15, 30, 60].map((m) => html`<button @click=${() => this.choose(m)}>${this.t(`In ${m} minutes`, `Ka mor’a metsotso e ${m}`)}</button>`)}
        ${this.live ? nothing : html`<button aria-pressed=${until === 'end'} @click=${() => this.choose('end')}>${this.t('When this ends', 'Ha sena se fela')}</button>`}
        ${until ? html`<button @click=${() => this.choose(null)}>${this.t('Keep playing', 'Tsoela pele ho bapala')}</button>` : nothing}</div>` : nothing}`;
  }
}
