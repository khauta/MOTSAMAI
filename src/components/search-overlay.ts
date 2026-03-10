import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { Search, X, History, Radio, MapPin, Type } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

interface SearchResult {
    id: string;
    type: 'route' | 'history' | 'mock-live' | 'dom';
    title: string;
    subtitle?: string;
    actionType: 'navigate' | 'play-history' | 'play-live' | 'scroll';
    actionPayload?: any;
}

@customElement('search-overlay')
export class SearchOverlay extends LitElement {
    @state() private isOpen = false;
    @state() private query = '';
    @state() private results: SearchResult[] = [];

    // Mock live feed data
    private readonly mockLiveFeed = [
        { id: 'lf1', title: 'Top Hits Radio Stream', type: 'mock-live', actionType: 'play-live' },
        { id: 'lf2', title: 'Deep Dish House Local', type: 'mock-live', actionType: 'play-live' },
        { id: 'lf3', title: 'Amapiano Sessions', type: 'mock-live', actionType: 'play-live' }
    ];

    // App routes and utility components
    private readonly appRoutes = [
        { id: 'route1', title: 'Live Radio', subtitle: 'Main Dashboard', type: 'route', actionType: 'navigate', actionPayload: 'radio' },
        { id: 'route2', title: 'Schedule', subtitle: 'View Upcoming Shows', type: 'route', actionType: 'navigate', actionPayload: 'schedule' },
        { id: 'route3', title: 'Local Playback', subtitle: 'Play Files from Device', type: 'route', actionType: 'navigate', actionPayload: 'local' }
    ];

    static styles = css`
        :host {
            display: block;
        }

        .overlay {
            position: fixed;
            inset: 0;
            z-index: 2000;
            background-color: var(--surface-color, #ffffff);
            display: flex;
            flex-direction: column;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.2s ease-in-out;
        }

        .overlay.open {
            opacity: 1;
            pointer-events: auto;
        }

        .header {
            display: flex;
            align-items: center;
            padding: var(--spacing-md, 16px);
            border-bottom: 1px solid var(--border-light, #e5e5e5);
            gap: var(--spacing-sm, 8px);
            background-color: var(--surface-color, #ffffff);
        }

        .search-icon-wrapper {
            color: var(--text-gray, #555555);
            display: flex;
            align-items: center;
        }

        input {
            flex: 1;
            border: none;
            font-size: var(--font-size-base, 16px);
            padding: var(--spacing-sm, 8px) 0;
            outline: none;
            background: transparent;
            color: var(--text-dark, #111111);
        }

        input::placeholder {
            color: var(--text-gray, #9ca3af);
        }

        .close-btn {
            background: transparent;
            border: none;
            color: var(--text-gray, #555555);
            padding: 8px;
            cursor: pointer;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .close-btn:hover {
            background-color: rgba(0, 0, 0, 0.05);
        }

        .results {
            flex: 1;
            overflow-y: auto;
            padding: var(--spacing-md, 16px);
        }

        .result-group {
            margin-bottom: var(--spacing-lg, 24px);
        }

        .group-title {
            font-size: var(--font-size-sm, 12px);
            font-weight: bold;
            color: var(--text-gray, #555555);
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: var(--spacing-sm, 8px);
            padding-left: var(--spacing-xs, 4px);
        }

        .result-item {
            display: flex;
            align-items: center;
            padding: var(--spacing-md, 16px);
            background-color: #f9fafb;
            border-radius: var(--radius-md, 8px);
            margin-bottom: var(--spacing-sm, 8px);
            cursor: pointer;
            transition: background-color 0.2s;
            border: 1px solid transparent;
        }

        .result-item:hover {
            background-color: #f3f4f6;
            border-color: var(--border-light, #e5e7eb);
        }

        .result-icon {
            color: var(--brand-orange, #FF5500);
            margin-right: var(--spacing-md, 16px);
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 85, 0, 0.1);
            padding: 8px;
            border-radius: 50%;
        }

        .result-content {
            display: flex;
            flex-direction: column;
        }

        .result-title {
            color: var(--text-dark, #111111);
            font-weight: 500;
            font-size: var(--font-size-base, 16px);
        }

        .result-subtitle {
            color: var(--text-gray, #6b7280);
            font-size: var(--font-size-sm, 14px);
            margin-top: 2px;
        }

        .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            color: var(--text-gray, #9ca3af);
            text-align: center;
            gap: var(--spacing-md, 16px);
        }
    `;

    open() {
        this.isOpen = true;
        this.query = '';
        this.results = [];
        // Focus the input slightly after open
        setTimeout(() => {
            const input = this.shadowRoot?.querySelector('input');
            if (input) input.focus();
        }, 100);
    }

    close() {
        this.isOpen = false;
        this.dispatchEvent(new CustomEvent('close-search'));
    }

    private _handleInput(e: Event) {
        const input = e.target as HTMLInputElement;
        this.query = input.value;
        this._executeSearch();
    }

