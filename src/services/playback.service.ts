import { RadioShow } from '../types';
import { recordProgress } from '../platform/library';
import { savePlaybackState, clearPlaybackState } from '../utils/db';

export interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  speed: number;
  show: RadioShow | null;
}

export type PlaybackCallback = (state: PlaybackState) => void;

class PlaybackService extends EventTarget {
  private audio = new Audio();
  /** A video element on screen. While present it replaces `audio` as the active media. */
  private external: HTMLMediaElement | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private wired = new WeakSet<HTMLMediaElement>();
  private lastSaved = 0;

  private currentShow: RadioShow | null = null;
  private isPlaying = false;
  private currentTime = 0;
  private duration = 0;
  private volume = 1;
  private speed = 1;

  private subscribers: Set<PlaybackCallback> = new Set();

  constructor() {
    super();
    this._listen(this.audio);
  }

  private get media(): HTMLMediaElement {
    return this.external ?? this.audio;
  }

  private _listen(el: HTMLMediaElement) {
    const on = (type: string, fn: () => void) =>
      el.addEventListener(type, () => {
        if (el === this.media) fn();
      });
    on('play', () => {
      this.isPlaying = true;
      this.audioContext?.resume();
      this._mediaSession();
      this._notify();
    });
    on('pause', () => {
      this.isPlaying = false;
      this._saveProgress(true);
      this._notify();
    });
    on('timeupdate', () => {
      this.currentTime = el.currentTime;
      this._notify();
      this._saveProgress();
    });
    const length = () => {
      this.duration = el.duration;
      this._notify();
    };
    on('durationchange', length);
    on('loadedmetadata', length);
    on('ended', () => {
      this.isPlaying = false;
      this.currentTime = 0;
      this._notify();
      this.dispatchEvent(new CustomEvent('ended', { detail: { id: this.currentShow?.id } }));
      clearPlaybackState();
    });
    on('error', () => {
      if (!el.getAttribute('src')) return;
      this.isPlaying = false;
      this._notify();
      this.dispatchEvent(new CustomEvent('media-error'));
    });
  }

  /** Only called when a visualiser asks, since routing cross-origin audio through Web Audio mutes it. */
  private _initAudioContext() {
    try {
      if (!this.audioContext) {
        this.audioContext = new AudioContext();
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.connect(this.audioContext.destination);
      }
      const el = this.media;
      const url = new URL(el.currentSrc || el.src || location.href);
      const sameOrigin = url.protocol === 'blob:' || url.origin === location.origin;
      if (sameOrigin && !this.wired.has(el)) {
        this.audioContext.createMediaElementSource(el).connect(this.analyser!);
        this.wired.add(el);
      }
      this.audioContext.resume();
    } catch (e) {
      console.warn('AudioContext failed to initialize', e);
    }
  }

