import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { incrementPodcastViews, subscribeToPodcastViews } from '../services/api';
import { playbackService, PlaybackState } from '../services/playback.service';
import { localizationService, TranslationDictionary } from '../services/localization.service';
import { RadioShow } from '../types';

import audio1 from '../assets/media/audio/molaetsa oa beke e halalelang.ogg';
import audio2 from '../assets/media/audio/molaetsa oa qalong ea Paseka.ogg';
import audio3 from '../assets/media/audio/tloho hae - khutlela ho Molimo.mp3';
import audio4 from '../assets/media/audio/Why Every Antiderivative Needs Plus C.mp3';
import academicCover from '../assets/media/academic_math_thumbnail.png';

import './motsamai-bottom-sheet';
import './motsamai-media-card';

export interface PodcastItem {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  cover: string;
  duration: string;
  category?: 'Life' | 'Spirituality & Religion' | 'Academic' | string;
}

export const PODCAST_ITEMS: PodcastItem[] = [
  {
    id: 'podcast-1',
    title: 'Molaetsa oa Beke e Halalelang',
    subtitle: 'Podcast Message',
    src: audio1,
    cover: 'https://images.unsplash.com/photo-1544427920-c49ccf08c146?w=400&q=80',
    duration: 'Audio',
    category: 'Spirituality & Religion',
  },
  {
    id: 'podcast-2',
    title: 'Molaetsa oa Qalong ea Paseka',
    subtitle: 'Podcast Message',
    src: audio2,
    cover: 'https://images.unsplash.com/photo-1507676184212-d0330a151f84?w=400&q=80',
    duration: 'Audio',
    category: 'Spirituality & Religion',
  },
  {
    id: 'podcast-3',
    title: 'Tloho Hae - Khutlela ho Molimo',
    subtitle: 'Podcast Message',
    src: audio3,
    cover: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&q=80',
    duration: 'Audio',
    category: 'Spirituality & Religion',
  },
  {
    id: 'podcast-4',
    title: 'Why Every Antiderivative Needs Plus C',
    subtitle: 'Calculus concept',
    src: audio4,
    cover: academicCover,
    duration: 'Audio',
    category: 'Academic',
  }
];

@customElement('podcasts-overlay')
export class PodcastsOverlay extends LitElement {
  @property({ type: Boolean }) isOpen = false;

  @state() private viewCounts: Record<string, number> = {};
  @state() private activeCategory: string = 'All';
  @state() private playback: PlaybackState = playbackService.getState();
  @state() private dict: TranslationDictionary = localizationService.getDictionary();

  private _unsubs: Array<() => void> = [];

  connectedCallback() {
    super.connectedCallback();
    
    // Subscribe to Firestore view counts for all podcast items
    PODCAST_ITEMS.forEach(item => {
      const unsub = subscribeToPodcastViews(item.id, (views) => {
        this.viewCounts = { 
          ...this.viewCounts, 
          [item.id]: views 
        };
        this.requestUpdate();
      });
      this._unsubs.push(unsub);
    });

    // Subscribe to play state
    this._unsubs.push(
      playbackService.subscribe((state) => {
        this.playback = state;
        this.requestUpdate();
      })
    );

    // Subscribe to localization dict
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
    .tabs-container {
      display: flex;
      gap: 8px;
      padding: var(--spacing-sm) var(--spacing-md);
      overflow-x: auto;
      scrollbar-width: none;
      border-bottom: 1px solid var(--border-light);
      background-color: var(--surface-color);
    }
    .tabs-container::-webkit-scrollbar {
      display: none;
    }

    .tab-btn {
      padding: 6px 14px;
      border-radius: var(--radius-full);
      border: 1px solid var(--border-light);
      background-color: var(--surface-color);
      color: var(--text-gray);
      font-size: 13px;
      font-weight: 700;
      white-space: nowrap;
      cursor: pointer;
      transition: var(--transition-fast);
    }
    .tab-btn:hover {
      background-color: rgba(0,0,0,0.02);
    }
    .tab-btn.active {
      background-color: var(--brand-blue);
      color: #ffffff;
      border-color: var(--brand-blue);
    }

    .scroll-area {
      overflow-y: auto;
      height: 100%;
      padding-bottom: 100px;
    }

    .empty-state {
      padding: 40px var(--spacing-lg);
      text-align: center;
      color: var(--text-gray);
      font-size: 14px;
    }
  `;

  private _close() {
    this.dispatchEvent(new CustomEvent('close-podcasts', { bubbles: true, composed: true }));
  }

  private _playPodcast(item: PodcastItem) {
    incrementPodcastViews(item.id);
    const showPayload: RadioShow = {
      id: item.id,
      title: item.title,
      description: item.subtitle,
      startTime: '00:00',
      endTime: item.duration || 'End',
      imageUrl: item.cover,
      audioUrl: item.src,
      isLive: false
    };
    playbackService.play(showPayload);
  }

  private _sharePodcast(item: PodcastItem) {
    incrementPodcastViews(item.id);
    const url = new URL(window.location.href);
    url.searchParams.set('podcast', item.id);
    const permalink = url.toString();

    const text = `Listen to "${item.title}" on Motsamai App! 🎧\n\n${permalink}`;
    const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(text)}`;
    window.location.href = whatsappUrl;
  }

  private _setCategory(category: string) {
    this.activeCategory = category;
  }

  render() {
    const categories = ['All', 'Life', 'Spirituality & Religion', 'Academic'];
    
    // Map internal categories safely to localized ones
    const getLocalizedCategoryName = (cat: string): string => {
      switch (cat) {
        case 'All': return this.dict.all;
        case 'Life': return this.dict.life;
        case 'Spirituality & Religion': return this.dict.spirituality;
        case 'Academic': return this.dict.academic;
        default: return cat;
      }
    };

    const filteredItems = PODCAST_ITEMS.filter(item => 
      this.activeCategory === 'All' ? true : item.category === this.activeCategory
    );

    return html`
      <motsamai-bottom-sheet
        .isOpen=${this.isOpen}
        .sheetTitle=${this.dict.podcasts}
        @close=${this._close}
      >
        <div class="tabs-container">
          ${categories.map(cat => html`
            <button 
              class="tab-btn ${this.activeCategory === cat ? 'active' : ''}"
              @click=${() => this._setCategory(cat)}
            >
              ${getLocalizedCategoryName(cat)}
            </button>
          `)}
        </div>

        <div class="scroll-area">
          ${filteredItems.length === 0 ? html`
            <div class="empty-state">
              <p>${this.dict.noEpisodes}</p>
            </div>
          ` : ''}

          ${filteredItems.map(item => {
            const isActive = this.playback.show?.id === item.id;
            return html`
              <motsamai-media-card
                .mediaId=${item.id}
                .title=${item.title}
                .subtitle=${item.subtitle}
                .timeLabel="${item.duration} · ${item.category || '-'}"
                .imageUrl=${item.cover}
                .isPlaying=${isActive && this.playback.isPlaying}
                .viewsCount=${this.viewCounts[item.id] || 0}
                @play-media=${() => this._playPodcast(item)}
                @share-media=${() => this._sharePodcast(item)}
              ></motsamai-media-card>
            `;
          })}
        </div>
      </motsamai-bottom-sheet>
    `;
  }
}
