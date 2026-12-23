import { html, nothing } from 'lit';
import { customElement } from 'lit/decorators.js';
import { MsElement, base } from '../../ui';
import { content } from '../../platform/content/repository';
import { continuing, library } from '../../platform/library';
import type { ContentItem } from '../../platform/types';

@customElement('mine-view')
export class MineView extends MsElement {
  static styles = [base];
  render() {
    const pick = (ids: string[]) => ids.map((id) => content.published(id)).filter((i): i is ContentItem => !!i);
    const saved = pick(library.value.saved);
    const going = pick(continuing());
    return html`<div class="page">
      <ms-rail heading=${this.t('Carry on', 'Tsoela pele')} .items=${going}></ms-rail>
      ${saved.length ? html`<section><h2 class="title" style="margin-bottom:16px">${this.t('Saved', 'Tse bolokiloeng')}</h2><div class="grid">${saved.map((i) => html`<ms-card .item=${i}></ms-card>`)}</div></section>` : nothing}
      ${!saved.length && !going.length ? html`<ms-notice icon="library" heading=${this.t('Your shelf is empty, for now', 'Shelefo ea hau ha e na letho, hajoale')} text=${this.t('Save stories, films and episodes and they gather here. Nothing leaves this device.', 'Boloka litaba, lifilimi le likarolo, li tla bokana mona. Ha ho letho le tsoang mohaleng ona.')}><a class="btn solid" href="/">${this.t('Start exploring', 'Qala ho sheba')}</a></ms-notice>` : nothing}
    </div>`;
  }
}
