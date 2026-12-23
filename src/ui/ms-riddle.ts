import { html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { LILOTHO } from '../platform/heritage';
import { walk } from '../platform/journey';

/** One selotho. A wrong guess costs nothing; the riddle simply waits. */
@customElement('ms-riddle')
export class MsRiddle extends MsElement {
  @property({ type: Number }) n = 0;
  /** Module credited when it is solved. */
  @property() from = 'setso';
  @state() private tried: number[] = [];

  static styles = [base, css`
    p.ask { font: 700 21px/1.35 var(--font-display); text-wrap: balance; }
    .opts { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0 0; }
    .no { opacity: .55; text-decoration: line-through; }
    .yes { background: #1f5a37; border-color: #5fc27e; color: #fff; opacity: 1; }
    .say { min-height: 24px; margin-top: 12px; font-weight: 600; }
  `];

  protected willUpdate(c: Map<string, unknown>) {
    if (c.has('n')) this.tried = [];
  }

  private guess(k: number, right: boolean) {
    this.tried = [...this.tried, k];
    if (right) walk({ id: `selotho-${this.n}`, module: this.from, kind: 'riddle' });
  }

  render() {
    const r = LILOTHO[this.n % LILOTHO.length];
    const done = this.tried.includes(r.answer);
    return html`<p class="ask">${this.t(r.ask)}</p>
      <div class="opts">${r.options.map((o, k) => html`<button class="chip ${this.tried.includes(k) ? (k === r.answer ? 'yes' : 'no') : ''}" ?disabled=${done || this.tried.includes(k)} @click=${() => this.guess(k, k === r.answer)}>${this.t(o)}</button>`)}</div>
      <p class="say" role="status">${done ? this.t('Yes! You have it.', 'E! U e tsebile.') : this.tried.length ? this.t('Not that one. Look again.', 'Che, ha se eona. Sheba hape.') : nothing}</p>`;
  }
}
