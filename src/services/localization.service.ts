export type SupportedLanguage = 'en' | 'st';

export interface TranslationDictionary {
  brandName: string;
  liveRadio: string;
  schedule: string;
  podcasts: string;
  localPlayback: string;
  menu: string;
  live: string;
  local: string;
  onAir: string;
  nowPlaying: string;
  listenLive: string;
  pauseLive: string;
  upNext: string;
  start: string;
  close: string;
  searchPlaceholder: string;
  searchStart: string;
  searchNoResults: string;
  recentHistory: string;
  shareTitle: string;
  installTitle: string;
  installSubtitle: string;
  installDismiss: string;
  installConfirm: string;
  dismiss: string;
  resumePrompt: string;
  resumeConfirm: string;
  categories: string;
  all: string;
  life: string;
  spirituality: string;
  academic: string;
  noEpisodes: string;
  views: string;
}

const englishDictionary: TranslationDictionary = {
  brandName: "Motsamai",
  liveRadio: "📻 Live Radio",
  schedule: "📅 Schedule",
  podcasts: "🎙️ Podcasts",
  localPlayback: "📁 Local Playback",
  menu: "Menu",
  live: "LIVE",
  local: "LOCAL",
  onAir: "On Air",
  nowPlaying: "Now Playing",
  listenLive: "Listen Live",
  pauseLive: "Pause Live Radio",
  upNext: "Up Next",
  start: "Start",
  close: "Close",
  searchPlaceholder: "Search stations, shows, history...",
  searchStart: "Start typing to explore content, history, and live feeds.",
  searchNoResults: "No results found for",
  recentHistory: "Recently Played Local File",
  shareTitle: "Share via WhatsApp",
  installTitle: "Install Motsamai App",
  installSubtitle: "Get the full app experience! Install Motsamai on your home screen for quick access, full-screen playback, and offline capabilities.",
  installDismiss: "Not Now",
  installConfirm: "Install App",
  dismiss: "Dismiss",
  resumePrompt: "Would you like to resume playback from where you left off?",
  resumeConfirm: "Resume Playback",
  categories: "Categories",
  all: "All",
  life: "Life",
  spirituality: "Spirituality & Religion",
  academic: "Academic",
  noEpisodes: "No episodes available in this category yet.",
  views: "views"
};

const sesothoDictionary: TranslationDictionary = {
  brandName: "Mololi oa Motsamai",
  liveRadio: "📻 Seoa-moea se Phelang",
  schedule: "📅 Lenaneo la Tšebetso",
  podcasts: "🎙️ Lifaele tsa Boleng",
  localPlayback: "📁 Lipina tsa ka Hare",
  menu: "Lethathamo",
  live: "PHELANG",
  local: "HAE",
  onAir: "E Phelang Hona Joale",
  nowPlaying: "E Bapalang Joale",
  listenLive: "Mamela Hona Joale",
  pauseLive: "Emisa Seoa-moea",
  upNext: "E Hlahlamang",
  start: "Qala",
  close: "Koala",
  searchPlaceholder: "Batla liteishene, mananeo, nalane...",
  searchStart: "Qala ho ngola ho batla litaba kapa se bapalang.",
  searchNoResults: "Ha ho liphetho tse fumanoeng bakeng sa",
  recentHistory: "Nalane ea Lipina tsa ka Hare",
  shareTitle: "Arolelana ka WhatsApp",
  installTitle: "Kenya App ea Motsamai",
  installSubtitle: "Fumana thabo e tletseng! Kenya Motsamai skrineng sa hau bakeng sa phihlello e potlakileng, ho bapala ka skrini se tletseng, le tšebeliso ea ntle le marang-rang.",
  installDismiss: "E se e se joale",
  installConfirm: "Kenya App",
  dismiss: "Hana",
  resumePrompt: "Na u ka rata ho tsoela pele ho bapala moo u emisiteng teng?",
  resumeConfirm: "Tsoela Pele ho Bapala",
  categories: "Mekhahlelo",
  all: "Tsohle",
  life: "Bophelo",
  spirituality: "Moea le Bolumeli",
  academic: "Thuto le Lipalo",
  noEpisodes: "Ha ho mananeo a fumanehang sehlopheng sena hajoale.",
  views: "lipono"
};

class LocalizationService {
  private activeLanguage: SupportedLanguage = 'st'; // Default to Sesotho for Lesotho's lowest-educated demographic accessibility
  private subscribers: Set<(lang: SupportedLanguage, dict: TranslationDictionary) => void> = new Set();

  constructor() {
    const saved = localStorage.getItem('motsamai-lang') as SupportedLanguage;
    if (saved === 'en' || saved === 'st') {
      this.activeLanguage = saved;
    }
    document.documentElement.lang = this.activeLanguage;
  }

  public getLanguage(): SupportedLanguage {
    return this.activeLanguage;
  }

  public getDictionary(): TranslationDictionary {
    return this.activeLanguage === 'en' ? englishDictionary : sesothoDictionary;
  }

  public setLanguage(lang: SupportedLanguage) {
    if (lang !== 'en' && lang !== 'st') return;
    this.activeLanguage = lang;
    localStorage.setItem('motsamai-lang', lang);
    this._notify();
  }

  public subscribe(cb: (lang: SupportedLanguage, dict: TranslationDictionary) => void): () => void {
    this.subscribers.add(cb);
    cb(this.activeLanguage, this.getDictionary());
    return () => this.subscribers.delete(cb);
  }

  private _notify() {
    const dict = this.getDictionary();
    document.documentElement.lang = this.activeLanguage;
    this.subscribers.forEach(cb => cb(this.activeLanguage, dict));
  }
}

export const localizationService = new LocalizationService();
export const t = (key: keyof TranslationDictionary): string => {
  return localizationService.getDictionary()[key];
};
