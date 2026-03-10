import { LitElement, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { CURRENT_SHOW, UP_NEXT_SHOW } from './constants';
import { savePlaybackState, getPlaybackState, clearPlaybackState, PlaybackState } from './utils/db';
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
import './components/app-shell';
import './components/pwa-install-prompt';
import './components/search-overlay';

@customElement('app-root')
export class AppRoot extends LitElement {
  @state() private isPlaying = false;
  @state() private currentShow = CURRENT_SHOW;
  @state() private currentTime = 0;
  @state() private duration = 0;
  @state() private resumeState: PlaybackState | null = null;
  @state() private isScheduleOpen = false;
  @state() private volume = 1;
  @state() private isSearchOpen = false;

  @state() private audioContext: AudioContext | null = null;
  @state() private analyser: AnalyserNode | null = null;
  private _mediaElementSource: MediaElementAudioSourceNode | null = null;

  private audio = new Audio();
  private _activeMediaElement: HTMLMediaElement = this.audio;

  createRenderRoot() {
    return this;
  }

  private _initAudioContext() {
    if (this.audioContext) return;

    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    this.audioContext = new AudioContext();
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 256; // Trade-off between resolution and performance

    // Connect audio element
    this._mediaElementSource = this.audioContext.createMediaElementSource(this.audio);
    this._mediaElementSource.connect(this.analyser);
    this.analyser.connect(this.audioContext.destination);
  }

  async connectedCallback() {
    super.connectedCallback();
    this._attachMediaListeners(this.audio);

    // Check for saved state
    const savedState = await getPlaybackState();
    if (savedState && (savedState.fileHandle || savedState.file)) {
      this.resumeState = savedState;
    }
  }

  private _attachMediaListeners(element: HTMLMediaElement) {
    element.addEventListener('ended', this._onEnded);
    element.addEventListener('play', this._onPlay);
    element.addEventListener('pause', this._onPause);
    element.addEventListener('timeupdate', this._onTimeUpdate);
    element.addEventListener('loadedmetadata', this._onLoadedMetadata);
  }

  private _detachMediaListeners(element: HTMLMediaElement) {
    element.removeEventListener('ended', this._onEnded);
    element.removeEventListener('play', this._onPlay);
    element.removeEventListener('pause', this._onPause);
    element.removeEventListener('timeupdate', this._onTimeUpdate);
    element.removeEventListener('loadedmetadata', this._onLoadedMetadata);
  }

  private _onEnded = () => {
    this.isPlaying = false;
    this.currentTime = 0;
    clearPlaybackState();
  };

  private _onPlay = () => {
    this.isPlaying = true;
    if (!this.audioContext) {
      this._initAudioContext();
    }
    if (this.audioContext?.state === 'suspended') {
      this.audioContext.resume();
    }
  };

  private _onPause = () => {
    this.isPlaying = false;
  };

  private _onTimeUpdate = () => {
    this.currentTime = this._activeMediaElement.currentTime;
    if (this.currentFileHandle || this.currentFile) {
      savePlaybackState({
        fileHandle: this.currentFileHandle || undefined,
        file: this.currentFile || undefined,
        currentTime: this.currentTime,
        show: this.currentShow
      }).catch(err => console.error('AppRoot: Failed to save playback state', err));
    }
  };

  private _onLoadedMetadata = () => {
    this.duration = this._activeMediaElement.duration;
  };

  private currentFile: File | null = null;
  private currentFileHandle: FileSystemFileHandle | null = null;

  private _togglePlay() {
    if (this._activeMediaElement.paused) {
      this._activeMediaElement.play().catch(e => {
        if (e.name !== 'AbortError') console.warn("Toggle play failed", e);
      });
    } else {
      this._activeMediaElement.pause();
    }
  }

  private _handleSeek(e: CustomEvent) {
    const time = e.detail.time;
    if (isFinite(time)) {
      this._activeMediaElement.currentTime = time;
      this.currentTime = time;
    }
  }

  private _handleVolume(e: CustomEvent) {
    const volume = e.detail.volume; // 0 to 1
    if (isFinite(volume) && volume >= 0 && volume <= 1) {
      this._activeMediaElement.volume = volume;
      this.volume = volume;
    }
  }

  private _handleVideoReady(e: CustomEvent) {
    const videoElement = e.detail.element as HTMLVideoElement;
    if (this._activeMediaElement !== videoElement) {
      // Pause current
      this._activeMediaElement.pause();
      this._detachMediaListeners(this._activeMediaElement);

      // Switch
      this._activeMediaElement = videoElement;
      this._attachMediaListeners(this._activeMediaElement);

      // Connect to AudioContext if initialized
      if (this.audioContext && this.analyser) {
        // Note: MediaElementSource can only be created once per element. 
        // However, we are switching elements. The old one is disconnected from the graph?
        // Actually, we need to create a new source for the NEW element.
        // But we need to keep track if we already created a source for this video element?
        // Ideally, we create a source for the video element and connect it to the SAME analyser.

        try {
          // We can't easily check if a source already exists for an element without storing it.
          // But here we are getting a new element (or reused reference).
          // Let's assume we need to create a source node.
          // Warning: createMediaElementSource will throw if called twice on the same element.
          // We can try/catch or store a WeakMap of elements -> sourceNodes.

          // For simplicity, let's wrap in try-catch or just handle it if it fails.
          // Better: Store it.
          // BUT, for now, let's just try to connect.

          const source = this.audioContext.createMediaElementSource(videoElement);
          source.connect(this.analyser);
        } catch (e) {
          // likely already connected or cors issue
          console.log("Could not connect video element to analyser (might already be connected)", e);
        }
      }

      // Resume Time Logic
      if (this._pendingResumeTime !== null) {
        this._activeMediaElement.currentTime = this._pendingResumeTime;
        this._pendingResumeTime = null;
      }

      // Sync state if needed, or just play
      if (this.isPlaying || this.currentShow.mediaType === 'video') {
        this._activeMediaElement.play().catch(e => {
          if (e.name !== 'AbortError') console.warn("Auto-play blocked", e);
        });
      }
    }
  }

  private async _handleResumePlayback() {
    if (!this.resumeState) return;

    try {
      let file: File | null = null;
      let url: string = '';

      if (this.resumeState.fileHandle) {
        // Request permission
        const options = { mode: 'read' };
        // @ts-ignore - File System Access API types might need update or ignore
        const handle = this.resumeState.fileHandle as any;
        if ((await handle.queryPermission(options)) === 'granted' ||
          (await handle.requestPermission(options)) === 'granted') {
          file = await this.resumeState.fileHandle.getFile();
          this.currentFileHandle = this.resumeState.fileHandle;
        }
      } else if (this.resumeState.file) {
        // Fallback to stored file object
        file = this.resumeState.file;
        this.currentFile = file;
        console.log('AppRoot: Resuming from stored File object');
      }

      if (file) {
        url = URL.createObjectURL(file);
        this.currentShow = this.resumeState.show;
        // Update audioUrl/url in currentShow
        this.currentShow = { ...this.currentShow, audioUrl: url };

        // Determine if video or audio based on show data or file type (we saved show data)
        const isVideo = this.currentShow.mediaType === 'video';

        if (!isVideo) {
          // If audio, we use internal audio
          if (this._activeMediaElement !== this.audio) {
            this._detachMediaListeners(this._activeMediaElement);
            this._activeMediaElement = this.audio;
            this._attachMediaListeners(this.audio);
          }
          this.audio.src = url;
          this.audio.currentTime = this.resumeState.currentTime;
          try {
            await this.audio.play();
          } catch (e) {
            if ((e as any).name !== 'AbortError') console.warn("Auto-play blocked", e);
            this.isPlaying = false;
          }
        } else {
          this._pendingResumeTime = this.resumeState.currentTime;
        }
      }

    } catch (e) {
      console.error("Failed to resume", e);
      await clearPlaybackState();
    } finally {
      this.resumeState = null;
    }
  }

  private _pendingResumeTime: number | null = null; // Helper for video resume

  private async _handleDismissResume() {
    this.resumeState = null;
    await clearPlaybackState();
  }

  private _handleFileSelect() {
    // Trigger the local importer input
    const importer = this.querySelector('local-importer') as any;
    if (importer && importer.openFile) {
      importer.openFile();
    } else {
      // Fallback or if method missing (shouldn't happen)
      const input = importer?.shadowRoot?.querySelector('#fileInput') as HTMLInputElement;
      input?.click();
    }
  }

  private _onFileLoaded(e: CustomEvent) {
    const { url, title, type, handle, file } = e.detail;
    console.log('AppRoot: File loaded event', { url, title, type, handle, file });
    const isVideo = type.startsWith('video');

    if (handle) {
      console.log('AppRoot: Setting currentFileHandle', handle);
      this.currentFileHandle = handle;
    } else {
      console.warn('AppRoot: No file handle received');
      this.currentFileHandle = null;
    }

    if (file) {
      console.log('AppRoot: Setting currentFile', file);
      this.currentFile = file;
    }

    this.currentShow = {
      ...CURRENT_SHOW,
      title: title,
      description: isVideo ? 'Local Video Playback' : 'Local Audio Playback',
      isLive: false,
      audioUrl: url,
      mediaType: isVideo ? 'video' : 'audio',
      imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80',
      startTime: '00:00',
      endTime: 'End'
    };

    if (!isVideo) {
      if (this._activeMediaElement !== this.audio) {
        this._detachMediaListeners(this._activeMediaElement);
        this._activeMediaElement = this.audio;
        this._attachMediaListeners(this.audio);
      }
      this.audio.src = url;
      this.audio.play().catch(e => console.warn('Playback failed', e));
    } else {
      this.audio.pause();
      this.isPlaying = false;
    }

    this.isPlaying = true;
  }

  private _openSchedule = () => {
    this.isScheduleOpen = true;
  }

  private _closeSchedule = () => {
    this.isScheduleOpen = false;
  }

  // Search Logic
  private _openSearch = () => {
    const searchOverlay = this.shadowRoot?.querySelector('search-overlay') as any;
    if (searchOverlay) {
        searchOverlay.open();
    }
  }

  private _handleSearchRouteSelection(e: CustomEvent) {
      const action = e.detail.action;
      if (action === 'schedule') {
          this._openSchedule();
      } else if (action === 'local') {
          this._handleFileSelect();
      } else if (action === 'radio') {
          this.isScheduleOpen = false; // "Go back" to dashboard basically
      }
  }

  private _handleSearchPlayHistory() {
      // Re-use logic to attempt history playback directly if available
      if (this.resumeState) {
          this._handleResumePlayback();
      } else {
          // If no state actively waiting into resumeState memory, 
          // but localStorage knows, we could force-fetch playback state.
          // For now, this triggers the general resume logic.
          getPlaybackState().then(state => {
              if (state) {
                  this.resumeState = state;
                  this._handleResumePlayback();
              }
          });
      }
  }

  render() {
    return html`
      <app-shell @open-search=${this._openSearch}>
        <header-component slot="header" @open-search=${this._openSearch}></header-component>
        <div slot="navigation" style="display: flex; flex-direction: column; gap: 16px;">
          <h3 style="margin-top:0;">Menu</h3>
          <a href="#" style="text-decoration:none; color:inherit; padding: 8px 0; border-bottom: 1px solid #eee;">📻 Live Radio</a>
          <a href="#" @click="${this._openSchedule}" style="text-decoration:none; color:inherit; padding: 8px 0; border-bottom: 1px solid #eee;">📅 Schedule</a>
          <a href="#" @click="${this._handleFileSelect}" style="text-decoration:none; color:inherit; padding: 8px 0; border-bottom: 1px solid #eee;">📁 Local Playback</a>
        </div>

        <sub-header></sub-header>
        
        <main>
          <live-player 
            .show=${this.currentShow} 
            .isPlaying=${this.isPlaying} 
            .currentTime=${this.currentTime}
            .duration=${this.duration}
            .analyser=${this.analyser}
            @toggle-play=${this._togglePlay}
            @request-local-file=${this._handleFileSelect}
            @video-ready=${this._handleVideoReady}
            @seek=${this._handleSeek}
          ></live-player>
          <up-next .show=${UP_NEXT_SHOW}></up-next>
          
          <div class="px-4 py-2" style="padding: var(--spacing-md)">
            <h3 class="font-bold text-lg mb-2">Live Feed</h3>
            <live-feed url="http://localhost:3000"></live-feed>
          </div>

          <!-- Hidden importer -->
          <local-importer style="display:none;" @file-loaded=${this._onFileLoaded}></local-importer>
        </main>

        <sticky-player 
          .show=${this.currentShow} 
          .isPlaying=${this.isPlaying} 
          .currentTime=${this.currentTime}
          .duration=${this.duration}
          @toggle-play=${this._togglePlay}
          @seek=${this._handleSeek}
          @open-schedule=${this._openSchedule}
        ></sticky-player>

        <schedule-overlay
            .isOpen=${this.isScheduleOpen}
            .isPlaying=${this.isPlaying}
            @close-schedule=${this._closeSchedule}
            @toggle-play=${this._togglePlay}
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
            @route-selected=${this._handleSearchRouteSelection}
            @play-history=${this._handleSearchPlayHistory}
        ></search-overlay>
      </app-shell>
    `;
  }
}
