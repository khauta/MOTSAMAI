import { html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { MsElement, base } from '../../ui';
import { prefs, estimateMb, type DataMode, type Theme } from '../../platform/prefs';
import { COUNTRIES, DISTRICTS, region } from '../../platform/region';
import { library } from '../../platform/library';
import { localizationService } from '../../services/localization.service';
import { offlineMediaManager } from '../../services/offline-media.manager';
import { clearPlaybackState } from '../../utils/db';
import { toast } from '../../platform/toast';
import type { LText } from '../../platform/types';

const DATA: Array<[DataMode, LText]> = [['lite', { en: 'Light', st: 'E bobebe' }], ['balanced', { en: 'Balanced', st: 'E lekaneng' }], ['full', { en: 'Best quality', st: 'Boleng bo botle' }]];
const THEMES: Array<[Theme, LText]> = [['midnight', { en: 'Midnight', st: 'Bosiu' }], ['oled', { en: 'Pure black', st: 'Botšo' }], ['sunset', { en: 'Maseru sunset', st: 'Maseru mantsiboea' }]];

@customElement('settings-view')
export class SettingsView extends MsElement {
  static styles = [base, css`
    .page { max-width: 820px; margin-left: 0; gap: 0; }
    @media (min-width: 1400px) { .page { margin-left: max(0px, calc((100% - 1320px) / 2)); } }
    section { display: grid; gap: 12px; padding: 26px 0; border-top: 1px solid var(--outline-variant); }
    section:first-child { border: 0; }
    h2 { font-size: 21px; }
    select { max-width: 340px; }
  `];

  private choose<T extends string>(label: string, now: T, options: Array<[T, LText]>, set: (v: T) => void) {
    return html`<div class="row" role="group" aria-label=${label}>${options.map(([v, n]) => html`<button class="chip" aria-pressed=${v === now} @click=${() => set(v)}>${this.t(n)}</button>`)}</div>`;
  }

  private async clear() {
    if (!confirm(this.t('Clear saved items, progress, quiz scores and downloads from this device?', 'Hlakola tsohle tse bolokiloeng mohaleng ona?'))) return;
    for (const r of await offlineMediaManager.listCachedResources()) await offlineMediaManager.deleteCachedMedia(r.id);
    library.set({ saved: [], following: [], progress: {}, quiz: {} });
    await clearPlaybackState();
    toast(this.t('Cleared from this device', 'Li hlakotsoe'), 'success');
  }

  render() {
    const p = prefs.value;
    return html`<div class="page">
      <section><h2>${this.t('Language', 'Puo')}</h2>${this.choose('Language', this.locale, [['st', { en: 'Sesotho' }], ['en', { en: 'English' }]], (v) => localizationService.setLanguage(v))}</section>
      <section><h2>${this.t('Data use', 'Tšebeliso ea data')}</h2>${this.choose('Data', p.data, DATA, (data) => prefs.patch({ data }))}
        <p class="muted">${this.t(`An hour of video uses about ${estimateMb(3600, 'video')} MB, and an hour of sound about ${estimateMb(3600, 'audio')} MB. These are targets; they take effect once media is encoded at several sizes.`, `Hora ea video e sebelisa hoo e ka bang ${estimateMb(3600, 'video')} MB, ’me hora ea lentsoe ${estimateMb(3600, 'audio')} MB. Ke litekanyetso.`)}</p></section>
      <section id="region"><h2>${this.t('Where you are', 'Moo u leng teng')}</h2>
        <select aria-label=${this.t('Region', 'Sebaka')} @change=${(e: Event) => region.set((e.target as HTMLSelectElement).value)}>
          <optgroup label="Lesotho">${DISTRICTS.map((d) => html`<option value=${d.code} ?selected=${d.code === region.value}>${this.t(d.name)}</option>`)}</optgroup>
          <optgroup label=${this.t('Elsewhere', 'Sebakeng se seng')}>${COUNTRIES.map((d) => html`<option value=${d.code} ?selected=${d.code === region.value}>${this.t(d.name)}</option>`)}</optgroup></select>
        <p class="muted">${this.t('Some rights cover only certain districts or countries. Change this to preview how the platform looks from elsewhere.', 'Litokelo tse ling li sebetsa litereking kapa linaheng tse itseng feela.')}</p></section>
      <section><h2>${this.t('Look', 'Ponahalo')}</h2>${this.choose('Theme', p.theme, THEMES, (theme) => prefs.patch({ theme }))}</section>
      <section><h2>${this.t('This device', 'Mohala ona')}</h2><p class="muted">${this.t('Your shelf, progress and downloads are kept here only.', 'Shelefo ea hau le tse khoasolotsoeng li mona feela.')}</p><div><button class="btn danger" @click=${this.clear}><ms-icon name="trash"></ms-icon>${this.t('Clear my data', 'Hlakola tsa ka')}</button></div></section>
    </div>`;
  }
}
