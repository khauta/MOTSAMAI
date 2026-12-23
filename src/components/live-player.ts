import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { Play, Pause, FolderOpen, Calendar, ChevronRight, Share2, ThumbsUp, Plus } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';
import { RadioShow } from '../types';
import { playbackService, PlaybackState } from '../services/playback.service';
import { localizationService, TranslationDictionary } from '../services/localization.service';
import videojs from 'video.js';
import 'videojs-contrib-dash';
// @ts-ignore
import type { Player } from 'video.js';

import './motsamai-circular-artwork';
import './motsamai-audio-controller';

@customElement('live-player')
export class LivePlayer extends LitElement {
  @property({ type: Object }) show?: RadioShow;
  
  @state() private playback: PlaybackState = playbackService.getState();
  @state() private dict: TranslationDictionary = localizationService.getDictionary();
  @state() private autoplay = true;
  
  @state() private uploadProgress = 0;
  @state() private isUploading = false;
  @state() private uploadError = '';
  @state() private generatedLink = '';
  @state() private timeRemaining = '';
  @state() private isLiked = false;
  @state() private isSubscribed = false;
  @state() private isSaved = false;

  private _unsubs: Array<() => void> = [];
  private _player: Player | null = null;
  private _countdownInterval: any = null;

  // Queue items list matching PC media player mockup
  private readonly queueItems = [
    {
      id: 'q1',
      title: 'The Path to Enlightenment: Part II',
      host: 'Motsamai Ministry',
      duration: '15:30',
      views: '104K views',
      imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=300&q=80',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
    },
    {
      id: 'q2',
      title: 'Weekly Prayer & Reflection',
      host: 'Motsamai Ministry',
      duration: '22:15',
      views: '89K views',
      imageUrl: 'https://images.unsplash.com/photo-1507676184212-d0330a151f84?w=300&q=80',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'
    },
    {
      id: 'q3',
      title: 'Historical Wisdom Unveiled',
      host: 'Motsamai Ministry',
      duration: '08:45',
      views: '45K views',
      imageUrl: 'https://images.unsplash.com/photo-1544427920-c49ccf08c146?w=300&q=80',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3'
    }
  ];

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
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsubs.forEach(unsub => unsub());
    if (this._player) {
      this._player.dispose();
      this._player = null;
    }
    if (this._countdownInterval) {
      clearInterval(this._countdownInterval);
      this._countdownInterval = null;
    }
  }

  static styles = css`
    :host {
      display: block;
      width: 100%;
      box-sizing: border-box;
    }

    .material-symbols-outlined {
      font-family: 'Material Symbols Outlined';
      font-weight: normal;
      font-style: normal;
      font-size: 24px;
      line-height: 1;
      letter-spacing: normal;
      text-transform: none;
      display: inline-block;
      white-space: nowrap;
      word-wrap: normal;
      direction: ltr;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: optimizeLegibility;
      font-feature-settings: 'liga';
    }

    .main-grid {
      display: grid;
      grid-template-cols: 1fr;
      gap: var(--panel-gap);
      width: 100%;
      max-width: 1600px;
      margin: 0 auto;
      box-sizing: border-box;
    }

    @media (min-width: 1200px) {
      .main-grid {
        grid-template-cols: repeat(12, 1fr);
      }
    }

    .player-column {
      display: flex;
      flex-direction: column;
      gap: var(--gutter);
    }

    @media (min-width: 1200px) {
      .player-column {
        grid-column: span 8;
      }
    }

    /* Video player container styling matching PC mockup */
    .player-hero-box {
      width: 100%;
      aspect-ratio: 16 / 9;
      background-color: var(--surface-container-lowest);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: var(--radius-xl);
      overflow: hidden;
      position: relative;
      box-shadow: 0 0 40px -10px rgba(255, 122, 0, 0.15); /* orange-glow */
    }

    .video-js-wrapper {
      width: 100%;
      height: 100%;
    }

    .hero-placeholder-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.9;
    }

    .video-overlay-ui {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(22, 12, 6, 0.95) 0%, rgba(22, 12, 6, 0.3) 60%, rgba(22, 12, 6, 0.1) 100%);
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: var(--gutter);
      box-sizing: border-box;
      z-index: 10;
    }

    /* Timeline seek */
    .progress-bar-track {
      width: 100%;
      height: 4px;
      background-color: rgba(255, 255, 255, 0.2);
      border-radius: var(--radius-full);
      margin-bottom: var(--spacing-md);
      position: relative;
      cursor: pointer;
    }

    .progress-bar-fill {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      background-color: var(--primary-container);
      border-radius: var(--radius-full);
    }

    .progress-bar-thumb {
      position: absolute;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 12px;
      height: 12px;
      background-color: #ffffff;
      border-radius: 50%;
    }

    .overlay-controls-tray {
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: #ffffff;
    }

    .controls-group {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .overlay-play-btn {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background-color: var(--primary-container);
      color: #ffffff;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: var(--transition-fast);
      box-shadow: 0 4px 12px rgba(255, 122, 0, 0.3);
    }

    .overlay-play-btn:hover {
      transform: scale(1.1);
    }

    .overlay-util-btn {
      background: none;
      border: none;
      color: #ffffff;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition-fast);
    }

    .overlay-util-btn:hover {
      color: var(--primary-container);
    }

    .overlay-util-btn span {
      font-size: 22px;
    }

    .time-stamp {
      font-family: var(--font-technical);
      font-size: 13px;
      color: rgba(255,255,255,0.8);
    }

    /* Video Details Panel matching PC mockup */
    .details-panel {
      padding: var(--spacing-xl);
      border-radius: var(--radius-xl);
      border: 1px solid rgba(255, 255, 255, 0.05);
      background-color: var(--surface-container-low);
      box-sizing: border-box;
    }

    .panel-header-deck {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: var(--spacing-md);
      flex-wrap: wrap;
      gap: var(--spacing-md);
    }

    .panel-title {
      font-family: var(--font-display);
      font-size: clamp(20px, 3vw, 26px);
      font-weight: 800;
      color: var(--on-surface);
      margin: 0 0 4px 0;
      line-height: 1.2;
    }

    .panel-subtitle {
      font-family: var(--font-body);
      font-size: 13px;
      color: var(--on-surface-variant);
      margin: 0;
    }

    .action-badge-deck {
      display: flex;
      gap: var(--spacing-sm);
    }

    .action-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background-color: var(--surface-container-highest);
      color: var(--on-surface);
      padding: 8px 16px;
      border-radius: var(--radius-md);
      border: 1px solid rgba(255, 255, 255, 0.1);
      cursor: pointer;
      font-family: var(--font-technical);
      font-size: 12px;
      font-weight: 700;
      transition: var(--transition-fast);
    }

    .action-badge:hover {
      background-color: var(--surface-variant);
      border-color: var(--primary-container);
    }

    .channel-row {
      border-top: 1px solid var(--outline-variant);
      padding-top: var(--spacing-md);
      margin-top: var(--spacing-md);
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
    }

    .channel-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid var(--outline-variant);
    }

    .channel-info {
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .channel-name {
      font-family: var(--font-display);
      font-size: 15px;
      font-weight: 700;
      color: var(--on-surface);
      margin: 0;
    }

    .channel-subs {
      font-family: var(--font-body);
      font-size: 12px;
      color: var(--on-surface-variant);
      margin: 0;
    }

    .subscribe-btn {
      background-color: var(--on-surface);
      color: var(--inverse-on-surface);
      font-family: var(--font-display);
      font-size: 14px;
      font-weight: 700;
      padding: 8px 20px;
      border-radius: var(--radius-full);
      border: none;
      cursor: pointer;
      transition: opacity 0.2s;
    }

    .subscribe-btn:hover {
      opacity: 0.9;
    }

    /* Next Up queue column */
    .queue-column {
      display: flex;
      flex-direction: column;
    }

    @media (min-width: 1200px) {
      .queue-column {
        grid-column: span 4;
      }
    }

    .queue-panel {
      height: 100%;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
    }

    .queue-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--spacing-lg);
    }

    .queue-title {
      font-family: var(--font-display);
      font-size: 16px;
      font-weight: 700;
      color: var(--on-surface);
      margin: 0;
    }

    .autoplay-toggle-box {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
    }

    .autoplay-txt {
      font-family: var(--font-body);
      font-size: 13px;
      color: var(--on-surface-variant);
    }

    .toggle-switch {
      width: 36px;
      height: 20px;
      background-color: var(--outline-variant);
      border-radius: var(--radius-full);
      position: relative;
      cursor: pointer;
      transition: var(--transition-fast);
    }

    .toggle-switch.active {
      background-color: var(--primary-container);
    }

    .toggle-thumb {
      width: 14px;
      height: 14px;
      background-color: #ffffff;
      border-radius: 50%;
      position: absolute;
      top: 3px;
      left: 3px;
      transition: var(--transition-fast);
    }

    .toggle-switch.active .toggle-thumb {
      left: 19px;
    }

    .queue-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
      overflow-y: auto;
    }

    .queue-item {
      display: flex;
      gap: 12px;
      cursor: pointer;
      group: true; /* for css trigger */
    }

    .queue-thumbnail {
      width: 110px;
      height: 70px;
      border-radius: var(--radius-md);
      overflow: hidden;
      position: relative;
      flex-shrink: 0;
    }

    .queue-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: var(--transition-fast);
    }

    .queue-item:hover .queue-img {
      transform: scale(1.06);
    }

    .queue-duration {
      position: absolute;
      bottom: 4px;
      right: 4px;
      background-color: rgba(22, 12, 6, 0.85);
      color: #ffffff;
      font-family: var(--font-technical);
      font-size: 9px;
      font-weight: 700;
      padding: 1px 4px;
      border-radius: var(--radius-sm);
    }

    .queue-details {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .queue-item-title {
      font-family: var(--font-display);
      font-size: 13px;
      font-weight: 700;
      color: var(--on-surface);
      margin: 0;
      line-height: 1.3;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      transition: var(--transition-fast);
    }

    .queue-item:hover .queue-item-title {
      color: var(--primary-container);
    }

    .queue-item-meta {
      font-family: var(--font-body);
      font-size: 11px;
      color: var(--on-surface-variant);
      margin-top: 3px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .queue-item-views {
      font-family: var(--font-body);
      font-size: 10px;
      color: var(--outline);
      margin-top: 1px;
    }

    .view-playlist-btn {
      margin-top: var(--spacing-lg);
      width: 100%;
      padding: 12px 0;
      border: 1px solid var(--outline-variant);
      border-radius: var(--radius-md);
      background-color: transparent;
      color: var(--on-surface-variant);
      font-family: var(--font-technical);
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: var(--transition-fast);
    }

    .view-playlist-btn:hover {
      background-color: var(--surface-container-highest);
      color: var(--on-surface);
    }

    /* Sharing System Premium Glassmorphic Styles */
    .local-share-box {
      margin-top: var(--spacing-md);
      padding: var(--spacing-md);
      border-radius: var(--radius-lg);
      border: 1px solid rgba(255, 255, 255, 0.05);
      background-color: rgba(37, 25, 18, 0.4);
      backdrop-filter: var(--blur-md);
      -webkit-backdrop-filter: var(--blur-md);
      display: flex;
      flex-direction: column;
      gap: 12px;
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
    }

    .share-btn {
      background-color: var(--primary-container);
      color: #ffffff;
      font-family: var(--font-display);
      font-size: 11px;
      font-weight: 700;
      padding: 10px 16px;
      border-radius: var(--radius-md);
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: var(--transition-fast);
      box-shadow: 0 4px 12px rgba(255, 122, 0, 0.2);
    }

    .share-btn:hover {
      background-color: #ff9100;
      transform: translateY(-1px);
    }

    .progress-bar-track-upload {
      width: 100%;
      height: 6px;
      background-color: rgba(255, 255, 255, 0.1);
      border-radius: var(--radius-full);
      overflow: hidden;
      position: relative;
    }

    .progress-bar-fill-upload {
      height: 100%;
      background-color: var(--primary-container);
      border-radius: var(--radius-full);
      transition: width 0.1s linear;
    }

    .link-input {
      flex: 1;
      background-color: rgba(0, 0, 0, 0.25);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: var(--radius-md);
      color: var(--on-surface-variant);
      padding: 8px 12px;
      font-size: 11px;
      font-family: var(--font-technical);
      outline: none;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .copy-btn, .native-share-btn {
      background-color: var(--surface-container-highest);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: var(--on-surface);
      width: 34px;
      height: 34px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: var(--transition-fast);
    }

    .copy-btn:hover, .native-share-btn:hover {
      background-color: var(--surface-variant);
      border-color: var(--primary-container);
      color: var(--primary-container);
    }

    .shared-banner {
      margin-top: 12px;
      padding: 8px 12px;
      border-radius: var(--radius-md);
      border: 1px solid rgba(255, 122, 0, 0.15);
      background-color: rgba(255, 122, 0, 0.04);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  `;

  private _togglePlay() {
    playbackService.togglePlay();
  }

  private _toggleAutoplay() {
    this.autoplay = !this.autoplay;
  }

  private _handleSeek(e: MouseEvent) {
    const track = e.currentTarget as HTMLElement;
    const rect = track.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    playbackService.seek(percent * (this.playback.duration || 1));
  }

  private _handleQueuePlay(item: any) {
    const showPayload: RadioShow = {
      id: item.id,
      title: item.title,
      description: `Queue Video Stream hosted by ${item.host}`,
      startTime: '00:00',
      endTime: item.duration,
      imageUrl: item.imageUrl,
      audioUrl: item.audioUrl,
      mediaType: 'audio',
      isLive: false
    };
    playbackService.play(showPayload);
  }

  private _openSchedule() {
    this.dispatchEvent(new CustomEvent('open-schedule', { bubbles: true, composed: true }));
  }

  updated(changedProperties: Map<string, any>) {
    super.updated(changedProperties);

    if (changedProperties.has('show')) {
      // Clear sharing states on show change
      this.uploadProgress = 0;
      this.isUploading = false;
      this.uploadError = '';
      this.generatedLink = '';

      if (this.show?.isShared && this.show.expiresAt) {
        this._startCountdown(this.show.expiresAt);
      } else {
        if (this._countdownInterval) {
          clearInterval(this._countdownInterval);
          this._countdownInterval = null;
        }
        this.timeRemaining = '';
      }
    }

    if (this.show?.mediaType === 'video') {
      if (!this._player) {
        setTimeout(() => {
          const videoEl = this.shadowRoot?.querySelector('video');
          if (videoEl) {
            this._player = videojs(videoEl, {
              controls: false,
              autoplay: false,
              fill: true,
              sources: [{
                src: this.show?.audioUrl || '',
                type: 'video/mp4'
              }]
            }, () => {
              const techEl = this._player?.tech(true)?.el() as HTMLMediaElement;
              this._player?.on('click', () => this._togglePlay());
              playbackService.registerExternalMedia(techEl);
            });
          }
        }, 0);
      } else {
        const currentSrc = this._player.src();
        if (currentSrc !== this.show.audioUrl) {
          this._player.src({ src: this.show.audioUrl || '', type: 'video/mp4' });
        }
      }
    } else {
      if (this._player) {
        this._player.dispose();
        this._player = null;
      }
    }
  }

  private _startCountdown(expiresAt: number) {
    if (this._countdownInterval) clearInterval(this._countdownInterval);

    const updateTimer = () => {
      const msLeft = expiresAt - Date.now();
      if (msLeft <= 0) {
        this.timeRemaining = 'Expired';
        clearInterval(this._countdownInterval);
        this._countdownInterval = null;
        return;
      }

      const mins = Math.floor(msLeft / 60000);
      const secs = Math.floor((msLeft % 60000) / 1000);
      this.timeRemaining = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    updateTimer();
    this._countdownInterval = setInterval(updateTimer, 1000);
  }

  private async _handleShareOnline() {
    if (!this.show || !this.show.file) return;

    this.isUploading = true;
    this.uploadProgress = 0;
    this.uploadError = '';
    this.generatedLink = '';

    try {
      const { uploadSharedTrack } = await import('../services/api');
      const track = await uploadSharedTrack(
        this.show.file,
        this.show.title,
        this.show.mediaType || 'audio',
        (progress) => {
          this.uploadProgress = Math.round(progress);
        }
      );

      const shareUrl = `${window.location.origin}${window.location.pathname}?shared=${track.id}`;
      this.generatedLink = shareUrl;

      // Sync player state with newly uploaded online url
      this.show = {
        ...this.show,
        id: 'shared_' + track.id,
        isLocal: false,
        isShared: true,
        shareId: track.id,
        expiresAt: track.expiresAt,
        audioUrl: track.downloadUrl
      };

      // Play direct online URL using the playback service
      playbackService.play(this.show);

      this._startCountdown(track.expiresAt);

      this.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Shared successfully! Copy the link to share.', type: 'success' },
        bubbles: true,
        composed: true
      }));

    } catch (err: any) {
      console.error('Share upload failed:', err);
      this.uploadError = err.message || 'Failed to upload file.';
      this.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Upload failed: ' + this.uploadError, type: 'error' },
        bubbles: true,
        composed: true
      }));
    } finally {
      this.isUploading = false;
    }
  }

  private _copyLink() {
    if (!this.generatedLink && this.show?.shareId) {
      this.generatedLink = `${window.location.origin}${window.location.pathname}?shared=${this.show.shareId}`;
    }
    if (!this.generatedLink) return;

    navigator.clipboard.writeText(this.generatedLink).then(() => {
      this.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Link copied to clipboard!', type: 'success' },
        bubbles: true,
        composed: true
      }));
    }).catch(err => {
      console.error('Failed to copy link:', err);
      this.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Failed to copy link to clipboard.', type: 'error' },
        bubbles: true,
        composed: true
      }));
    });
  }

  private _nativeShare() {
    if (!this.generatedLink && this.show?.shareId) {
      this.generatedLink = `${window.location.origin}${window.location.pathname}?shared=${this.show.shareId}`;
    }
    if (!this.generatedLink) return;

    if (navigator.share) {
      navigator.share({
        title: this.show?.title || 'Shared media',
        text: `Listen to "${this.show?.title}" on Motsamai!`,
        url: this.generatedLink
      }).catch(err => console.log('Share canceled/failed', err));
    } else {
      this._copyLink();
    }
  }

  private _toggleLike() {
    this.isLiked = !this.isLiked;
    this.dispatchEvent(new CustomEvent('show-toast', {
      detail: { 
        message: this.isLiked ? 'Added to your Liked Shows.' : 'Removed from your Liked Shows.', 
        type: 'success' 
      },
      bubbles: true,
      composed: true
    }));
  }

  private _toggleSave() {
    this.isSaved = !this.isSaved;
    this.dispatchEvent(new CustomEvent('show-toast', {
      detail: { 
        message: this.isSaved ? 'Saved to Offline Library Collection.' : 'Removed from Offline Library.', 
        type: 'success' 
      },
      bubbles: true,
      composed: true
    }));
  }

  private _toggleSubscribe() {
    this.isSubscribed = !this.isSubscribed;
    this.dispatchEvent(new CustomEvent('show-toast', {
      detail: { 
        message: this.isSubscribed ? 'Subscribed to Motsamai Ministry broadcasts!' : 'Unsubscribed from Motsamai Ministry.', 
        type: 'success' 
      },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    if (!this.show) return html``;

    const progressPercent = this.playback.duration > 0 
      ? (this.playback.currentTime / this.playback.duration) * 100 
      : 0;

    return html`
      <div class="main-grid">
        
        <!-- Left player column -->
        <div class="player-column">
          
          <div class="player-hero-box">
            ${this.show.mediaType === 'video' ? html`
              <div class="video-js-wrapper">
                <video id="my-video" class="video-js vjs-default-skin vjs-fill" playsinline preload="auto"></video>
              </div>
            ` : html`
              <!-- Elegant audio default poster matching mockup -->
              <img class="hero-placeholder-img" src="${ifDefined(this.show.imageUrl)}" alt="${this.show.title}"/>
            `}

            <!-- Frosted UI Overlay -->
            <div class="video-overlay-ui">
              
              <!-- Progress Timeline Seek -->
              <div class="progress-bar-track" @click=${this._handleSeek}>
                <div class="progress-bar-fill" style="width: ${progressPercent}%;"></div>
                <div class="progress-bar-thumb" style="left: ${progressPercent}%;"></div>
              </div>

              <!-- Controls bar -->
              <div class="overlay-controls-tray">
                <div class="controls-group">
                  <button class="overlay-play-btn" @click=${this._togglePlay} aria-label="Play/Pause">
                    ${this.playback.isPlaying 
                      ? renderIcon(Pause, 'w-6 h-6 fill-current') 
                      : renderIcon(Play, 'w-6 h-6 fill-current translate-x-0.5')
                    }
                  </button>
                  
                  <span class="time-stamp">
                    ${this._formatTime(this.playback.currentTime)} / ${this._formatTime(this.playback.duration)}
                  </span>
                </div>

                <div class="controls-group">
                  <button class="overlay-util-btn" aria-label="Closed captions">
                    <span class="material-symbols-outlined">closed_caption</span>
                  </button>
                  <button class="overlay-util-btn" @click=${this._openSchedule} aria-label="Settings">
                    <span class="material-symbols-outlined">settings</span>
                  </button>
                  <button class="overlay-util-btn" aria-label="Fullscreen">
                    <span class="material-symbols-outlined">fullscreen</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

          <!-- Video Info Panel -->
          <div class="details-panel">
            <div class="panel-header-deck">
              <div>
                <h1 class="panel-title">${this.show.title}</h1>
                ${this.show.isLocal ? html`
                  <p class="panel-subtitle">Local Media • Ready to Share Online</p>
                ` : this.show.isShared ? html`
                  <p class="panel-subtitle">Shared Media • Active Cloud Preview</p>
                ` : html`
                  <p class="panel-subtitle">248K views • Premiered 2 days ago • <span style="color: var(--primary-container); font-weight:700;">#SpiritualJourney</span></p>
                `}
                
                <!-- Shared track expiration banner -->
                ${this.show.isShared && this.show.expiresAt ? html`
                  <div class="shared-banner">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span class="material-symbols-outlined" style="font-size: 18px; color: var(--primary-container);">hourglass_empty</span>
                      <span class="text-xs font-semibold text-on-surface-variant" style="font-size: 11px; font-weight: 600;">Shared Link Live Preview</span>
                    </div>
                    <div class="flex items-center gap-1.5" style="display: flex; align-items: center; background: #291d16; border: 1px solid rgba(255, 122, 0, 0.3); padding: 2px 8px; border-radius: var(--radius-full);">
                      <span style="font-size: 10px; font-weight: 700; color: var(--primary-container); font-family: var(--font-technical); text-transform: uppercase; tracking-wider: 0.05em;">Expires in: ${this.timeRemaining}</span>
                    </div>
                  </div>
                ` : ''}
              </div>

              <div class="action-badge-deck">
                <button class="action-badge" @click=${this._toggleLike} style="color: ${this.isLiked ? 'var(--primary-container)' : 'inherit'}; border-color: ${this.isLiked ? 'var(--primary-container)' : 'rgba(255,255,255,0.1)'};">
                  ${renderIcon(ThumbsUp, 'w-4 h-4')}
                  <span>${this.isLiked ? '2.5K' : '2.4K'}</span>
                </button>
                <button class="action-badge" @click=${this.show.isLocal ? this._handleShareOnline : this._nativeShare}>
                  <span class="material-symbols-outlined" style="font-size:16px;">share</span>
                  <span>${this.show.isLocal ? 'Share Online' : 'Share'}</span>
                </button>
                <button class="action-badge" @click=${this._toggleSave} style="color: ${this.isSaved ? 'var(--primary-container)' : 'inherit'}; border-color: ${this.isSaved ? 'var(--primary-container)' : 'rgba(255,255,255,0.1)'};">
                  ${renderIcon(Plus, 'w-4 h-4')}
                </button>
              </div>
            </div>

            <!-- Presenter Channel Details -->
            <div class="channel-row">
              <img class="channel-avatar" src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80" alt="Channel Avatar" />
              <div class="channel-info">
                <h3 class="channel-name">Motsamai Ministry</h3>
                <p class="channel-subs">${this.isSubscribed ? '1,200,001' : '1.2M'} Subscribers</p>
              </div>
              <button class="subscribe-btn" @click=${this._toggleSubscribe} style="background-color: ${this.isSubscribed ? 'transparent' : 'var(--on-surface)'}; color: ${this.isSubscribed ? 'var(--on-surface)' : 'var(--inverse-on-surface)'}; border: ${this.isSubscribed ? '1px solid var(--outline)' : 'none'};">
                ${this.isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>

            <!-- Glassmorphic share settings and upload box -->
            ${this.show.isLocal ? html`
              <div class="local-share-box animate-fade-in">
                ${!this.isUploading && !this.generatedLink ? html`
                  <!-- Ready to share state -->
                  <div style="display: flex; align-items: start; gap: 12px; text-align: left;">
                    <div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(255, 122, 0, 0.1); display: flex; align-items: center; justify-content: center; color: var(--primary-container); flex-shrink: 0;">
                      <span class="material-symbols-outlined" style="font-size: 20px;">cloud_upload</span>
                    </div>
                    <div style="flex-grow: 1;">
                      <h4 class="font-bold text-xs text-on-surface" style="font-size: 13px; font-weight: 700; margin: 0 0 2px 0;">Share Online (On the fly)</h4>
                      <p class="text-[11px] text-on-surface-variant" style="font-size: 11px; color: var(--on-surface-variant); margin: 0; line-height: 1.3;">Upload this track online to stream it. Stays online for exactly 1 hour for sharing.</p>
                    </div>
                  </div>
                  <button class="share-btn uppercase font-bold tracking-wider" @click=${this._handleShareOnline}>
                    <span class="material-symbols-outlined" style="font-size: 14px;">share</span>
                    Upload & Generate Share Link
                  </button>
                ` : ''}

                ${this.isUploading ? html`
                  <!-- Uploading state -->
                  <div style="display: flex; flex-direction: column; gap: 8px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px;">
                      <span style="font-weight: 700; color: var(--on-surface); display: flex; align-items: center; gap: 6px;">
                        <span class="material-symbols-outlined animate-spin" style="color: var(--primary-container); font-size: 16px;">sync</span>
                        Uploading to high-speed cloud...
                      </span>
                      <span style="font-family: var(--font-technical); color: var(--primary-container); font-weight: 700;">${this.uploadProgress}%</span>
                    </div>
                    <div class="progress-bar-track-upload">
                      <div class="progress-bar-fill-upload" style="width: ${this.uploadProgress}%;"></div>
                    </div>
                  </div>
                ` : ''}

                ${this.generatedLink ? html`
                  <!-- Uploaded successfully state -->
                  <div style="display: flex; flex-direction: column; gap: 12px;">
                    <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #b3f9af;">
                      <span class="material-symbols-outlined" style="font-size: 16px;">check_circle</span>
                      <span style="font-weight: 700;">Shared successfully! Link expires in 1 hour.</span>
                    </div>
                    <div style="display: flex; gap: 8px;">
                      <input class="link-input font-mono" type="text" readonly .value=${this.generatedLink} @click=${(e: Event) => (e.target as HTMLInputElement).select()}>
                      <button class="copy-btn" @click=${this._copyLink} aria-label="Copy Link">
                        <span class="material-symbols-outlined" style="font-size: 16px;">content_copy</span>
                      </button>
                      <button class="native-share-btn" @click=${this._nativeShare} aria-label="Native Share">
                        <span class="material-symbols-outlined" style="font-size: 16px;">share</span>
                      </button>
                    </div>
                  </div>
                ` : ''}

                ${this.uploadError ? html`
                  <!-- Error state -->
                  <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #f9afaf; margin-top: 4px;">
                    <span class="material-symbols-outlined" style="font-size: 16px;">error</span>
                    <span>${this.uploadError}</span>
                  </div>
                ` : ''}
              </div>
            ` : ''}

            ${this.show.isShared && this.show.shareId ? html`
              <div class="local-share-box animate-fade-in">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="material-symbols-outlined text-primary-container" style="color: var(--primary-container); font-size: 18px;">share</span>
                  <span style="font-size: 12px; font-weight: 700; color: var(--on-surface);">This is a shared track</span>
                </div>
                <div style="display: flex; gap: 8px; margin-top: 4px;">
                  <input class="link-input font-mono" type="text" readonly .value=${`${window.location.origin}${window.location.pathname}?shared=${this.show.shareId}`} @click=${(e: Event) => (e.target as HTMLInputElement).select()}>
                  <button class="copy-btn" @click=${this._copyLink} aria-label="Copy Link">
                    <span class="material-symbols-outlined" style="font-size: 16px;">content_copy</span>
                  </button>
                  <button class="native-share-btn" @click=${this._nativeShare} aria-label="Native Share">
                    <span class="material-symbols-outlined" style="font-size: 16px;">share</span>
                  </button>
                </div>
              </div>
            ` : ''}
          </div>

        </div>

        <!-- Right Next Up autoplay sidebar queue (Frosted glass panel matching mockup) -->
        <div class="queue-column">
          <div class="glass-panel queue-panel p-6 rounded-xl">
            
            <div class="queue-header">
              <h3 class="queue-title">Next Up</h3>
              <div class="autoplay-toggle-box">
                <span class="autoplay-txt">Autoplay</span>
                <div class="toggle-switch ${this.autoplay ? 'active' : ''}" @click=${this._toggleAutoplay}>
                  <div class="toggle-thumb"></div>
                </div>
              </div>
            </div>

            <div class="queue-list custom-scrollbar">
              ${this.queueItems.map(item => html`
                <div class="queue-item" @click=${() => this._handleQueuePlay(item)}>
                  <div class="queue-thumbnail">
                    <img class="queue-img" src="${item.imageUrl}" alt="${item.title}" />
                    <span class="queue-duration">${item.duration}</span>
                  </div>
                  <div class="queue-details">
                    <h4 class="queue-item-title">${item.title}</h4>
                    <p class="queue-item-meta">${item.host}</p>
                    <p class="queue-item-views">${item.views}</p>
                  </div>
                </div>
              `)}
            </div>

            <button class="view-playlist-btn" @click=${this._openSchedule}>
              <span class="material-symbols-outlined text-sm">expand_more</span>
              View Full Playlist
            </button>

          </div>
        </div>

      </div>
    `;
  }

  private _formatTime(sec: number): string {
    if (!isFinite(sec) || sec <= 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
}
