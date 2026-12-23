import type { ContentItem, ModuleId, ContentKind } from '../types';
import { availability } from '../region';
import { studioDb } from '../storage/local';
import { removeMedia } from '../storage';
import { seed } from './seed';

export interface Query {
  module?: ModuleId;
  kind?: ContentKind | ContentKind[];
  category?: string;
  series?: string;
  source?: string;
  exclusive?: boolean;
  limit?: number;
  exclude?: string;
}

/**
 * Where content comes from. This version merges the preview catalogue with work saved in
 * the Studio on this device. Swap `load`, `save` and `remove` for API calls later;
 * views only use the methods below.
 */
class ContentRepository {
  private items = new Map<string, ContentItem>(seed.map((i) => [i.id, i]));
  private studioIds = new Set<string>();
  private subs = new Set<() => void>();

  ready = this.load();

  private async load() {
    try {
      for (const item of await (await studioDb()).getAll('items')) {
        this.items.set(item.id, item);
        this.studioIds.add(item.id);
      }
      this.notify();
    } catch (e) {
      console.warn('Studio content could not be read on this device', e);
    }
  }

  private notify() {
    this.subs.forEach((s) => s());
  }

  subscribe(cb: () => void) {
    this.subs.add(cb);
    return () => void this.subs.delete(cb);
  }

  /** Audience view: published and inside its rights window. Regional locks stay visible, with a reason. */
  query(q: Query = {}): ContentItem[] {
    const kinds = q.kind && ([] as ContentKind[]).concat(q.kind);
    const list = [...this.items.values()].filter((i) => {
      if (i.status !== 'published') return false;
      const v = availability(i);
      if (!v.ok && v.reason !== 'region') return false;
      return (!q.module || i.module === q.module)
        && (!kinds || kinds.includes(i.kind))
        && (!q.category || i.category === q.category)
        && (!q.series || i.series === q.series)
        && (!q.source || i.source.id === q.source)
        && (q.exclusive === undefined || !!i.rights.exclusive === q.exclusive)
        && i.id !== q.exclude;
    });
    list.sort((a, b) => (a.featured ?? 99) - (b.featured ?? 99) || b.publishedAt - a.publishedAt);
    return q.limit ? list.slice(0, q.limit) : list;
  }

  get(id: string): ContentItem | undefined {
    return this.items.get(id);
  }

  /** Audience view of one item. Drafts and archived items do not resolve by URL. */
  published(id: string): ContentItem | undefined {
    const item = this.items.get(id);
    return item?.status === 'published' ? item : undefined;
  }

  /** Back-office view: every status, newest first. */
  all(): ContentItem[] {
    return [...this.items.values()].sort((a, b) => b.publishedAt - a.publishedAt);
  }

  isStudio(id: string) {
    return this.studioIds.has(id);
  }

  async save(item: ContentItem) {
    await (await studioDb()).put('items', item);
    this.items.set(item.id, item);
    this.studioIds.add(item.id);
    this.notify();
  }

  async remove(id: string) {
    const item = this.items.get(id);
    await (await studioDb()).delete('items', id);
    this.studioIds.delete(id);
    const original = seed.find((s) => s.id === id);
    if (original) this.items.set(id, original);
    else {
      this.items.delete(id);
      if (item?.media) await removeMedia(item.media.src);
    }
    this.notify();
  }

  search(text: string, limit = 20): ContentItem[] {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return this.query()
      .map((item) => {
        const title = `${item.title.en} ${item.title.st ?? ''}`.toLowerCase();
        const rest = `${item.summary.en} ${item.summary.st ?? ''} ${item.series ?? ''} ${item.source.name} ${item.category}`.toLowerCase();
        const score = words.reduce((s, w) => (title.includes(w) ? s + 3 : rest.includes(w) ? s + 1 : s - 99), 0);
        return { item, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((r) => r.item);
  }
}

export const content = new ContentRepository();
