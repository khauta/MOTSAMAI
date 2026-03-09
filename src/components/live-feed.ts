import { LitElement, html, css, PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { io, Socket } from 'socket.io-client';
import DOMPurify from 'dompurify';

interface FeedItem {
    id: string;
    type: 'text' | 'image' | 'html' | 'svg';
    content: string;
    timestamp: string;
}

@customElement('live-feed')
export class LiveFeed extends LitElement {
    @property({ type: String }) url = 'http://localhost:3000'; // Default mock URL
    @state() items: FeedItem[] = [];
    @state() isConnected = false;

    private socket: Socket | undefined;

    static styles = css`
    :host {
      display: block;
      height: 300px;
      overflow-y: auto;
      border: 1px solid #ccc;
      padding: 10px;
      border-radius: 8px;
      background-color: #f9f9f9;
    }
    .feed-item {
      margin-bottom: 10px;
      padding: 10px;
      background: white;
      border-radius: 4px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      animation: fadeIn 0.5s ease-in-out;
    }
    .feed-timestamp {
      font-size: 0.8em;
      color: #888;
      display: block;
      margin-bottom: 5px;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    img {
      max-width: 100%;
      height: auto;
    }
  `;

    connectedCallback() {
        super.connectedCallback();
        this.connect();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this.disconnect();
    }

    /* 
     * Connect to the WebSocket server
     * For demonstration, we will simulate receiving messages if the connection fails or as a fallback
     */
    private connect() {
        this.socket = io(this.url, {
            transports: ['websocket', 'polling'],
            reconnectionAttempts: 3
        });

        this.socket.on('connect', () => {
            this.isConnected = true;
            console.log('Connected to live feed');
        });

        this.socket.on('feed-update', (data: FeedItem) => {
            this.addItem(data);
        });

        this.socket.on('disconnect', () => {
            this.isConnected = false;
            console.log('Disconnected from live feed');
        });

        // Simulate data for demonstration purposes since we don't have a real backend
        this.simulateFeed();
    }

    private disconnect() {
        if (this.socket) {
            this.socket.disconnect();
        }
        if (this._intervalId) {
            clearInterval(this._intervalId);
            this._intervalId = undefined;
        }
    }

    private addItem(item: FeedItem) {
        // Sanitize content before adding
        const sanitizedContent = DOMPurify.sanitize(item.content, {
            USE_PROFILES: { svg: true, html: true }
        });

        this.items = [{ ...item, content: sanitizedContent }, ...this.items];
        // Keep only last 50 items
        if (this.items.length > 50) {
            this.items = this.items.slice(0, 50);
        }
    }

    private _intervalId: number | undefined;

    private simulateFeed() {
        this._intervalId = window.setInterval(() => {
            const types: Array<'text' | 'image' | 'html' | 'svg'> = ['text', 'image', 'html', 'svg'];
            const randomType = types[Math.floor(Math.random() * types.length)];
            let content = '';

            switch (randomType) {
                case 'text':
                    content = `New update at ${new Date().toLocaleTimeString()}`;
                    break;
                case 'image':
                    // Placeholder image
                    content = `<img src="https://picsum.photos/150" alt="Placeholder" />`;
                    break;
                case 'html':
                    content = `<b>Rich Text Update</b> calling attention to <i>something important</i>.`;
                    break;
                case 'svg':
                    content = `<svg width="50" height="50"><circle cx="25" cy="25" r="20" stroke="green" stroke-width="4" fill="yellow" /></svg>`;
                    break;
            }

            this.addItem({
                id: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
                type: randomType,
                content: content,
                timestamp: new Date().toISOString()
            });
        }, 5000); // Add item every 5 seconds
    }

    render() {
        return html`
      ${this.items.map(item => html`
        <div class="feed-item">
          <span class="feed-timestamp">${new Date(item.timestamp).toLocaleTimeString()}</span>
          <div .innerHTML=${item.content}></div>
        </div>
      `)}
    `;
    }
}
