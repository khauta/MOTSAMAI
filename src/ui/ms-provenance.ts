import { html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { describeGeo } from '../platform/region';
import type { ContentItem } from '../platform/types';
import './ms-icon';

/** Where this came from, who owns it, where it may play and how it is protected. */
@customElement('ms-provenance')
export class MsProvenance extends MsElement {
  @property({ attribute: false }) item!: ContentItem;

  static styles = [base, css`
    h2 { font-size: 18px; margin-bottom: 10px; display: flex; gap: 9px; align-items: center; }
    h2 ms-icon { color: var(--live); }
    dl { display: grid; grid-template-columns: auto 1fr; gap: 8px 18px; font-size: 15px; }
    dt { color: var(--on-surface-variant); }
    dd { overflow-wrap: anywhere; }
  `];

  render() {
    const i = this.item;
    const marks = [i.watermark?.sound && this.t('whistle', 'mololi'), i.watermark?.visual && i.kind !== 'audio' && this.t('on-screen mark', 'letšoao')].filter(Boolean).join(', ');
    return html`<section class="panel"><h2><ms-icon name="shield"></ms-icon>${this.t('About this edition', 'Ka khatiso ena')}</h2><dl>
      <dt>${this.t('Made by', 'E entsoe ke')}</dt><dd>${i.source.name}</dd>
      <dt>${this.t('Rights', 'Litokelo')}</dt><dd>${i.rights.exclusive ? this.t(`Licensed only to Motsamai by ${i.rights.owner}`, `Motsamai feela, ka tumello ea ${i.rights.owner}`) : i.rights.owner}</dd>
      <dt>${this.t('Available', 'E fumaneha')}</dt><dd>${this.t(describeGeo(i.geo))}</dd>
      ${marks ? html`<dt>${this.t('Labelled with', 'E tšoailoe ka')}</dt><dd>${marks}</dd>` : nothing}
      ${i.integrity ? html`<dt>${this.t('Fingerprint', 'Letšoao la monoana')}</dt><dd class="num">${i.integrity.root.slice(0, 24)}…</dd>` : nothing}
    </dl></section>`;
  }
}
