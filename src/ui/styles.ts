import { css } from 'lit';

/** Shared building blocks. Every module view includes this, which keeps them one family. */
export const base = css`
  :host { display: block; }
  :host([hidden]) { display: none; }
  *, *::before, *::after { box-sizing: border-box; }
  h1, h2, h3, h4, p, ul, ol, dl, dd, figure { margin: 0; padding: 0; }
  ul, ol { list-style: none; }
  a { color: inherit; text-decoration: none; }
  button, input, select, textarea { font: inherit; color: inherit; }
  button { cursor: pointer; }
  button:disabled { cursor: not-allowed; opacity: .5; }
  h1, h2, h3, h4 { font-family: var(--font-display); line-height: 1.18; letter-spacing: -.01em; text-wrap: balance; }
  :focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; border-radius: 4px; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  .page { max-width: 1320px; margin: 0 auto; padding: var(--spacing-lg) var(--page-x) 56px; display: grid; gap: 44px; }
  .page > * { min-width: 0; }
  .muted { color: var(--on-surface-variant); }
  .small { font-size: 14px; }
  .lead { font-size: 18px; line-height: 1.55; color: var(--on-surface-variant); max-width: 62ch; }
  .num { font-variant-numeric: tabular-nums; }

  .grid { display: grid; gap: 28px 20px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); }
  .split { display: grid; gap: 32px; }
  .split > *, .mosaic > *, .grid > *, aside > * { min-width: 0; }
  .split { grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 1000px) { .split { grid-template-columns: minmax(0, 1fr) 320px; align-items: start; } }
  .mosaic { display: grid; gap: 28px 24px; }
  @media (min-width: 760px) {
    .mosaic { grid-template-columns: 2fr 1fr; }
    .mosaic > :first-child { grid-row: span 2; }
  }

  .head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
  .head h2, h2.title { font-size: 24px; font-weight: 800; }
  .head a { font-weight: 600; color: var(--primary-color); white-space: nowrap; }
  .head a:hover { text-decoration: underline; text-underline-offset: 4px; }

  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 20px;
    border-radius: var(--radius-full); border: 1px solid var(--outline-variant); background: transparent;
    font-family: var(--font-display); font-weight: 700; font-size: 15px; transition: background-color .15s, border-color .15s;
  }
  .btn:hover { background: var(--surface-container-highest); border-color: var(--outline); }
  .btn.solid { background: var(--primary-container); border-color: transparent; color: var(--ink); }
  .btn.solid:hover { background: var(--primary-color); }
  .btn.on { border-color: var(--primary-container); color: var(--primary-color); }
  .btn.icon { width: 44px; padding: 0; }
  .btn.sm { min-height: 36px; padding: 0 14px; font-size: 14px; }
  .btn.danger { color: var(--error-color); }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }

  .chips { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 3px; margin: -3px; }
  .chip {
    flex: none; min-height: 40px; padding: 0 16px; border-radius: var(--radius-full); border: 1px solid var(--outline-variant);
    background: transparent; font-weight: 600; font-size: 15px; display: inline-flex; align-items: center;
  }
  .chip:hover { border-color: var(--outline); background: var(--surface-container-high); }
  .chip[aria-pressed='true'], .chip[aria-current='page'] { background: var(--on-surface); color: var(--surface-color); border-color: transparent; }

  .panel { background: var(--surface-container-low); border-radius: var(--radius-xl); padding: 20px; }
  .tag { font-size: 13px; font-weight: 700; padding: 2px 8px; border-radius: 4px; background: var(--surface-container-highest); display: inline-flex; gap: 5px; align-items: center; }
  .live { color: var(--live); font-weight: 700; display: inline-flex; align-items: center; gap: 6px; }
  .live::before { content: ''; width: 9px; height: 9px; border-radius: 50%; background: currentColor; }

  label.field, .field { display: grid; gap: 6px; font-weight: 600; font-size: 15px; }
  input[type='text'], input[type='search'], input[type='number'], input[type='datetime-local'], select, textarea {
    width: 100%; min-height: 44px; padding: 10px 12px; border-radius: var(--radius-md);
    border: 1px solid var(--outline); background: var(--surface-container-lowest); color: var(--on-surface); font-weight: 400;
  }
  select option { background: var(--surface-container); color: var(--on-surface); }
  input[type='checkbox'], input[type='radio'] { accent-color: var(--primary-container); width: 20px; height: 20px; flex: none; }
  .check { display: flex; gap: 10px; align-items: center; min-height: 40px; cursor: pointer; }
`;