  /** Lock-screen and headset controls. */
  private _mediaSession() {
    if (!('mediaSession' in navigator) || !this.currentShow) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: this.currentShow.title,
      artist: this.currentShow.presenters || 'Motsamai',
    });
    navigator.mediaSession.setActionHandler('play', () => this.togglePlay());
    navigator.mediaSession.setActionHandler('pause', () => this.pause());
    navigator.mediaSession.setActionHandler('seekbackward', () => this.skip(-15));
    navigator.mediaSession.setActionHandler('seekforward', () => this.skip(15));
  }

  private _notify() {
    const state: PlaybackState = {
      isPlaying: this.isPlaying,
      currentTime: this.currentTime,
      duration: this.duration || 0,
      volume: this.volume,
      speed: this.speed,
      show: this.currentShow,
    };

    this.subscribers.forEach(cb => cb(state));
    this.dispatchEvent(new CustomEvent('state-change', { detail: state }));
  }

  private _saveProgress(force = false) {
    const now = Date.now();
    if (!force && now - this.lastSaved < 5000) return;
    if (this.currentShow && !this.currentShow.isLive && this.currentTime > 0) {
      this.lastSaved = now;
      recordProgress(this.currentShow.id, this.currentTime, this.duration);
      savePlaybackState({
        currentTime: this.currentTime,
        show: this.currentShow,
      }).catch(err => console.error('PlaybackService: Failed to save playback state', err));
    }
  }

  // --- Public API ---

  public subscribe(callback: PlaybackCallback): () => void {
    this.subscribers.add(callback);
    // Send immediate initial state
    callback({
      isPlaying: this.isPlaying,
      currentTime: this.currentTime,
      duration: this.duration || 0,
      volume: this.volume,
      speed: this.speed,
      show: this.currentShow,
    });
    return () => this.subscribers.delete(callback);
  }

  public getAnalyser(): AnalyserNode | null {
    this._initAudioContext();
    return this.analyser;
  }

  /** Make a show current without starting it. */
  public load(show: RadioShow) {
    if (!show.audioUrl) return;
    const same = this.currentShow?.id === show.id && this.currentShow.audioUrl === show.audioUrl && this.media.hasAttribute('src');
    this.currentShow = show;
    if (!same) {
      this.currentTime = 0;
      this.duration = 0;
      this.isPlaying = false;
      this.media.src = show.audioUrl;
      this.media.load();
    }
    this.media.playbackRate = this.speed;
    this.media.volume = this.volume;
    this._notify();
  }

  /** Make a show current when something else, such as video.js, loads the media. */
  public adopt(show: RadioShow) {
    this.currentShow = show;
    this.currentTime = this.duration = 0;
    this.media.play().catch(() => this._notify());
    this._notify();
  }

  public play(show: RadioShow) {
    if (!show.audioUrl) return;
    this.load(show);
    this.media.play().catch(e => {
      if (e.name !== 'AbortError') console.warn('Playback failed to start', e);
    });
  }

  public pause() {
    this.media.pause();
    this.isPlaying = false;
    this._notify();
  }

  public togglePlay() {
    if (!this.currentShow) return;
    if (this.isPlaying) this.pause();
    else this.media.play().catch(e => console.warn('Play toggle blocked', e));
  }

  /** Stop and clear the player. */
  public stop() {
    this.pause();
    this.media.removeAttribute('src');
    this.media.load();
    this.currentShow = null;
    this.currentTime = this.duration = 0;
    this._notify();
  }

  public seek(time: number) {
    if (!isFinite(time)) return;
    const el = this.media;
    const go = () => { el.currentTime = time; };
    if (el.readyState >= 1) go();
    else el.addEventListener('loadedmetadata', go, { once: true });
    this.currentTime = time;
    this._notify();
  }

  public skip(seconds: number) {
    const newTime = Math.max(0, Math.min(this.duration || Infinity, this.currentTime + seconds));
    this.seek(newTime);
  }

  public setVolume(vol: number) {
    const safeVol = Math.max(0, Math.min(1, vol));
    this.media.volume = safeVol;
    this.volume = safeVol;
    this._notify();
  }

  public setSpeed(speed: number) {
    this.media.playbackRate = speed;
    this.speed = speed;
    this._notify();
  }

  public getState(): PlaybackState {
    return {
      isPlaying: this.isPlaying,
      currentTime: this.currentTime,
      duration: this.duration || 0,
      volume: this.volume,
      speed: this.speed,
      show: this.currentShow,
    };
  }

  /** Hand control to an on-screen video element, so every player UI drives it. */
  public registerExternalMedia(el: HTMLMediaElement) {
    if (el === this.external) return;
    this.audio.pause();
    if (!this._known.has(el)) {
      this._listen(el);
      this._known.add(el);
    }
    this.external = el;
    this.isPlaying = !el.paused;
    el.volume = this.volume;
    el.playbackRate = this.speed;
    this._notify();
  }
  private _known = new WeakSet<HTMLMediaElement>();

  /**
   * The video left the screen. If it was playing, carry on as sound only, from the same
   * moment, so people can browse without losing the programme.
   */
  public releaseExternalMedia(el: HTMLMediaElement) {
    if (this.external !== el) return;
    const wasPlaying = this.isPlaying;
    const at = el.currentTime;
    const src = el.currentSrc || el.src;
    this.external = null;
    el.pause();
    if (!this.currentShow || !src) return;
    this.audio.src = src;
    this.audio.volume = this.volume;
    this.audio.playbackRate = this.speed;
    this.isPlaying = false;
    this.seek(at);
    if (wasPlaying) this.audio.play().catch(() => this._notify());
  }
}

export const playbackService = new PlaybackService();
