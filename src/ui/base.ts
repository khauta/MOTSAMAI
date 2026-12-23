import { LitElement } from 'lit';
import { localizationService } from '../services/localization.service';
import { region } from '../platform/region';
import { prefs } from '../platform/prefs';
import { library } from '../platform/library';
import { content } from '../platform/content/repository';
import { tx, type LText } from '../platform/types';

/**
 * Base for Motsamai elements. Re-renders when language, region, preferences, the
 * visitor's shelf or the catalogue change, so views never subscribe by hand.
 */
export class MsElement extends LitElement {
  private _subs: Array<() => void> = [];
  private _firstLang = true;

  /** Add subscriptions or timers that should end with the element. */
  protected onConnect(): Array<() => void> {
    return [];
  }

  connectedCallback() {
    super.connectedCallback();
    const update = () => this.requestUpdate();
    this._subs = [
      localizationService.subscribe(() => {
        if (!this._firstLang) update();
        this._firstLang = false;
      }),
      region.subscribe(update),
      prefs.subscribe(update),
      library.subscribe(update),
      content.subscribe(update),
      ...this.onConnect(),
    ];
  }

  disconnectedCallback() {
    this._subs.forEach((u) => u());
    this._subs = [];
    super.disconnectedCallback();
  }

  protected get locale() {
    return localizationService.getLanguage();
  }

  /** Text for the current language: `this.t(item.title)` or `this.t('Save', 'Boloka')`. */
  protected t(text: LText | string | undefined, st?: string): string {
    return typeof text === 'string' ? (this.locale === 'st' && st) || text : tx(text, this.locale);
  }
}

export const every = (ms: number, fn: () => void) => {
  const id = setInterval(() => !document.hidden && fn(), ms);
  return () => clearInterval(id);
};
