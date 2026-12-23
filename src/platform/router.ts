export interface Route {
  path: string;
  /** Path segments after the module, e.g. ['watch', 'abc']. */
  rest: string[];
  query: URLSearchParams;
}

type Listener = (route: Route) => void;

class Router {
  private listeners = new Set<Listener>();
  private scroll = new Map<string, number>();
  route = this.read();

  constructor() {
    history.scrollRestoration = 'manual';
    window.addEventListener('popstate', () => this.update(true));
    // Any same-origin link, inside any shadow root, becomes a client-side navigation.
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.composedPath().find((n): n is HTMLAnchorElement => n instanceof HTMLAnchorElement);
      if (!a || a.target || a.hasAttribute('download') || a.origin !== location.origin) return;
      if (a.getAttribute('href')?.startsWith('#')) return;
      e.preventDefault();
      this.go(a.pathname + a.search);
    });
  }

  private read(): Route {
    let path = '/';
    try {
      path = decodeURIComponent(location.pathname).replace(/\/+$/, '') || '/';
    } catch {
      /* malformed escape: treat as home */
    }
    return { path, rest: path.split('/').slice(2), query: new URLSearchParams(location.search) };
  }

  private update(restore = false) {
    this.route = this.read();
    this.listeners.forEach((l) => l(this.route));
    const y = restore ? this.scroll.get(location.pathname) ?? 0 : 0;
    requestAnimationFrame(() => window.scrollTo(0, y));
  }

  go(url: string) {
    this.scroll.set(location.pathname, window.scrollY);
    if (url !== location.pathname + location.search) history.pushState({}, '', url);
    this.update();
  }

  subscribe(l: Listener) {
    this.listeners.add(l);
    return () => void this.listeners.delete(l);
  }
}

export const router = new Router();
