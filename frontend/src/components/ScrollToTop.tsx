import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Moves to the top of the page on navigation, as a normal website would. */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
