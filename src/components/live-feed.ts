import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import DOMPurify from 'dompurify';

interface FeedItem {
    id: string;
    type: 'text' | 'share' | 'event';
    content: string;
    timestamp: string;
    user: string;
}

@customElement('live-feed')
export class LiveFeed extends LitElement {
    @state() items: FeedItem[] = [];

    static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 280px;
      overflow-y: auto;
      border: 1px solid rgba(255, 255, 255, 0.06);
      padding: var(--spacing-sm);
      border-radius: var(--radius-lg);
      background-color: rgba(37, 25, 18, 0.35);
      backdrop-filter: var(--blur-md);
      -webkit-backdrop-filter: var(--blur-md);
      box-sizing: border-box;
    }

    /* Custom Scrollbar for inner feed */
    :host::-webkit-scrollbar {
      width: 3px;
    }
    :host::-webkit-scrollbar-track {
      background: transparent;
    }
    :host::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.1);
      border-radius: var(--radius-full);
    }
    :host::-webkit-scrollbar-thumb:hover {
      background: var(--primary-container);
    }

    .feed-container {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .feed-item {
      padding: 10px 12px;
      background: rgba(41, 29, 22, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.04);
      border-radius: var(--radius-md);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .feed-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .feed-user {
      font-family: var(--font-display);
      font-size: 11px;
      font-weight: 700;
      color: var(--primary-color);
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .feed-timestamp {
      font-family: var(--font-technical);
      font-size: 9px;
      color: var(--outline);
    }

    .feed-body {
      font-family: var(--font-body);
      font-size: 11px;
      color: var(--on-surface-variant);
      line-height: 1.35;
      margin: 0;
    }

    .feed-badge {
      display: inline-block;
      font-size: 8px;
      font-weight: 800;
      text-transform: uppercase;
      padding: 1px 4px;
      border-radius: 3px;
      background-color: rgba(255, 122, 0, 0.15);
      color: var(--primary-container);
      letter-spacing: 0.05em;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(12px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  `;

    private _intervalId: number | undefined;

    connectedCallback() {
      super.connectedCallback();
      // Load initial mock feed drops
      this.items = [
        {
          id: 'init1',
          type: 'share',
          user: 'Relebohile M.',
          content: 'just uploaded a 1-hour media drop: <span style="color:#ffffff; font-weight:700;">"Maseru Sunset Mix"</span> 🎵',
          timestamp: new Date(Date.now() - 3 * 60000).toISOString()
        },
        {
          id: 'init2',
          type: 'event',
          user: 'Litseho S.',
          content: 'shared a video broadcast: <span style="color:#ffffff; font-weight:700;">"Traditional Dance Roma"</span> 🎥',
          timestamp: new Date(Date.now() - 8 * 60000).toISOString()
        }
      ];

      this.simulateFeed();
    }

    disconnectedCallback() {
      if (this._intervalId) {
        clearInterval(this._intervalId);
        this._intervalId = undefined;
      }
      super.disconnectedCallback();
    }

    private simulateFeed() {
      const users = ['Teboho K.', 'Mpho N.', 'Lineo M.', 'Keketso S.', 'Sello L.', 'Nthabiseng T.', 'Lisebo M.'];
      const actions = [
        'dropped a new 1-hour temp file: <span style="color:#ffffff; font-weight:700;">"Sunday Devotion Pt 3"</span> 📻',
        'shared a short audio drop: <span style="color:#ffffff; font-weight:700;">"Mokhibo Traditional Vocal"</span> 🎙️',
        'uploaded temporary video: <span style="color:#ffffff; font-weight:700;">"Quthing Travel Vlog"</span> ✈️',
        'is listening to <span style="color:#ffffff; font-weight:700;">"The Path to Enlightenment"</span> 🎧',
        'dropped active cloud file: <span style="color:#ffffff; font-weight:700;">"Techno Beat Session"</span> 🎹',
        'shared temporary voice drop: <span style="color:#ffffff; font-weight:700;">"Weekly Prayer Reflection"</span> 🙏'
      ];

      this._intervalId = window.setInterval(() => {
        const randomUser = users[Math.floor(Math.random() * users.length)];
        const randomAction = actions[Math.floor(Math.random() * actions.length)];
        const type: 'share' | 'event' | 'text' = Math.random() > 0.4 ? 'share' : 'event';

        const newItem: FeedItem = {
          id: Math.random().toString(36).substring(2, 11),
          type,
          user: randomUser,
          content: randomAction,
          timestamp: new Date().toISOString()
        };

        // Prepend and limit to 15 items to conserve memory
        this.items = [newItem, ...this.items.slice(0, 14)];
      }, 9500); // Add a platform item drop updates every 9.5 seconds
    }

    render() {
      return html`
        <div class="feed-container">
          ${this.items.map(item => {
            const sanitizedContent = DOMPurify.sanitize(item.content);
            return html`
              <div class="feed-item">
                <div class="feed-header">
                  <span class="feed-user">
                    <span class="material-symbols-outlined" style="font-size: 13px; color: var(--primary-container);">
                      ${item.type === 'share' ? 'cloud_done' : 'sensors'}
                    </span>
                    ${item.user}
                  </span>
                  <span class="feed-timestamp">${new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div class="feed-body">
                  <span class="feed-badge" style="background-color: ${item.type === 'share' ? 'rgba(255, 122, 0, 0.15)' : 'rgba(0, 206, 209, 0.15)'}; color: ${item.type === 'share' ? 'var(--primary-container)' : 'var(--brand-turquoise)'};">
                    ${item.type === 'share' ? 'Drop' : 'Activity'}
                  </span>
                  <span .innerHTML=${sanitizedContent}></span>
                </div>
              </div>
            `;
          })}
        </div>
      `;
    }
}
