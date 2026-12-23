/**
 * Motsamai domain model.
 * Every module, the back office and any future backend speak these types.
 */

/** Bilingual copy. Sesotho uses Lesotho orthography. */
export interface LText {
  en: string;
  st?: string;
}

export type ModuleId = string;

export type ContentKind =
  | 'article' | 'video' | 'audio' | 'live-tv' | 'live-radio' | 'lesson' | 'recipe';

/** Where a piece of content came from. */
export type SourceType = 'newsroom' | 'radio-partner' | 'creator' | 'school' | 'community';

export interface SourceRef {
  type: SourceType;
  id: string;
  name: string;
}

/**
 * Geographic availability. Codes are ISO 3166: `LS`, `ZA`, or a district such as `LS-A`.
 * A country code covers all of its districts. `block` wins over `allow`.
 */
export interface GeoPolicy {
  allow?: string[];
  block?: string[];
}

export interface Rights {
  owner: string;
  /** True when Motsamai is the only platform licensed to carry this edition. */
  exclusive?: boolean;
  /** Whether the audience may save a copy for offline use. */
  offline?: boolean;
  /** Epoch ms. The item is hidden from the audience outside this window. */
  opensAt?: number;
  closesAt?: number;
}

export interface Watermark {
  /** Motsamai whistle ident before playback. */
  sound?: boolean;
  /** On-screen bug and session code. */
  visual?: boolean;
}

export type WorkflowStatus = 'draft' | 'in-review' | 'published' | 'archived';

export interface IntegrityRecord {
  algorithm: 'SHA-256/chunked';
  chunkSize: number;
  chunks: number;
  /** Hash over the ordered chunk hashes. */
  root: string;
  bytes: number;
}

export interface ContentItem {
  id: string;
  module: ModuleId;
  kind: ContentKind;
  title: LText;
  summary: LText;
  category: string;
  tags?: string[];
  series?: string;
  episode?: number;
  /** Seconds. */
  duration?: number;
  publishedAt: number;
  source: SourceRef;
  media?: { src: string; type?: string };
  /** Optional photograph. Without one, artwork is generated from the id. */
  image?: string;
  geo?: GeoPolicy;
  rights: Rights;
  watermark?: Watermark;
  integrity?: IntegrityRecord;
  guidance?: LText;
  language?: 'st' | 'en' | 'st-en';
  body?: LText[];
  status: WorkflowStatus;
  featured?: number;
  /** Preview copy that must be replaced before launch. */
  placeholder?: boolean;
}

export const tx = (text: LText | undefined, lang: 'en' | 'st'): string =>
  !text ? '' : (lang === 'st' && text.st) || text.en;
