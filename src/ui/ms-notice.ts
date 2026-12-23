import { html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { availability, describeGeo, placeName, region } from '../platform/region';
import type { ContentItem } from '../platform/types';
import './ms-icon';

/** Empty, missing and error states, always with a way forward. */
@customElement('ms-notice')
export class MsNotice extends MsElement {
  @property() icon = 'search';
  @property() heading = '';
  @property() text = '';

  static styles = [base, css`
    div { display: grid; justify-items: start; gap: 10px; padding: 28px; border-radius: var(--radius-xl); background: var(--surface-container-low); }
    ms-icon { font-size: 26px; color: var(--primary-color); }
    h2 { font-size: 21px; }
  `];

  render() {
    return html`<div><ms-icon name=${this.icon}></ms-icon><h2>${this.heading}</h2>${this.text ? html`<p class="muted">${this.text}</p>` : nothing}<slot></slot></div>`;
  }
}

/** Explains why an item cannot be opened here. */
@customElement('ms-gate')
export class MsGate extends MsElement {
  @property({ attribute: false }) item!: ContentItem;

  static styles = [base];

  render() {
    const v = availability(this.item);
    if (v.ok) return html`<slot></slot>`;
    const place = this.t(placeName(region.value));
    const text = v.reason === 'region'
      ? this.t(`The rights holder has limited this. ${this.t(describeGeo(this.item.geo))}. You are viewing from ${place}.`,
          `Mong’a litokelo o behile meeli. ${this.t(describeGeo(this.item.geo))}. U shebelletse u le ${place}.`)
      : v.reason === 'not-yet' ? this.t('It has not been released yet.', 'Ha e e-s’o lokolloe.')
      : this.t('Our licence for this has ended.', 'Laesense ea rona e felile.');
    return html`<ms-notice icon="lock" heading=${this.t('Not available where you are', 'Ha e fumanehe moo u leng teng')} text=${text}></ms-notice>`;
  }
}
