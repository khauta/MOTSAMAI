/** Tiny observable value, optionally persisted to localStorage. */
export class Store<T> {
  private subs = new Set<(v: T) => void>();
  private current: T;

  constructor(initial: T, private key?: string) {
    this.current = initial;
    if (key) {
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null) {
          const saved = JSON.parse(raw);
          const isRecord = (v: unknown) => typeof v === 'object' && v !== null && !Array.isArray(v);
          this.current = isRecord(initial) && isRecord(saved) ? { ...initial, ...saved } : saved;
        }
      } catch {
        /* unreadable preference: keep the default */
      }
    }
  }

  get value() {
    return this.current;
  }

  set(next: T) {
    this.current = next;
    if (this.key) {
      try {
        localStorage.setItem(this.key, JSON.stringify(next));
      } catch {
        /* storage full or blocked: still works for this visit */
      }
    }
    this.subs.forEach((s) => s(next));
  }

  patch(part: Partial<T>) {
    this.set({ ...this.current, ...part });
  }

  subscribe(cb: (v: T) => void) {
    this.subs.add(cb);
    return () => void this.subs.delete(cb);
  }
}
