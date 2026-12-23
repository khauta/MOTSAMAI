import { html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { getModule } from '../platform/modules';
import { router } from '../platform/router';
import './ms-icon';

/** The module's own front door: its name, colour and sections. */
@customElement('ms-masthead')
export class MsMasthead extends MsElement {
  @property() module = '';

  static styles = [base, css`
    .bar { border-bottom: 1px solid var(--outline-variant); background: linear-gradient(90deg, color-mix(in srgb, var(--a) 24%, transparent), transparent 70%); }
    .in { max-width: 1320px; margin: 0 auto; padding: 18px var(--page-x) 0; }
    .name { display: inline-flex; align-items: center; gap: 12px; font: 800 30px/1.1 var(--font-display); letter-spacing: -.02em; }
    .name ms-icon { color: var(--a); font-size: 25px; }
    p { margin: 4px 0 12px; }
    nav { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; margin: 0 -12px; }
    nav a { flex: none; padding: 12px; font-weight: 600; color: var(--on-surface-variant); border-bottom: 3px solid transparent; }
    nav a:hover { color: var(--on-surface); border-color: var(--outline); }
    nav a[aria-current] { color: var(--on-surface); border-color: var(--a); }
  `];

  protected onConnect() {
    return [router.subscribe(() => this.requestUpdate())];
  }

  render() {
    const m = getModule(this.module);
    if (!m) return nothing;
    const here = router.route.path;
    return html`
      <div class="bar" style="--a:${m.accent}"><div class="in">
        <a class="name" href=${m.path}><ms-icon name=${m.icon}></ms-icon>${this.t(m.name)}</a>
        <p class="muted">${this.t(m.tagline)}</p>
        ${m.tabs ? html`<nav aria-label=${this.t(m.name)}>${m.tabs.map((tab) => {
          const href = m.path + tab.path;
          const on = tab.path ? here.startsWith(href) : here === m.path;
          return html`<a href=${href} aria-current=${on ? 'page' : nothing}>${this.t(tab.label)}</a>`;
        })}</nav>` : nothing}
      </div></div>`;
  }
}
