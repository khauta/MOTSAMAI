import { html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { MsElement, base } from '../ui';
import { content } from '../platform/content/repository';
import { modules } from '../platform/modules';
import { router } from '../platform/router';
import './motsamai-bottom-sheet';

/** Search across every module at once. */
@customElement('search-overlay')
export class SearchOverlay extends MsElement {
  @state() private isOpen = false;
  @state() private query = '';

  static styles = [base, css`
    .in { padding: 18px 20px 40px; display: grid; gap: 22px; }
    ul { display: grid; gap: 16px; }
    .mods { display: flex; flex-wrap: wrap; gap: 8px; }
  `];

  protected onConnect() {
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        this.open();
      }
    };
    window.addEventListener('keydown', key);
    return [router.subscribe(() => this.close()), () => window.removeEventListener('keydown', key)];
  }

  async open() {
    this.isOpen = true;
    await this.updateComplete;
    setTimeout(() => this.renderRoot.querySelector('input')?.focus(), 60);
  }

  close() {
    this.isOpen = false;
    this.query = '';
  }

  render() {
    const q = this.query.trim().toLowerCase();
    const found = content.search(q);
    const mods = modules.filter((m) => m.nav !== 'hidden' && (!q || `${m.name.en} ${m.name.st ?? ''} ${m.tagline.en}`.toLowerCase().includes(q)));
    return html`
      <motsamai-bottom-sheet .isOpen=${this.isOpen} .sheetTitle=${this.t('Search', 'Batla')} @close=${this.close}>
        ${this.isOpen ? html`<div class="in">
          <input type="search" .value=${this.query} placeholder=${this.t('Stories, shows, stations, recipes', 'Litaba, mananeo, liteishene')} aria-label=${this.t('Search Motsamai', 'Batla Motsamai')}
            @input=${(e: Event) => (this.query = (e.target as HTMLInputElement).value)} />
          ${mods.length ? html`<div class="mods">${mods.map((m) => html`<a class="chip" href=${m.path}>${this.t(m.name)}</a>`)}</div>` : nothing}
          ${q ? html`<p class="muted small" role="status">${this.t(`${found.length} results`, `Liphetho: ${found.length}`)}</p>` : nothing}
          <ul>${found.map((i) => html`<li><ms-card look="row" .item=${i}></ms-card></li>`)}</ul>
          ${q && !found.length ? html`<p>${this.t('Nothing matches that yet. Try a shorter word or a Sesotho spelling.', 'Ha ho letho. Leka lentsoe le lekhuts’oane.')}</p>` : nothing}
        </div>` : nothing}
      </motsamai-bottom-sheet>`;
  }
}
