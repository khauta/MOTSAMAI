import { html, css, svg, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { walker } from './mark';
import { journey, where } from '../platform/journey';
import { maseruMinutes } from '../platform/schedule';
import { whistle } from '../platform/playback';
import { prefs } from '../platform/prefs';

const SKIES = {
  night: ['#0d1430', '#2a2350', '#1a1636', '#120e26', '#0b0818'],
  dawn: ['#3a2456', '#c25a3c', '#6d2f3c', '#451d2a', '#26101a'],
  day: ['#17506f', '#4f93a0', '#3d6b57', '#2a4c3a', '#1a3022'],
  dusk: ['#4a1d3e', '#cf5a24', '#7a2c22', '#4f1b18', '#2b0f0e'],
};

/** Foreground ridge height, 0 to 1 across the scene, in the units of the drawing below. */
const ridge = (t: number) => 196 - 16 * Math.sin(t * Math.PI * 1.7 + 0.5) - 7 * Math.sin(t * 9);
const path = Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${i * 30} ${ridge(i / 40).toFixed(1)}`).join('') + 'V260H0Z';
const STARS = Array.from({ length: 46 }, (_, i) => [(i * 137.5) % 1200, (i * 61.8) % 120, 0.7 + ((i * 7) % 5) / 4]);

/**
 * The Maluti at the hour it is in Maseru. The traveller stands as far along the ridge as
 * the visitor has walked towards the next district, and answers when tapped.
 */
@customElement('ms-horizon')
export class MsHorizon extends MsElement {
  @property() sky = 'clear';
  @state() private says = 0;
  private hush = 0;

  static styles = [base, css`
    :host { position: relative; display: block; isolation: isolate; overflow: hidden; border-radius: var(--radius-xxl); color: #fff; }
    .scene { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; }
    .sun { left: var(--sx); top: var(--sy); position: absolute; z-index: -1; width: 52px; height: 52px; border-radius: 50%; translate: -50% -50%; background: #ffd27a; }
    .moon { width: 34px; height: 34px; background: #f4ecd8; }
    .veil { position: absolute; inset: 0 0 40%; z-index: -1; background: linear-gradient(rgba(8, 5, 14, .5), transparent); }
    .in { min-height: 264px; padding: 24px 26px 0; display: flex; flex-direction: column; justify-content: space-between; }
    .man { position: absolute; bottom: var(--y); left: var(--x); translate: -50% 5px; border: 0; background: none; padding: 0; width: 48px; height: 66px; color: #ff8a1f; display: grid; place-items: end center; transition: left 1.2s ease; }
    .man svg { height: 58px; width: auto; overflow: visible; }
    .bubble { position: absolute; bottom: calc(var(--y) + 72px); left: clamp(110px, var(--x), calc(100% - 110px)); translate: -50%; background: #fbe9d0; color: #2a1420; font-weight: 700; padding: 8px 14px; border-radius: 14px; width: max-content; max-width: 210px; text-align: center; }
    .leg { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 48px; font-weight: 600; font-size: 15px; margin: 0 -26px; padding: 0 26px; }
    .leg:hover b { text-decoration: underline; }
    .leg span { opacity: .92; }
    /* On a phone the greeting fills the sky, so the sun keeps to the corner. */
    @media (max-width: 640px) { .sun { left: 89%; top: 11%; } .in { min-height: 330px; padding: 20px 18px 0; } .leg { margin: 0 -18px; padding: 6px 18px; } .leg span { text-align: right; } }
    .still { transition: none; }
    @media (prefers-reduced-motion: no-preference) {
      .go { animation: go .5s ease-in-out 3; }
      .rain { animation: fall 1.1s linear infinite; }
      .star { animation: blink 5s ease-in-out infinite; }
      .calm * { animation: none !important; }
    }
    @keyframes go { 50% { transform: translateY(-6px) rotate(3deg); } }
    @keyframes fall { from { transform: translateY(-40px); } to { transform: translateY(0); } }
    @keyframes blink { 50% { opacity: .35; } }
  `];

  protected onConnect() {
    return [journey.subscribe(() => this.requestUpdate()), () => clearTimeout(this.hush)];
  }

  private greet = () => {
    this.says = (this.says % 3) + 1;
    clearTimeout(this.hush);
    this.hush = window.setTimeout(() => (this.says = 0), 5000);
    void whistle();
  };

  render() {
    const m = maseruMinutes();
    const sky = SKIES[m < 300 || m >= 1170 ? 'night' : m < 420 ? 'dawn' : m < 1020 ? 'day' : 'dusk'];
    const dark = sky === SKIES.night;
    const { here, next, part, left } = where();
    const t = 0.1 + part * 0.8;
    const sun = dark ? 0.8 : Math.min(1, Math.max(0, (m - 300) / 870));
    const month = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Maseru', month: 'numeric' }).format());
    const snow = this.sky === 'snow' || (month >= 6 && month <= 8);
    const wet = this.sky === 'rain' || this.sky === 'storm';
    const line = [
      '',
      this.t('Khotso! Peace to you.', 'Khotso!'),
      this.t(`U ea kae? Where to? ${next.name}, slowly.`, `U ea kae? Ke ea ${next.name}, butle-butle.`),
      this.t('Khotso, pula, nala.', 'Khotso, pula, nala.'),
    ][this.says];
    const calm = prefs.value.calm;
    return html`<div class="in ${calm ? 'calm' : ''}">
      <div class="scene" style="background:linear-gradient(${sky[0]}, ${sky[1]} 85%)"></div>
      ${dark ? html`<svg class="scene" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        ${STARS.map(([x, y, r], i) => svg`<circle class=${i % 6 ? '' : 'star'} cx=${x} cy=${y} r=${r} fill="#fff" opacity=".85"/>`)}
        <g fill="#fff"><circle cx="685" cy="24" r="2.6"/><circle cx="681" cy="72" r="3"/><circle cx="660" cy="46" r="2.6"/><circle cx="704" cy="42" r="2.2"/><circle cx="695" cy="54" r="1.4"/></g></svg>` : nothing}
      <i class="sun ${dark ? 'moon' : ''}" style="--sx:${dark ? 63 : 10 + sun * 80}%;--sy:${dark ? 24 : 58 - Math.sin(sun * Math.PI) * 37}%"></i>
      <svg class="scene" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 150L90 92L150 120L240 58L300 58L380 118L470 70L560 124L650 46L720 96L800 66L880 66L960 122L1050 74L1130 116L1200 84V260H0Z" fill=${sky[2]}/>
        ${snow ? svg`<path d="M240 58H300L322 75L296 70L276 80L252 68L222 72ZM650 46L686 72L664 68L646 80L628 63ZM800 66H880L900 81L868 76L842 86L818 74L784 80Z" fill="#f3f6fa"/>` : nothing}
        <path d="M0 176L110 140L200 166L330 124L430 160L540 138L610 138L720 172L850 130L960 164L1080 142L1200 170V260H0Z" fill=${sky[3]}/>
        ${wet ? svg`<g class="rain" stroke="#cfe4f2" stroke-width="1.6" opacity=".5">${Array.from({ length: 44 }, (_, i) => svg`<path d=${`M${(i * 97) % 1200} ${(i * 53) % 240}l-5 18`}/>`)}</g>` : nothing}
        <path d=${path} fill=${sky[4]}/>
      </svg><div class="veil"></div>
      <slot></slot>
      <button class="man ${calm ? 'still' : ''}" style="--x:${t * 100}%;--y:${100 - (ridge(t) / 260) * 100}%" aria-label=${this.t('Greet the traveller', 'Lumelisa motsamai')} @click=${this.greet}><span class=${this.says ? 'go' : ''}>${walker}</span></button>
      <p role="status">${line ? html`<span class="bubble" style="--x:${t * 100}%;--y:${100 - (ridge(t) / 260) * 100}%">${line}</span>` : nothing}</p>
      <a class="leg" href="/leeto"><b>${here.name}</b><span>${left === 1 ? this.t(`One more to ${next.name}`, `Ho setse e le ’ngoe ho ea ${next.name}`) : this.t(`${left} more to ${next.name}`, `Ho setse tse ${left} ho ea ${next.name}`)}</span></a>
    </div>`;
  }
}
