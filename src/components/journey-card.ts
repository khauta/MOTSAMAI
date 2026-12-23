import { html, css, nothing } from 'lit';
import { customElement } from 'lit/decorators.js';
import { MsElement } from '../ui/base';
import { base } from '../ui/styles';
import { arrival } from '../platform/journey';
import '../ui/ms-art';

/** Appears when the traveller reaches a district. Quiet, and gone with one tap. */
@customElement('journey-card')
export class JourneyCard extends MsElement {
  static styles = [base, css`
    aside { position: fixed; z-index: 80; right: var(--page-x); bottom: calc(var(--player-h) + 24px); width: min(380px, calc(100vw - 2 * var(--page-x))); background: var(--surface-container-high); border-radius: var(--radius-xl); overflow: hidden; box-shadow: var(--shadow-2xl); }
    @media (max-width: 899px) { aside { bottom: calc(var(--player-h) + 74px); } }
    ms-art { height: 84px; }
    .in { padding: 18px 20px 20px; display: grid; gap: 10px; }
    h2 { font-size: 23px; font-weight: 800; }
    @media (prefers-reduced-motion: no-preference) { aside { animation: up .5s cubic-bezier(.16, 1, .3, 1); } }
    @keyframes up { from { transform: translateY(30px); opacity: 0; } }
  `];

  protected onConnect() {
    return [arrival.subscribe(() => this.requestUpdate())];
  }

  render() {
    const a = arrival.value;
    if (!a) return nothing;
    const close = () => arrival.set(null);
    return html`<aside role="status"><ms-art seed=${a.stop.code} variant="litema"></ms-art><div class="in">
      <h2>${a.home ? this.t('Home again. You walked all ten districts.', 'U khutletse hae. U tsamaile litereke tsohle tse leshome.') : this.t(`You have reached ${a.stop.name}`, `U fihlile ${a.stop.name}`)}</h2>
      <p>${this.t(a.stop.note)}</p>
      <div class="row"><a class="btn solid sm" href="/leeto" @click=${close}>${this.t('See your blanket', 'Bona kobo ea hau')}</a><button class="btn sm" @click=${close}>${this.t('Walk on', 'Tsoela pele')}</button></div></div></aside>`;
  }
}
