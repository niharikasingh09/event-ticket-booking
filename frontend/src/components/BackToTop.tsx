import { useEffect, useState } from 'react';

const SHOW_AFTER_PX = 600;

/** A floating button that appears once the page has been scrolled a long way. */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER_PX);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 right-6 z-40 flex size-12 items-center justify-center rounded-full bg-ink text-white shadow-lg hover:bg-brand"
    >
      <svg viewBox="0 0 20 20" className="size-5" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M10 15.5a.75.75 0 0 1-.75-.75V6.56L6.28 9.53a.75.75 0 0 1-1.06-1.06l4.25-4.25a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 1 1-1.06 1.06l-2.97-2.97v8.19a.75.75 0 0 1-.75.75z" clipRule="evenodd" />
      </svg>
    </button>
  );
}
