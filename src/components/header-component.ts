import { html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { MsElement, base } from '../ui';
import { walker } from '../ui/mark';
import { modules, matchModule } from '../platform/modules';
import { router } from '../platform/router';
import { placeName, region } from '../platform/region';
import { prefs } from '../platform/prefs';
import { localizationService } from '../services/localization.service';

const LANGUAGES = [['st', 'Sesotho', 'ST'], ['en', 'English', 'EN']] as const;

/** Global bar: brand, search and personal tools, then every module. */
@customElement('header-component')
export class HeaderComponent extends MsElement {
  @state() private more = false;

  static styles = [base, css`
    header { position: sticky; top: 0; z-index: 60; background: var(--surface-container-low); border-bottom: 1px solid var(--outline-variant); }
    header::after { content: ''; position: absolute; left: 0; right: 0; top: 100%; height: var(--thread-h, 0); background: var(--thread); pointer-events: none; }
    .top { height: var(--header-h); display: flex; align-items: center; gap: 10px; padding: 0 var(--page-x); }
    .brand { display: flex; align-items: center; gap: 9px; color: var(--primary-container); font: 800 23px/1 var(--font-display); letter-spacing: -.025em; }
    .brand svg { height: 36px; width: auto; }
    .grow { flex: 1; }
    .tool { min-height: 44px; min-width: 44px; padding: 0 12px; border: 0; border-radius: var(--radius-full); background: none; display: inline-flex; gap: 7px; align-items: center; justify-content: center; font-weight: 600; font-size: 15px; }
    .tool:hover { background: var(--surface-container-highest); }
    .search { border: 1px solid var(--outline-variant); min-width: 220px; justify-content: flex-start; color: var(--on-surface-variant); }
    .langs { display: inline-flex; border: 1px solid var(--outline-variant); border-radius: var(--radius-full); padding: 3px; }
    .langs button { min-width: 40px; min-height: 38px; padding: 0 13px; border: 0; border-radius: var(--radius-full); background: none; font-weight: 600; font-size: 14px; color: var(--on-surface-variant); }
    .langs button:hover { color: var(--on-surface); }
    .langs button[aria-pressed='true'] { background: var(--primary-container); color: var(--ink); }
    nav { display: flex; align-items: stretch; height: var(--nav-h); padding: 0 calc(var(--page-x) - 14px); position: relative; }
    nav > a, nav > button { padding: 0 14px; display: inline-flex; align-items: center; gap: 6px; font-weight: 600; font-size: 15px; border: 0; background: none; border-bottom: 3px solid transparent; color: var(--on-surface-variant); }
    nav > a:hover, nav > button:hover { color: var(--on-surface); border-color: var(--outline); }
    nav > a[aria-current], nav > button.on { color: var(--on-surface); border-color: var(--a, var(--primary-container)); }
    .menu { position: absolute; top: 100%; right: var(--page-x); width: min(640px, calc(100vw - 32px)); background: var(--surface-container-high); border-radius: 0 0 var(--radius-xl) var(--radius-xl); box-shadow: var(--shadow-xl); padding: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
    .menu a { display: grid; grid-template-columns: auto 1fr; gap: 0 12px; padding: 12px; border-radius: var(--radius-md); }
    .menu a:hover { background: var(--surface-container-highest); }
    .menu ms-icon { grid-row: span 2; color: var(--a); font-size: 22px; margin-top: 2px; }
    .menu small { font-size: 14px; color: var(--on-surface-variant); }
    @media (max-width: 899px) { nav, .wide { display: none !important; } .search { min-width: 44px; padding: 0; border: 0; justify-content: center; } }
    @media (min-width: 900px) { .menu-btn, .short { display: none; } }
    @media (max-width: 420px) { .brand span { display: none; } }
  `];

  protected onConnect() {
    const away = (e: Event) => { if (!e.composedPath().includes(this)) this.more = false; };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') this.more = false; };
    document.addEventListener('click', away);
    document.addEventListener('keydown', esc);
    return [
      router.subscribe(() => { this.more = false; this.requestUpdate(); }),
      () => { document.removeEventListener('click', away); document.removeEventListener('keydown', esc); },
    ];
  }

  private emit(name: string) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
  }

  render() {
    const kids = prefs.value.kids;
    const here = matchModule(router.route.path)?.id;
    const primary = modules.filter((m) => m.nav === 'primary' && (!kids || m.id === 'tsa-bana'));
    const more = modules.filter((m) => m.nav === 'more');
    return html`
      <header>
        <div class="top">
          <button class="tool menu-btn" aria-label=${this.t('Menu', 'Lethathamo')} @click=${() => this.emit('toggle-drawer')}><ms-icon name="menu"></ms-icon></button>
          <a class="brand" href=${kids ? '/tsa-bana' : '/'} aria-label="Motsamai">${walker}<span>Motsamai</span></a>
          <div class="grow"></div>
          ${kids ? nothing : html`
            <button class="tool search" @click=${() => this.emit('open-search')} aria-label=${this.t('Search', 'Batla')}><ms-icon name="search"></ms-icon><span class="wide">${this.t('Search Motsamai', 'Batla Motsamai')}</span></button>
            <a class="tool wide" href="/settings#region" title=${this.t('Your region', 'Sebaka sa hau')}><ms-icon name="pin"></ms-icon>${this.t(placeName(region.value))}</a>`}
          <div class="langs" role="group" aria-label=${this.t('Language', 'Puo')}>
            ${LANGUAGES.map(([id, name, short]) => html`<button lang=${id} aria-label=${name} aria-pressed=${this.locale === id} @click=${() => localizationService.setLanguage(id)}><span class="wide">${name}</span><span class="short">${short}</span></button>`)}
          </div>
          ${kids ? nothing : html`<a class="tool wide" href="/mine" aria-label=${this.t('My Motsamai', 'Motsamai ea ka')}><ms-icon name="user"></ms-icon></a>`}
        </div>
        <nav aria-label=${this.t('Modules', 'Likarolo')}>
          ${primary.map((m) => html`<a href=${m.path} style="--a:${m.accent}" aria-current=${here === m.id ? 'page' : nothing}>${this.t(m.name)}</a>`)}
          ${kids ? nothing : html`
            <button class=${more.some((m) => m.id === here) ? 'on' : ''} aria-expanded=${this.more} @click=${() => (this.more = !this.more)}>${this.t('More', 'Tse ling')}<ms-icon name=${this.more ? 'close' : 'plus'}></ms-icon></button>
            ${this.more ? html`<div class="menu">${more.map((m) => html`<a href=${m.path} style="--a:${m.accent}"><ms-icon name=${m.icon}></ms-icon><strong>${this.t(m.name)}</strong><small>${this.t(m.tagline)}</small></a>`)}</div>` : nothing}`}
        </nav>
      </header>`;
  }
}
