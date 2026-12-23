import { html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { MsElement, base } from '../../ui';

const PATTERNS = ['sun-field', 'river-bend', 'four-petals', 'night-star', 'maize-row', 'wool-knot'];

/** Find the matching wall patterns. Original Motsamai game. */
@customElement('litema-pairs')
export class LitemaPairs extends MsElement {
  @state() private cards: string[] = [];
  @state() private open: number[] = [];
  @state() private found: string[] = [];
  @state() private turns = 0;
  private timer = 0;

  static styles = [base, css`
    .board { display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 1fr)); gap: 10px; max-width: 640px; }
    @media (min-width: 560px) { .board { grid-template-columns: repeat(4, 1fr); } }
    .board button { aspect-ratio: 1; padding: 0; border: 4px solid transparent; border-radius: var(--radius-xl); overflow: hidden; background: #2f6f46; color: #f5eed4; font-size: 28px; transition: transform .2s; }
    .board button:hover { transform: rotate(-1.5deg) scale(1.03); }
    .board .up { border-color: #f6c56b; }
    .board .done { border-color: var(--live); }
    ms-art { width: 100%; height: 100%; pointer-events: none; }
  `];

  protected onConnect() {
    this.deal();
    return [() => clearTimeout(this.timer)];
  }

  private deal = () => {
    const deck = [...PATTERNS, ...PATTERNS];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    clearTimeout(this.timer);
    this.cards = deck;
    this.open = [];
    this.found = [];
    this.turns = 0;
  };

  private flip(n: number) {
    if (this.open.includes(n) || this.found.includes(this.cards[n])) return;
    if (this.open.length === 2) {
      clearTimeout(this.timer);
      this.open = [];
    }
    this.open = [...this.open, n];
    if (this.open.length < 2) return;
    this.turns++;
    const [a, b] = this.open;
    if (this.cards[a] === this.cards[b]) {
      this.found = [...this.found, this.cards[a]];
      this.open = [];
    } else this.timer = window.setTimeout(() => (this.open = []), 1100);
  }

  render() {
    const won = this.found.length === PATTERNS.length;
    return html`<div class="board">${this.cards.map((c, n) => {
      const done = this.found.includes(c);
      const up = done || this.open.includes(n);
      return html`<button class="${up ? 'up' : ''} ${done ? 'done' : ''}" aria-label=${up ? this.t(`Pattern ${PATTERNS.indexOf(c) + 1}`, `Paterone ${PATTERNS.indexOf(c) + 1}`) : this.t(`Card ${n + 1}, face down`, `Karete ${n + 1}`)} @click=${() => this.flip(n)}>
        ${up ? html`<ms-art seed=${c} variant="litema"></ms-art>` : html`<ms-icon name="shapes"></ms-icon>`}</button>`;
    })}</div>
    <p role="status" style="margin:16px 0 12px;font-size:18px;font-weight:700">${won ? this.t(`You matched them all in ${this.turns} turns!`, `U li fumane kaofela ka makhetlo a ${this.turns}!`) : this.t(`Pairs found: ${this.found.length} of ${PATTERNS.length}`, `Lipara: ${this.found.length} ho tse ${PATTERNS.length}`)}</p>
    <button class="btn solid" @click=${this.deal}>${this.t('New game', 'Papali e ncha')}</button>`;
  }
}