    private _executeSearch() {
        if (!this.query || this.query.trim().length === 0) {
            this.results = [];
            return;
        }

        const q = this.query.toLowerCase().trim();
        const found: SearchResult[] = [];

        // 1. App Routes Search
        this.appRoutes.forEach(route => {
            if (route.title.toLowerCase().includes(q) || route.subtitle.toLowerCase().includes(q)) {
                found.push(route as SearchResult);
            }
        });

        // 2. Mock Live Feed Search
        this.mockLiveFeed.forEach(feed => {
            if (feed.title.toLowerCase().includes(q)) {
                found.push({ ...feed, subtitle: 'Live Feed / Stream' } as SearchResult);
            }
        });

        // 3. Local History Search (from localStorage syncing)
        try {
            const lastPlayedRaw = localStorage.getItem('sounds-radio-last-played');
            if (lastPlayedRaw) {
                const lp = JSON.parse(lastPlayedRaw);
                if (lp.show && lp.show.title && lp.show.title.toLowerCase().includes(q)) {
                    found.push({
                        id: 'hist1',
                        type: 'history',
                        title: lp.show.title,
                        subtitle: 'Recently Played Local File',
                        actionType: 'play-history'
                    });
                }
            }
        } catch (e) {
            console.warn('Search: failed to parse local history', e);
        }

        // 4. DOM Context Search (Visible Content string crawling proxy)
        // Note: Real DOM crawling inside Shadow trees is complex; this simulates highlighting visible text nodes.
        const domMatches = this._crawlDocumentForText(q);
        if (domMatches.length > 0) {
            found.push(...domMatches);
        }

        this.results = found;
    }

    private _crawlDocumentForText(query: string): SearchResult[] {
        // We will just do a rudimentary check for specific keywords indicating DOM zones
        // A true DOM crawler would walk TreeWalker globally and Pierce shadow DOMs.
        const finds: SearchResult[] = [];
        const genericTerms = ['live', 'radio', 'schedule', 'player', 'play'];
        
        // Let's pretend we hit a DOM node if it matches a generic UI label. 
        if (genericTerms.some(term => term.includes(query) || query.includes(term))) {
            finds.push({
                id: `dom-${Date.now()}`,
                type: 'dom',
                title: `"${query}" in Page Content`,
                subtitle: 'Visible UI Element',
                actionType: 'scroll'
            });
        }
        return finds;
    }

    private _handleResultClick(result: SearchResult) {
        // Dispatch the appropriate action based on result type
        if (result.actionType === 'navigate') {
            this.dispatchEvent(new CustomEvent('route-selected', { detail: { action: result.actionPayload } }));
        } else if (result.actionType === 'play-history') {
             this.dispatchEvent(new CustomEvent('play-history'));
        } else if (result.actionType === 'play-live') {
            alert(`Mock: Injecting live feed payload ${result.title} into player...`);
        } else if (result.actionType === 'scroll') {
            alert(`Mock: Scrolling to DOM Node containing "${this.query}"`);
        }
        this.close();
    }

    private _getIconForResultType(type: string) {
        switch (type) {
            case 'route': return MapPin;
            case 'history': return History;
            case 'mock-live': return Radio;
            case 'dom': return Type;
            default: return Search;
        }
    }

    render() {
        return html`
            <div class="overlay ${this.isOpen ? 'open' : ''}">
                <div class="header">
                    <div class="search-icon-wrapper">
                        ${renderIcon(Search, 'w-5 h-5')}
                    </div>
                    <input 
                        type="text" 
                        placeholder="Search stations, shows, history..." 
                        .value=${this.query}
                        @input=${this._handleInput}
                    />
                    <button class="close-btn" @click=${this.close} aria-label="Close Search">
                        ${renderIcon(X, 'w-6 h-6')}
                    </button>
                </div>

                <div class="results">
                    ${this.query && this.results.length === 0 ? html`
                        <div class="empty-state">
                            ${renderIcon(Search, 'w-12 h-12')}
                            <p>No results found for "${this.query}"</p>
                        </div>
                    ` : ''}

                    ${!this.query ? html`
                         <div class="empty-state">
                            ${renderIcon(Search, 'w-12 h-12')}
                            <p>Start typing to explore content, history, and live feeds.</p>
                        </div>
                    ` : ''}

                    ${this.results.length > 0 ? html`
                        <div class="result-group">
                            <div class="group-title">Search Results</div>
                            ${this.results.map(result => html`
                                <div class="result-item" @click=${() => this._handleResultClick(result)}>
                                    <div class="result-icon">
                                        ${renderIcon(this._getIconForResultType(result.type), 'w-5 h-5')}
                                    </div>
                                    <div class="result-content">
                                        <div class="result-title">${result.title}</div>
                                        ${result.subtitle ? html`<div class="result-subtitle">${result.subtitle}</div>` : ''}
                                    </div>
                                </div>
                            `)}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }
}
