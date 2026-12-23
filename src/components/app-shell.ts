import { html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { MsElement, base } from '../ui';
import { modules, matchModule } from '../platform/modules';
import { router } from '../platform/router';
import { prefs } from '../platform/prefs';
import './nav-drawer';

const SIDE = [
  { href: '/', icon: 'home', en: 'Home', st: 'Lapeng' },
  { href: '/litaba/live', icon: 'radio', en: 'Live', st: 'E phelang' },
  { href: '/mine', icon: 'library', en: 'My list', st: 'Tsa ka' },
  { href: '/device', icon: 'folder', en: 'My files', st: 'Lifaele' },
  { href: '/studio', icon: 'upload', en: 'Studio', st: 'Studio' },
  { href: '/settings', icon: 'settings', en: 'Settings', st: 'Litlhophiso' },
];
const TABS = ['home', 'litaba', 'mplayer', 'mamela', 'tsa-bana'];

/** Frame around every module: sidebar on large screens, drawer and bottom tabs on phones. */
@customElement('app-shell')
export class AppShell extends MsElement {
  @state() private drawer = false;

  static styles = [base, css`
    :host { min-height: 100vh; background: var(--surface-dim); color: var(--on-surface); }
    .side { display: none; }
    main { zoom: var(--read, 1); min-height: 70vh; padding-bottom: calc(var(--player-h) + 24px); outline: none; }
    @media (min-width: 1100px) {
      .side { display: flex; flex-direction: column; gap: 4px; position: fixed; z-index: 40; left: 0; width: 88px; top: calc(var(--header-h) + var(--nav-h) + 1px); bottom: var(--player-h); padding: 14px 8px; border-right: 1px solid var(--outline-variant); background: var(--surface-color); overflow-y: auto; }
      .body { padding-left: 88px; }
    }
    .side a { display: grid; justify-items: center; gap: 5px; padding: 10px 4px; border-radius: var(--radius-lg); font-size: 13px; font-weight: 600; color: var(--on-surface-variant); text-align: center; }
    .side a:hover { background: var(--surface-container-high); color: var(--on-surface); }
    .side a[aria-current] { background: var(--surface-container-highest); color: var(--on-surface); }
    .side a[aria-current] ms-icon { color: var(--primary-container); }
    .side ms-icon { font-size: 18px; }
    .tabs { position: fixed; z-index: 55; inset: auto 0 0; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; background: var(--surface-container-low); border-top: 1px solid var(--outline-variant); padding-bottom: env(safe-area-inset-bottom); }
    .tabs a { display: grid; justify-items: center; align-content: center; gap: 3px; height: 58px; font-size: 12.5px; font-weight: 600; color: var(--on-surface-variant); }
    .tabs a[aria-current] { color: var(--primary-container); }
    @media (min-width: 900px) { .tabs { display: none; } }
    @media (max-width: 899px) { main { padding-bottom: calc(var(--player-h) + 82px); } }
    .drawer { display: grid; gap: 2px; max-height: 100%; overflow-y: auto; }
    .drawer a { display: flex; align-items: center; gap: 14px; padding: 11px 10px; border-radius: var(--radius-md); font-weight: 600; }
    .drawer a:hover, .drawer a[aria-current] { background: var(--surface-container-highest); }
    .drawer ms-icon { color: var(--a, var(--primary-container)); }
    .drawer hr { width: 100%; border: 0; border-top: 1px solid var(--outline-variant); margin: 8px 0; }
    .skip { position: absolute; left: -999px; z-index: 99; background: var(--on-surface); color: var(--surface-color); padding: 12px 18px; }
    .skip:focus { left: 12px; top: 12px; }
  `];

  protected onConnect() {
    return [router.subscribe(() => { this.drawer = false; this.requestUpdate(); })];
  }

  private skip(e: Event) {
    e.preventDefault();
    this.renderRoot.querySelector('main')?.focus();
  }

  render() {
    const path = router.route.path;
    const here = matchModule(path)?.id;
    const kids = prefs.value.kids;
    const current = (on: boolean) => (on ? 'page' : nothing);
    return html`
      <a class="skip" href="#main" @click=${this.skip}>${this.t('Skip to content', 'Ea litabeng')}</a>
      <nav-drawer .isOpen=${this.drawer} @close=${() => (this.drawer = false)}>
        ${this.drawer ? html`<div class="drawer">
          ${modules.filter((m) => (kids ? m.id === 'tsa-bana' : m.nav !== 'hidden')).map((m) => html`<a href=${m.path} style="--a:${m.accent}" aria-current=${current(here === m.id)}><ms-icon name=${m.icon}></ms-icon>${this.t(m.name)}</a>`)}
          ${kids ? nothing : html`<hr />${SIDE.slice(1).map((s) => html`<a href=${s.href} aria-current=${current(path === s.href)}><ms-icon name=${s.icon}></ms-icon>${this.t(s.en, s.st)}</a>`)}`}
        </div>` : nothing}
      </nav-drawer>
      <slot name="header" @toggle-drawer=${() => (this.drawer = true)}></slot>
      ${kids ? nothing : html`<aside class="side" aria-label=${this.t('Shortcuts', 'Likhaoletso')}>
        ${SIDE.map((s) => html`<a href=${s.href} aria-current=${current(s.href === '/studio' ? here === 'studio' : path === s.href)}><ms-icon name=${s.icon}></ms-icon>${this.t(s.en, s.st)}</a>`)}
      </aside>`}
      <div class=${kids ? '' : 'body'}><main id="main" tabindex="-1"><slot></slot></main></div>
      <slot name="player"></slot>
      ${kids ? nothing : html`<nav class="tabs" aria-label=${this.t('Main', 'Tse ka sehloohong')}>
        ${TABS.map((id) => modules.find((m) => m.id === id)!).map((m) => html`<a href=${m.path} aria-current=${current(here === m.id)}><ms-icon name=${m.icon}></ms-icon>${this.t(m.name)}</a>`)}
      </nav>`}`;
  }
}
