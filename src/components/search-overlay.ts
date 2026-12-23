import { LitElement, html, css } from 'lit';
import { customElement, state, property } from 'lit/decorators.js';
import { Search, History, Radio, MapPin, Type } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';
import { localizationService, TranslationDictionary } from '../services/localization.service';

import './motsamai-bottom-sheet';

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
    @state() private dict: TranslationDictionary = localizationService.getDictionary();

    private _unsubs: Array<() => void> = [];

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

    connectedCallback() {
        super.connectedCallback();
        this._unsubs.push(
            localizationService.subscribe((_, dict) => {
                this.dict = dict;
                this.requestUpdate();
            })
        );
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._unsubs.forEach(unsub => unsub());
    }

    static styles = css`
        .search-wrapper {
            padding: var(--spacing-md);
            display: flex;
            flex-direction: column;
            gap: var(--spacing-md);
            height: 100%;
            box-sizing: border-box;
        }

        .input-bar {
            display: flex;
            align-items: center;
            padding: var(--spacing-sm) var(--spacing-md);
            background-color: var(--background-color, #f9fafb);
            border: 1px solid var(--border-light, #e5e5e5);
            border-radius: var(--radius-full);
            gap: var(--spacing-sm);
        }

        .search-icon-wrapper {
            color: var(--text-gray);
            display: flex;
            align-items: center;
        }

        input {
            flex: 1;
            border: none;
            font-size: var(--font-size-base, 16px);
            padding: var(--spacing-xs) 0;
            outline: none;
            background: transparent;
            color: var(--text-dark, #111111);
        }

        .results-scroll {
            flex: 1;
            overflow-y: auto;
            scrollbar-width: none;
            padding-bottom: 80px;
        }
        .results-scroll::-webkit-scrollbar {
            display: none;
        }

        .result-group {
            margin-bottom: var(--spacing-lg);
        }

        .group-title {
            font-size: 12px;
            font-weight: bold;
            color: var(--text-gray);
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: var(--spacing-sm);
        }

        .result-item {
            display: flex;
            align-items: center;
            padding: var(--spacing-md);
            background-color: var(--surface-color);
            border: 1px solid var(--border-light);
            border-radius: var(--radius-md);
            margin-bottom: var(--spacing-sm);
            cursor: pointer;
            transition: var(--transition-fast);
        }

        .result-item:hover {
            background-color: var(--background-color);
            border-color: var(--brand-orange);
        }

        .result-icon {
            color: var(--brand-orange);
            margin-right: var(--spacing-md);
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
            color: var(--text-dark);
            font-weight: 700;
            font-size: 15px;
        }

        .result-subtitle {
            color: var(--text-gray);
            font-size: 13px;
            margin-top: 2px;
        }

        .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 40px 0;
            color: var(--text-gray);
            text-align: center;
            gap: var(--spacing-md);
        }
    `;

    open() {
        this.isOpen = true;
        this.query = '';
        this.results = [];
        setTimeout(() => {
            const input = this.shadowRoot?.querySelector('input');
            if (input) input.focus();
        }, 300);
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

        // 3. Local History Search
        try {
            const lastPlayedRaw = localStorage.getItem('sounds-radio-last-played');
            if (lastPlayedRaw) {
                const lp = JSON.parse(lastPlayedRaw);
                if (lp.show && lp.show.title && lp.show.title.toLowerCase().includes(q)) {
                    found.push({
                        id: 'hist1',
                        type: 'history',
                        title: lp.show.title,
                        subtitle: this.dict.recentHistory,
                        actionType: 'play-history'
                    });
                }
            }
        } catch (e) {
            console.warn('Search: failed to parse local history', e);
        }

        // 4. DOM Context Search
        const domMatches = this._crawlDocumentForText(q);
        if (domMatches.length > 0) {
            found.push(...domMatches);
        }

        this.results = found;
    }

    private _crawlDocumentForText(query: string): SearchResult[] {
        const finds: SearchResult[] = [];
        const genericTerms = ['live', 'radio', 'schedule', 'player', 'play', 'phelang', 'lenaneo'];
        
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
            <motsamai-bottom-sheet
                .isOpen=${this.isOpen}
                .sheetTitle=${this.dict.searchPlaceholder.split(',')[0]}
                @close=${this.close}
            >
                <div class="search-wrapper">
                    <!-- Search Input Bar -->
                    <div class="input-bar">
                        <div class="search-icon-wrapper" aria-hidden="true">
                            ${renderIcon(Search, 'w-5 h-5')}
                        </div>
                        <input 
                            type="text" 
                            .placeholder=${this.dict.searchPlaceholder}
                            .value=${this.query}
                            @input=${this._handleInput}
                            aria-label="Search field"
                        />
                    </div>

                    <!-- Search Results -->
                    <div class="results-scroll">
                        ${this.query && this.results.length === 0 ? html`
                            <div class="empty-state">
                                ${renderIcon(Search, 'w-10 h-10')}
                                <p>${this.dict.searchNoResults} "${this.query}"</p>
                            </div>
                        ` : ''}

                        ${!this.query ? html`
                            <div class="empty-state">
                                ${renderIcon(Search, 'w-10 h-10')}
                                <p>${this.dict.searchStart}</p>
                            </div>
                        ` : ''}

                        ${this.results.length > 0 ? html`
                            <div class="result-group">
                                ${this.results.map(result => html`
                                    <div class="result-item" @click=${() => this._handleResultClick(result)}>
                                        <div class="result-icon" aria-hidden="true">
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
            </motsamai-bottom-sheet>
        `;
    }
}
