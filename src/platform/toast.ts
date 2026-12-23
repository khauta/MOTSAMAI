export type ToastType = 'success' | 'error' | 'info';
export const toast = (message: string, type: ToastType = 'info') =>
  window.dispatchEvent(new CustomEvent('show-toast', { detail: { message, type } }));

export const share = async (title: string, url = location.href) => {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
    } catch {
      /* the visitor closed the share sheet */
    }
    return;
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`, '_blank', 'noopener');
};
