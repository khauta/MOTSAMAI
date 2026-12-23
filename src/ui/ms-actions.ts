import { html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { isSaved, toggleSaved } from '../platform/library';
import { share, toast } from '../platform/toast';
import { availability } from '../platform/region';
import { offlineMediaManager } from '../services/offline-media.manager';
import { resolveMedia } from '../platform/storage';
import { estimateMb } from '../platform/prefs';
import type { ContentItem } from '../platform/types';
import './ms-icon';

/** Save, share and offline, the same everywhere. */
@customElement('ms-actions')
export class MsActions extends MsElement {
  @property({ attribute: false }) item!: ContentItem;
  @state() private offline: 'no' | 'busy' | 'yes' = 'no';
  static styles = [base];

  protected willUpdate(c: Map<string, unknown>) {
    if (c.has('item') && this.item?.rights.offline) {
      const id = this.item.id;
      offlineMediaManager.isCached(id).then((y) => { if (this.item.id === id) this.offline = y ? 'yes' : 'no'; });
    }
  }

  private async toggleOffline() {
    const { id, media, title } = this.item;
    if (this.offline === 'yes') {
      await offlineMediaManager.deleteCachedMedia(id);
      this.offline = 'no';
      return;
    }
    this.offline = 'busy';
    try {
      await offlineMediaManager.downloadMedia(id, this.t(title), await resolveMedia(media!.src));
      this.offline = 'yes';
      toast(this.t('Ready to play without data', 'E ka bapaloa ntle le data'), 'success');
    } catch {
      this.offline = 'no';
      toast(this.t('The download failed. Check your connection and try again.', 'Ho khoasolla ho hlolehile. Leka hape.'), 'error');
    }
  }

  render() {
    const i = this.item;
    const saved = isSaved(i.id);
    return html`<div class="row">
      <button class="btn ${saved ? 'on' : ''}" aria-pressed=${saved} @click=${() => toggleSaved(i.id)}>
        <ms-icon name=${saved ? 'check' : 'plus'}></ms-icon>${saved ? this.t('Saved', 'E bolokiloe') : this.t('Save', 'Boloka')}</button>
      <button class="btn" @click=${() => share(this.t(i.title))}><ms-icon name="share"></ms-icon>${this.t('Share', 'Arolelana')}</button>
      ${i.rights.offline && i.media && availability(i).ok ? html`
        <button class="btn ${this.offline === 'yes' ? 'on' : ''}" ?disabled=${this.offline === 'busy'} @click=${this.toggleOffline}>
          <ms-icon name=${this.offline === 'yes' ? 'check' : 'download'}></ms-icon>
          ${this.offline === 'yes' ? this.t('On this device', 'E mohaleng')
            : this.offline === 'busy' ? this.t('Downloading', 'E a khoasolla')
            : html`${this.t('Download', 'Khoasolla')}${i.duration ? html` <span class="muted small">≈ ${estimateMb(i.duration, 'audio', 'balanced')} MB</span>` : nothing}`}
        </button>` : nothing}
    </div>`;
  }
}
