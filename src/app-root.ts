import { LitElement, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { CURRENT_SHOW, UP_NEXT_SHOW } from './constants';
import { getPlaybackState, clearPlaybackState, PlaybackState } from './utils/db';
import { playbackService, PlaybackState as PlaybackServiceState } from './services/playback.service';
import { localizationService, TranslationDictionary } from './services/localization.service';
import { PODCAST_ITEMS, PodcastItem } from './components/podcasts-overlay';
import { RadioShow } from './types';

import './components/header-component';
import './components/sub-header';
import './components/live-player';
import './components/up-next';
import './components/sticky-player';
import './components/resume-prompt';
import './components/schedule-overlay';
import './components/live-feed';
import './components/local-importer';
import './components/app-shell';
import './components/pwa-install-prompt';
import './components/search-overlay';
import './components/podcasts-overlay';
import './components/motsamai-localization-bar';
import './components/motsamai-featured-slider';
import './components/motsamai-bento-grid';

@customElement('app-root')
export class AppRoot extends LitElement {
  @state() private playback: PlaybackServiceState = playbackService.getState();
  @state() private dict: TranslationDictionary = localizationService.getDictionary();
  @state() private resumeState: PlaybackState | null = null;
  @state() private isScheduleOpen = false;
  @state() private isSearchOpen = false;
  @state() private isPodcastsOpen = false;
  @state() private activeTab = 'home'; // 'home' | 'video' | 'podcasts' | 'profile' | 'settings'
  @state() private toastMessage = '';
  @state() private toastType: 'success' | 'error' | 'info' = 'info';
  @state() private simulatedNotifications = true;
  @state() private audioQuality = 'high';
  @state() private activeTheme = 'midnight';

  private currentFile: File | null = null;
  private currentFileHandle: FileSystemFileHandle | null = null;
  private _pendingResumeTime: number | null = null;
  private _unsubs: Array<() => void> = [];
  private _toastTimeout: any = null;

  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    
    this._unsubs.push(
      playbackService.subscribe((state) => {
        this.playback = state;
        this.requestUpdate();
      })
    );

    this._unsubs.push(
      localizationService.subscribe((_, dict) => {
        this.dict = dict;
        this.requestUpdate();
      })
    );

    // Initial show loaded into service
    playbackService.play(CURRENT_SHOW);
    playbackService.pause();

    // Check for saved IndexedDB progress state
    getPlaybackState().then(savedState => {
      if (savedState && savedState.show && savedState.currentTime > 2) {
        this.resumeState = savedState;
      }
    });

    // Check for shared media deep link parameters
    this._handleDeepLinks();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsubs.forEach(unsub => unsub());
  }

  private _togglePlay() {
    playbackService.togglePlay();
  }

  private _handleSeek(e: CustomEvent) {
    playbackService.seek(e.detail.time);
  }

  private _handleVideoReady(e: CustomEvent) {
    const videoElement = e.detail.element as HTMLVideoElement;
    playbackService.registerExternalMedia(videoElement);

    if (this._pendingResumeTime !== null) {
      videoElement.currentTime = this._pendingResumeTime;
      this._pendingResumeTime = null;
    }

    if (this.playback.isPlaying) {
      videoElement.play().catch(err => console.warn("AppRoot: Video auto-play blocked", err));
    }
  }

  private async _handleResumePlayback() {
    if (!this.resumeState) return;

    try {
      let file: File | null = null;
      let url: string = '';

      if (this.resumeState.fileHandle) {
        const options = { mode: 'read' };
        const handle = this.resumeState.fileHandle as any;
        if ((await handle.queryPermission(options)) === 'granted' ||
          (await handle.requestPermission(options)) === 'granted') {
          file = await this.resumeState.fileHandle.getFile();
          this.currentFileHandle = this.resumeState.fileHandle;
        }
      } else if (this.resumeState.file) {
        file = this.resumeState.file;
        this.currentFile = file;
      }

      if (file) {
        url = URL.createObjectURL(file);
        const resumedShow: RadioShow = { 
          ...this.resumeState.show, 
          audioUrl: url 
        };

        playbackService.play(resumedShow);
        playbackService.seek(this.resumeState.currentTime);
        this.activeTab = 'video';
      } else if (this.resumeState.show && this.resumeState.show.audioUrl) {
        // Resume online show playback
        playbackService.play(this.resumeState.show);
        playbackService.seek(this.resumeState.currentTime);
        if (this.resumeState.show.mediaType === 'video') {
          this.activeTab = 'video';
        }
        this._showToast(`Resumed: "${this.resumeState.show.title}"`, 'success');
      }
    } catch (e) {
      console.error("AppRoot: Failed to resume playback state", e);
      await clearPlaybackState();
    } finally {
      this.resumeState = null;
    }
  }

  private _showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
    this.toastMessage = message;
    this.toastType = type;
    if (this._toastTimeout) clearTimeout(this._toastTimeout);
    this._toastTimeout = setTimeout(() => {
      this.toastMessage = '';
    }, 4500);
  }

  private async _handleDeepLinks() {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const sharedId = urlParams.get('shared');
      
      if (sharedId) {
        console.log("AppRoot: Found shared deep link ID:", sharedId);
        
        // Show immediate info toast
        this._showToast('Fetching shared track...', 'info');
        
        // Dynamic import to keep startup footprint light
        const { fetchSharedTrack } = await import('./services/api');
        const track = await fetchSharedTrack(sharedId);
        
        if (track) {
          console.log("AppRoot: Successfully loaded shared track:", track);
          
          const sharedShow: RadioShow = {
            id: 'shared_' + track.id,
            title: track.title,
            description: `Shared ${track.mediaType === 'video' ? 'Video' : 'Audio'} Playback`,
            isLive: false,
            audioUrl: track.downloadUrl,
            mediaType: track.mediaType,
            imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',
            startTime: '00:00',
            endTime: 'Shared',
            isShared: true,
            expiresAt: track.expiresAt,
            shareId: track.id
          };
          
          // Play shared show in local play module
          playbackService.play(sharedShow);
          this.activeTab = 'video';
          
          this._showToast(`Loaded: "${track.title}"`, 'success');
        } else {
          this._showToast('Shared link has expired or is invalid.', 'error');
          // Purge parameter from URL quietly
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
    } catch (e) {
      console.error("AppRoot: Failed to parse deep links", e);
      this._showToast('Failed to load shared track.', 'error');
    }
  }

  private async _handleDismissResume() {
    this.resumeState = null;
    await clearPlaybackState();
  }

  private _handleFileSelect() {
    const importer = this.querySelector('local-importer') as any;
    if (importer && importer.openFile) {
      importer.openFile();
    }
  }

  private _onFileLoaded(e: CustomEvent) {
    const { url, title, type, handle, file } = e.detail;
    const isVideo = type.startsWith('video');

    if (handle) this.currentFileHandle = handle;
    if (file) this.currentFile = file;

    const localShow: RadioShow = {
      ...CURRENT_SHOW,
      title: title,
      description: isVideo ? 'Local Video Playback' : 'Local Audio Playback',
      isLive: false,
      audioUrl: url,
      mediaType: isVideo ? 'video' : 'audio',
      imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80',
      startTime: '00:00',
      endTime: 'End',
      isLocal: true,
      file: file || undefined
    };

    playbackService.play(localShow);
    this.activeTab = 'video';
  }

  private _openSchedule = () => {
    this.isScheduleOpen = true;
  };

  private _closeSchedule = () => {
    this.isScheduleOpen = false;
  };

  private _openSearch = () => {
    const searchOverlay = this.querySelector('search-overlay') as any;
    if (searchOverlay) {
      searchOverlay.open();
    }
  };

  private _handleTabChanged(e: CustomEvent) {
    this.activeTab = e.detail.tab;
    if (this.activeTab === 'podcasts') {
      this.isPodcastsOpen = true;
      this.activeTab = 'home';
    }
  }

  private _handleFeaturedPlay() {
    const featuredShow: RadioShow = {
      id: 'feat1',
      title: 'Motsamai Originals: The Future of Sound',
      description: 'Dive into the minds of visionaries. Our flagship series explores the intersection of design, technology, and human experience.',
      startTime: '00:00',
      endTime: '58:00',
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
      mediaType: 'audio',
      isLive: false
    };
    playbackService.play(featuredShow);
    this.activeTab = 'video';
  }

  render() {
    return html`
      <app-shell @toggle-drawer=${() => {}} @tab-changed=${this._handleTabChanged} @request-local-file=${this._handleFileSelect} .activeTab=${this.activeTab}>
        
        <!-- Header slot -->
        <div slot="header">
          <header-component @tab-changed=${this._handleTabChanged} .activeTab=${this.activeTab} @open-search=${this._openSearch}></header-component>
          <motsamai-localization-bar></motsamai-localization-bar>
        </div>

        <!-- Content Canvas -->
        <div class="p-4 md:p-6 max-w-[1600px] mx-auto space-y-6">
          
          ${this._renderActiveView()}

          <!-- Hidden offline-first local file importer -->
          <local-importer style="display:none;" @file-loaded=${this._onFileLoaded}></local-importer>
        </div>

        <!-- Sticky player synchronizes with global service state -->
        <sticky-player 
          .show=${this.playback.show || CURRENT_SHOW} 
          .isPlaying=${this.playback.isPlaying} 
          .currentTime=${this.playback.currentTime}
          .duration=${this.playback.duration}
          @toggle-play=${this._togglePlay}
          @seek=${this._handleSeek}
          @open-schedule=${this._openSchedule}
        ></sticky-player>

        <!-- Dynamic overlays using full composable bottom sheets -->
        <schedule-overlay
          .isOpen=${this.isScheduleOpen}
          @close-schedule=${this._closeSchedule}
        ></schedule-overlay>

        ${this.resumeState
          ? html`<resume-prompt 
                  .showTitle=${this.resumeState.show.title} 
                  .timestamp=${this.resumeState.currentTime}
                  @resume=${this._handleResumePlayback}
                  @dismiss=${this._handleDismissResume}
                 ></resume-prompt>`
          : null
        }

        <pwa-install-prompt></pwa-install-prompt>

        <search-overlay 
          @route-selected=${(e: CustomEvent) => {
            if (e.detail.action === 'schedule') this._openSchedule();
            else if (e.detail.action === 'local') this._handleFileSelect();
          }}
          @play-history=${this._handleResumePlayback}
        ></search-overlay>

        <podcasts-overlay
          .isOpen=${this.isPodcastsOpen}
          @close-podcasts=${() => this.isPodcastsOpen = false}
          @play-podcast=${(e: CustomEvent) => {
            const item = e.detail.item;
            const podcastShow: RadioShow = {
              id: item.id,
              title: item.title,
              description: item.subtitle,
              isLive: false,
              audioUrl: item.src,
              mediaType: 'audio',
              imageUrl: item.cover,
              startTime: '00:00',
              endTime: item.duration || 'End'
            };
            playbackService.play(podcastShow);
            this.isPodcastsOpen = false;
            this.activeTab = 'video';
          }}
        ></podcasts-overlay>

      </app-shell>

      <!-- Glassmorphic floating toast notification with premium animations -->
      ${this.toastMessage ? html`
        <style>
          @keyframes slideUpFade {
            0% { opacity: 0; transform: translate(-50%, 16px); }
            100% { opacity: 1; transform: translate(-50%, 0); }
          }
          .floating-toast {
            animation: slideUpFade 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        </style>
        <div class="floating-toast fixed bottom-24 left-1/2 z-[999] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border"
             style="background: rgba(37, 25, 18, 0.95); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); min-width: 320px; max-width: 90vw;
                    border-color: ${this.toastType === 'success' ? 'rgba(56, 142, 60, 0.3)' : this.toastType === 'error' ? 'rgba(211, 47, 47, 0.3)' : 'rgba(255, 122, 0, 0.3)'};"
        >
          <div class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
               style="background: ${this.toastType === 'success' ? 'rgba(56, 142, 60, 0.15)' : this.toastType === 'error' ? 'rgba(211, 47, 47, 0.15)' : 'rgba(255, 122, 0, 0.15)'};
                      color: ${this.toastType === 'success' ? '#4caf50' : this.toastType === 'error' ? '#f44336' : 'var(--primary-container)'};"
          >
            <span class="material-symbols-outlined" style="font-size: 20px;">
              ${this.toastType === 'success' ? 'check_circle' : this.toastType === 'error' ? 'error' : 'info'}
            </span>
          </div>
          <div class="flex-grow min-width-0">
            <p class="text-xs font-bold text-on-surface" style="margin: 0;">
              ${this.toastType === 'success' ? 'Success' : this.toastType === 'error' ? 'Error' : 'Info'}
            </p>
            <p class="text-[11px] text-on-surface-variant truncate" style="margin: 2px 0 0 0; line-height: 1.3;" title="${this.toastMessage}">${this.toastMessage}</p>
          </div>
        </div>
      ` : null}
    `;
  }

  private _toggleSimulatedNotifications() {
    this.simulatedNotifications = !this.simulatedNotifications;
    this._showToast(this.simulatedNotifications ? 'Simulated Notifications enabled.' : 'Simulated Notifications disabled.', 'success');
  }

  private _setAudioQuality(quality: string) {
    this.audioQuality = quality;
    this._showToast(`Streaming Quality updated to ${quality.toUpperCase()}.`, 'success');
  }

  private _setTheme(theme: string) {
    this.activeTheme = theme;
    this._showToast(`Theme switched to ${theme.toUpperCase()} successfully.`, 'success');
  }

  private async _clearAppCache() {
    try {
      await clearPlaybackState();
      this._showToast('Offline Playback Cache purged successfully!', 'success');
    } catch (e) {
      this._showToast('Failed to clear app cache.', 'error');
    }
  }

  private _renderSettingsView() {
    return html`
      <div class="max-w-2xl mx-auto space-y-6 animate-fade-in p-6 rounded-2xl border border-white/5 bg-surface-container-low" style="text-align: left;">
        <div>
          <h2 class="text-2xl font-extrabold text-on-surface" style="font-family: var(--font-display); margin: 0 0 4px 0;">Settings & Diagnostics</h2>
          <p class="text-xs text-on-surface-variant">Customize your listening experience, manage localized translation, and perform local database cleanup.</p>
        </div>

        <hr style="border-color: rgba(255,255,255,0.06); margin: 16px 0;" />

        <!-- Language toggle bar -->
        <div class="flex items-center justify-between py-3 border-b border-white/5" style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h4 class="text-sm font-bold text-on-surface" style="margin: 0 0 2px 0;">Language / Puo</h4>
            <p class="text-[11px] text-on-surface-variant" style="margin: 0;">Switch Lesotho local translation or English text.</p>
          </div>
          <motsamai-localization-bar></motsamai-localization-bar>
        </div>

        <!-- Simulated Notifications toggle -->
        <div class="flex items-center justify-between py-3 border-b border-white/5" style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h4 class="text-sm font-bold text-on-surface" style="margin: 0 0 2px 0;">Push Notifications</h4>
            <p class="text-[11px] text-on-surface-variant" style="margin: 0;">Get notified immediately when new live drops are broadcasted.</p>
          </div>
          <button class="px-4 py-2 text-xs font-bold rounded-lg border border-white/10"
                  style="background-color: ${this.simulatedNotifications ? 'var(--primary-container)' : 'transparent'};
                         color: ${this.simulatedNotifications ? '#ffffff' : 'var(--on-surface-variant)'}; cursor: pointer; transition: all 0.2s;"
                  @click=${this._toggleSimulatedNotifications}>
            ${this.simulatedNotifications ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        <!-- Audio Quality Selector -->
        <div class="flex items-center justify-between py-3 border-b border-white/5" style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h4 class="text-sm font-bold text-on-surface" style="margin: 0 0 2px 0;">Audio Streaming Quality</h4>
            <p class="text-[11px] text-on-surface-variant" style="margin: 0;">Adjust the bitrate of music files to optimize network data utilization.</p>
          </div>
          <div class="flex gap-2" style="display: flex; gap: 8px;">
            ${['high', 'standard', 'saver'].map(q => html`
              <button class="px-3 py-1.5 text-xs font-bold rounded-lg border"
                      style="background-color: ${this.audioQuality === q ? 'var(--primary-container)' : 'rgba(255,255,255,0.03)'};
                             border-color: ${this.audioQuality === q ? 'var(--primary-container)' : 'rgba(255,255,255,0.1)'};
                             color: ${this.audioQuality === q ? '#ffffff' : 'var(--on-surface-variant)'}; cursor: pointer; transition: all 0.2s;"
                      @click=${() => this._setAudioQuality(q)}>
                ${q.toUpperCase()}
              </button>
            `)}
          </div>
        </div>

        <!-- Theme customizer -->
        <div class="flex items-center justify-between py-3 border-b border-white/5" style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h4 class="text-sm font-bold text-on-surface" style="margin: 0 0 2px 0;">Theme Customization</h4>
            <p class="text-[11px] text-on-surface-variant" style="margin: 0;">Change the application's overall accent glow styling.</p>
          </div>
          <div class="flex gap-2" style="display: flex; gap: 8px;">
            ${['midnight', 'oled', 'sunset'].map(t => html`
              <button class="px-3 py-1.5 text-xs font-bold rounded-lg border"
                      style="background-color: ${this.activeTheme === t ? 'var(--primary-container)' : 'rgba(255,255,255,0.03)'};
                             border-color: ${this.activeTheme === t ? 'var(--primary-container)' : 'rgba(255,255,255,0.1)'};
                             color: ${this.activeTheme === t ? '#ffffff' : 'var(--on-surface-variant)'}; cursor: pointer; transition: all 0.2s;"
                      @click=${() => this._setTheme(t)}>
                ${t.toUpperCase()}
              </button>
            `)}
          </div>
        </div>

        <!-- Diagnostics cache purging -->
        <div class="flex items-center justify-between py-3" style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h4 class="text-sm font-bold text-on-surface" style="margin: 0 0 2px 0;">Offline Cache & Playback Storage</h4>
            <p class="text-[11px] text-on-surface-variant" style="margin: 0;">Purge local IndexedDB playback progression markers and search history.</p>
          </div>
          <button class="px-4 py-2 text-xs font-bold text-white bg-[#d32f2f]/85 hover:bg-[#d32f2f] rounded-lg border border-[#d32f2f]/30"
                  style="cursor: pointer; transition: all 0.2s;"
                  @click=${this._clearAppCache}>
            Purge Cache
          </button>
        </div>
      </div>
    `;
  }

  private _renderActiveView() {
    switch (this.activeTab) {
      case 'video':
        return html`
          <live-player 
            .show=${this.playback.show || CURRENT_SHOW} 
            @request-local-file=${this._handleFileSelect}
            @video-ready=${this._handleVideoReady}
            @open-schedule=${this._openSchedule}
            @show-toast=${(e: CustomEvent) => this._showToast(e.detail.message, e.detail.type)}
          ></live-player>
        `;
      case 'settings':
        return this._renderSettingsView();
      case 'profile':
        return this._renderProfileView();
      case 'home':
      default:
        return this._renderHomeView();
    }
  }

  private _renderHomeView() {
    return html`
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start">
        
        <!-- Left Main Feed Column -->
        <div class="lg:col-span-8 space-y-6">
          <!-- Wide Featured Slider -->
          <motsamai-featured-slider @featured-play=${this._handleFeaturedPlay}></motsamai-featured-slider>

          <!-- Live Broadcast Carousel -->
          <section class="space-y-4 pt-2">
            <div class="flex items-center justify-between">
              <h2 class="text-xl md:text-2xl font-bold text-on-surface">Live Broadcasts</h2>
              <button class="text-primary font-bold text-sm hover:underline" @click=${this._openSchedule}>View All</button>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <!-- Station 1 -->
              <div class="bg-surface-container p-4 rounded-xl border border-white/5 hover:border-primary/40 cursor-pointer transition-colors" @click=${() => this._handleFeaturedPlay()}>
                <img class="w-full aspect-video object-cover rounded-lg mb-3" src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&q=80" alt="Station cover" />
                <h4 class="font-bold text-sm text-on-surface truncate">Urban Beats FM</h4>
                <p class="text-xs text-on-surface-variant">Techno & House</p>
              </div>
              <!-- Station 2 -->
              <div class="bg-surface-container p-4 rounded-xl border border-white/5 hover:border-primary/40 cursor-pointer transition-colors" @click=${() => this._handleFeaturedPlay()}>
                <img class="w-full aspect-video object-cover rounded-lg mb-3" src="https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=400&q=80" alt="Station cover" />
                <h4 class="font-bold text-sm text-on-surface truncate">Global News Daily</h4>
                <p class="text-xs text-on-surface-variant">Politics & Economics</p>
              </div>
              <!-- Station 3 -->
              <div class="bg-surface-container p-4 rounded-xl border border-white/5 hover:border-primary/40 cursor-pointer transition-colors" @click=${() => this._handleFeaturedPlay()}>
                <img class="w-full aspect-video object-cover rounded-lg mb-3" src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&q=80" alt="Station cover" />
                <h4 class="font-bold text-sm text-on-surface truncate">Ambient Horizon</h4>
                <p class="text-xs text-on-surface-variant">Lofi & Meditation</p>
              </div>
              <!-- Station 4 -->
              <div class="bg-surface-container p-4 rounded-xl border border-white/5 hover:border-primary/40 cursor-pointer transition-colors" @click=${() => this._handleFeaturedPlay()}>
                <img class="w-full aspect-video object-cover rounded-lg mb-3" src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80" alt="Station cover" />
                <h4 class="font-bold text-sm text-on-surface truncate">Tech Talk Radio</h4>
                <p class="text-xs text-on-surface-variant">Innovation & Future</p>
              </div>
            </div>
          </section>

          <!-- Bento-style Trending Grid -->
          <section class="space-y-4 pt-2">
            <h2 class="text-xl md:text-2xl font-bold text-on-surface">Trending Now</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <motsamai-bento-grid
                title="Morning Devotion: A New Light"
                subtitle="4.2M views • 12 mins"
                badge="Most Shared"
                imageUrl="https://images.unsplash.com/photo-1544427920-c49ccf08c146?w=500&q=80"
              ></motsamai-bento-grid>
              <motsamai-bento-grid
                title="Community Insights 2024"
                subtitle="1.5M views • 18 mins"
                imageUrl="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=500&q=80"
              ></motsamai-bento-grid>
              <motsamai-bento-grid
                title="Finding Peace in the Wild"
                subtitle="890K views • 25 mins"
                badge="New"
                badgeType="secondary"
                imageUrl="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&q=80"
              ></motsamai-bento-grid>
              <motsamai-bento-grid
                title="Voices of Hope: Episode 45"
                subtitle="560K views • 45 mins"
                imageUrl="https://images.unsplash.com/photo-1507676184212-d0330a151f84?w=500&q=80"
              ></motsamai-bento-grid>
            </div>
          </section>
        </div>

        <!-- Right Complementary Sidebar Column (visible on large PC desktop screens) -->
        <div class="lg:col-span-4 space-y-6 hidden lg:flex flex-col">
          
          <!-- Live Activity Feed -->
          <div class="p-5 rounded-2xl border border-white/5 bg-surface-container-low flex flex-col gap-3">
            <div class="flex items-center justify-between">
              <h4 class="font-bold text-on-surface text-sm" style="margin: 0;">Live Platform Drops</h4>
              <span class="bg-[#ff7a00]/10 border border-[#ff7a00]/30 text-primary-container text-[8px] px-2 py-0.5 rounded-full font-bold uppercase" style="letter-spacing: 0.05em;">Live Feed</span>
            </div>
            <live-feed></live-feed>
          </div>
          
          <!-- Pro Profile Summary Card -->
          <div class="p-6 rounded-2xl border border-white/5 bg-surface-container-low flex flex-col gap-4">
            <div class="flex items-center gap-3">
              <div class="w-14 h-14 rounded-full border-2 border-primary-container overflow-hidden">
                <img class="w-full h-full object-cover" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80" alt="Avatar" />
              </div>
              <div>
                <h4 class="font-bold text-on-surface text-base" style="font-family: var(--font-display); margin: 0 0 2px 0;">Marcus Holloway</h4>
                <span class="bg-[#291d16] border border-[#ff7a00]/30 text-primary-container font-label-caps text-[9px] px-2 py-0.5 rounded-full uppercase">Pro Member</span>
              </div>
            </div>
            
            <div class="flex gap-4 border-t border-outline-variant pt-3 justify-between">
              <div>
                <p class="text-lg font-bold text-primary-container" style="margin: 0;">128</p>
                <p class="text-[10px] text-on-surface-variant font-label-caps uppercase" style="margin: 0;">Saved</p>
              </div>
              <div>
                <p class="text-lg font-bold text-primary-container" style="margin: 0;">14k</p>
                <p class="text-[10px] text-on-surface-variant font-label-caps uppercase" style="margin: 0;">Mins</p>
              </div>
              <div>
                <p class="text-lg font-bold text-primary-container" style="margin: 0;">42</p>
                <p class="text-[10px] text-on-surface-variant font-label-caps uppercase" style="margin: 0;">Collections</p>
              </div>
            </div>
          </div>

          <!-- Motsamai Prime Promo -->
          <div class="p-6 rounded-2xl border border-white/5 bg-surface-container-low flex flex-col gap-2 relative overflow-hidden">
            <span class="absolute top-2 right-2 text-primary-container material-symbols-outlined" style="font-size:24px;">bolt</span>
            <h4 class="font-bold text-on-surface text-base" style="margin: 0;">Motsamai Prime</h4>
            <p class="text-xs text-on-surface-variant" style="margin: 0;">Unlock 4K exports, unlimited drops, and exclusive motion templates.</p>
            <button class="bg-primary-container text-on-primary-container font-label-caps text-[10px] py-2 rounded-lg font-bold w-full uppercase mt-2">Upgrade Now</button>
          </div>

          <!-- Offline Library status card -->
          <div class="p-5 rounded-2xl border border-white/5 bg-surface-container-low flex items-center gap-4">
            <div class="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary-container" style="display: flex;">
              <span class="material-symbols-outlined">download</span>
            </div>
            <div>
              <h4 class="font-bold text-on-surface text-sm" style="margin: 0;">Offline Library</h4>
              <p class="text-xs text-on-surface-variant" style="margin: 0;">12.4 GB available offline</p>
            </div>
          </div>

          <!-- Subscribed Shows List -->
          <div class="glass-panel p-6 rounded-xl space-y-4">
            <div class="flex items-center justify-between" style="display: flex;">
              <h4 class="font-bold text-on-surface text-sm" style="margin: 0;">Subscribed Shows</h4>
              <span class="material-symbols-outlined text-on-surface-variant" style="font-size: 18px; cursor: pointer;">settings</span>
            </div>
            
            <div class="space-y-3" style="display: flex; flex-direction: column; gap: 12px;">
              <!-- Show 1 -->
              <div class="flex items-center gap-3 cursor-pointer group" style="display: flex; align-items: center; gap: 12px;">
                <img class="w-12 h-12 object-cover rounded-lg border border-white/10" src="https://images.unsplash.com/photo-1544427920-c49ccf08c146?w=100&q=80" alt="Show cover" />
                <div class="flex-grow min-width-0">
                  <h5 class="font-bold text-xs text-on-surface truncate group-hover:text-primary-container transition-colors" style="margin: 0;">Design Matters</h5>
                  <p class="text-[10px] text-on-surface-variant" style="margin: 0;">Debbie Millman</p>
                </div>
              </div>
              <!-- Show 2 -->
              <div class="flex items-center gap-3 cursor-pointer group" style="display: flex; align-items: center; gap: 12px;">
                <img class="w-12 h-12 object-cover rounded-lg border border-white/10" src="https://images.unsplash.com/photo-1507676184212-d0330a151f84?w=100&q=80" alt="Show cover" />
                <div class="flex-grow min-width-0">
                  <h5 class="font-bold text-xs text-on-surface truncate group-hover:text-primary-container transition-colors" style="margin: 0;">Mindscape</h5>
                  <p class="text-[10px] text-on-surface-variant" style="margin: 0;">Sean Carroll</p>
                </div>
              </div>
              <!-- Show 3 -->
              <div class="flex items-center gap-3 cursor-pointer group" style="display: flex; align-items: center; gap: 12px;">
                <img class="w-12 h-12 object-cover rounded-lg border border-white/10" src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=100&q=80" alt="Show cover" />
                <div class="flex-grow min-width-0">
                  <h5 class="font-bold text-xs text-on-surface truncate group-hover:text-primary-container transition-colors" style="margin: 0;">Sound Exploder</h5>
                  <p class="text-[10px] text-on-surface-variant" style="margin: 0;">Hrishikesh Hirway</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    `;
  }

  private _renderProfileView() {
    return html`
      <!-- Pro Profile Header matching Screenshot 5 -->
      <div class="p-6 md:p-8 rounded-2xl border border-white/5 bg-surface-container-low flex flex-col md:flex-row items-center gap-6">
        
        <div class="relative">
          <div class="w-32 h-32 rounded-full border-4 border-primary-container overflow-hidden">
            <img class="w-full h-full object-cover" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80" alt="Profile avatar" />
          </div>
          <button class="absolute bottom-1 right-1 bg-primary-container text-white p-2 rounded-full border-2 border-surface-color flex items-center justify-center">
            <span class="material-symbols-outlined" style="font-size:16px;">edit</span>
          </button>
        </div>

        <div class="flex-grow text-center md:text-left">
          <div class="flex items-center justify-center md:justify-start gap-3 flex-wrap">
            <h1 class="text-3xl font-extrabold text-on-surface" style="font-family: var(--font-display);">Marcus Holloway</h1>
            <span class="bg-[#291d16] border border-[#ff7a00]/30 text-primary-container font-label-caps text-xs px-3 py-1 rounded-full uppercase">Pro Member</span>
          </div>
          <p class="text-on-surface-variant font-body-md mt-2 max-w-md">Visual Storyteller & Motion Designer. Curating the best in cinematic motions and immersive media tools since 2022.</p>
          
          <!-- Statistics Row -->
          <div class="flex gap-8 mt-6 justify-center md:justify-start">
            <div>
              <p class="text-2xl font-bold text-primary-container">128</p>
              <p class="text-xs text-on-surface-variant font-label-caps uppercase">Saved Content</p>
            </div>
            <div>
              <p class="text-2xl font-bold text-primary-container">14k</p>
              <p class="text-xs text-on-surface-variant font-label-caps uppercase">Minutes Watched</p>
            </div>
            <div>
              <p class="text-2xl font-bold text-primary-container">42</p>
              <p class="text-xs text-on-surface-variant font-label-caps uppercase">Collections</p>
            </div>
          </div>
        </div>

        <!-- Motsamai Prime Promo -->
        <div class="w-full md:w-64 glass-panel p-4 rounded-xl flex flex-col gap-2">
          <h4 class="font-bold text-on-surface text-sm">Motsamai Prime</h4>
          <p class="text-xs text-on-surface-variant">Unlock 4K exports, unlimited drops, and exclusive motion templates.</p>
          <button class="bg-primary-container text-on-primary-container font-label-caps text-xs py-2 rounded-lg font-bold w-full uppercase mt-2">Upgrade Now</button>
        </div>
      </div>

      <!-- Recently Played Grid -->
      <section class="space-y-4 pt-4">
        <h2 class="text-xl md:text-2xl font-bold text-on-surface">Recently Played</h2>
        <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
          <!-- Item 1 -->
          <div class="bg-surface-container p-3 rounded-xl border border-white/5 hover:border-primary/40 cursor-pointer transition-colors" @click=${() => this._handleFeaturedPlay()}>
            <img class="w-full aspect-[16/10] object-cover rounded-lg mb-2" src="https://images.unsplash.com/photo-1544427920-c49ccf08c146?w=300&q=80" alt="Video cover" />
            <h4 class="font-bold text-sm text-on-surface truncate">Ethereal Shifts vol. 4</h4>
            <p class="text-xs text-on-surface-variant">Motion Pack • 12m left</p>
          </div>
          <!-- Item 2 -->
          <div class="bg-surface-container p-3 rounded-xl border border-white/5 hover:border-primary/40 cursor-pointer transition-colors" @click=${() => this._handleFeaturedPlay()}>
            <img class="w-full aspect-[16/10] object-cover rounded-lg mb-2" src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&q=80" alt="Video cover" />
            <h4 class="font-bold text-sm text-on-surface truncate">Vector Dynamics</h4>
            <p class="text-xs text-on-surface-variant">Tools • 45m left</p>
          </div>
          <!-- Item 3 -->
          <div class="bg-surface-container p-3 rounded-xl border border-white/5 hover:border-primary/40 cursor-pointer transition-colors" @click=${() => this._handleFeaturedPlay()}>
            <img class="w-full aspect-[16/10] object-cover rounded-lg mb-2" src="https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=300&q=80" alt="Video cover" />
            <h4 class="font-bold text-sm text-on-surface truncate">Urban Nightscapes</h4>
            <p class="text-xs text-on-surface-variant">Video Series • 2m left</p>
          </div>
          <!-- Item 4 -->
          <div class="bg-surface-container p-3 rounded-xl border border-white/5 hover:border-primary/40 cursor-pointer transition-colors" @click=${() => this._handleFeaturedPlay()}>
            <img class="w-full aspect-[16/10] object-cover rounded-lg mb-2" src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=300&q=80" alt="Video cover" />
            <h4 class="font-bold text-sm text-on-surface truncate">Mastering the Lens</h4>
            <p class="text-xs text-on-surface-variant">Documentary • New</p>
          </div>
          <!-- Item 5 -->
          <div class="bg-surface-container p-3 rounded-xl border border-white/5 hover:border-primary/40 cursor-pointer transition-colors" @click=${() => this._handleFeaturedPlay()}>
            <img class="w-full aspect-[16/10] object-cover rounded-lg mb-2" src="https://images.unsplash.com/photo-1507676184212-d0330a151f84?w=300&q=80" alt="Video cover" />
            <h4 class="font-bold text-sm text-on-surface truncate">Data Horizons</h4>
            <p class="text-xs text-on-surface-variant">Motions • 5m left</p>
          </div>
        </div>
      </section>
    `;
  }
}
