import { RadioShow } from '../types';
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
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;

  private currentShow: RadioShow | null = null;
  private isPlaying = false;
  private currentTime = 0;
  private duration = 0;
  private volume = 1;
  private speed = 1;

  private subscribers: Set<PlaybackCallback> = new Set();

  constructor() {
    super();
    this._attachAudioListeners();
  }

  private _attachAudioListeners() {
    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      this._initAudioContext();
      this._notify();
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this._notify();
    });

    this.audio.addEventListener('timeupdate', () => {
      this.currentTime = this.audio.currentTime;
      this._notify();
      this._saveProgress();
    });

    this.audio.addEventListener('durationchange', () => {
      this.duration = this.audio.duration;
      this._notify();
    });

    this.audio.addEventListener('loadedmetadata', () => {
      this.duration = this.audio.duration;
      this._notify();
    });

    this.audio.addEventListener('ended', () => {
      this.isPlaying = false;
      this.currentTime = 0;
      this._notify();
      clearPlaybackState();
    });
  }

  private _initAudioContext() {
    if (this.audioContext) {
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AudioContextClass();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;

      this.mediaSource = this.audioContext.createMediaElementSource(this.audio);
      this.mediaSource.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination);
    } catch (e) {
      console.warn('AudioContext failed to initialize', e);
    }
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

  private _saveProgress() {
    if (this.currentShow && !this.currentShow.isLive) {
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

  public play(show: RadioShow) {
    if (!show.audioUrl) return;

    const isSameShow = this.currentShow?.id === show.id && this.audio.src === show.audioUrl;
    this.currentShow = show;

    if (!isSameShow) {
      this.audio.src = show.audioUrl;
      this.audio.load();
      this.currentTime = 0;
      this.audio.playbackRate = this.speed;
      this.audio.volume = this.volume;
    }

    this.audio.play().catch(e => {
      if (e.name !== 'AbortError') console.warn('Playback failed to start', e);
    });
    this._notify();
  }

  public pause() {
    this.audio.pause();
    this.isPlaying = false;
    this._notify();
  }

  public togglePlay() {
    if (!this.currentShow) return;
    if (this.isPlaying) {
      this.pause();
    } else {
      this.audio.play().catch(e => console.warn('Play toggle blocked', e));
    }
  }

  public seek(time: number) {
    if (!isFinite(time)) return;
    this.audio.currentTime = time;
    this.currentTime = time;
    this._notify();
  }

  public skip(seconds: number) {
    const newTime = Math.max(0, Math.min(this.duration || Infinity, this.currentTime + seconds));
    this.seek(newTime);
  }

  public setVolume(vol: number) {
    const safeVol = Math.max(0, Math.min(1, vol));
    this.audio.volume = safeVol;
    this.volume = safeVol;
    this._notify();
  }

  public setSpeed(speed: number) {
    this.audio.playbackRate = speed;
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

  public registerExternalMedia(mediaEl: HTMLMediaElement) {
    this.pause();
    // Route visualizer
    if (this.audioContext && this.analyser) {
      try {
        const source = this.audioContext.createMediaElementSource(mediaEl);
        source.connect(this.analyser);
      } catch (e) {
        console.log('Video element already connected to audio node graph', e);
      }
    }
  }
}

export const playbackService = new PlaybackService();
