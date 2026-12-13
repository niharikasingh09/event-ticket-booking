import { useEffect } from 'react';

const SITE = 'Ticketside';

/** Sets the browser tab title for the current page, e.g. "Rock Night | Ticketside". */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : `${SITE}: book live events across India`;
  }, [title]);
}
