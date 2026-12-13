const KEY = 'ticketside.token';

/** The session token lives in localStorage so a refresh keeps the user signed in. */
export const tokenStorage = {
  get: (): string | null => localStorage.getItem(KEY),
  set: (token: string) => localStorage.setItem(KEY, token),
  clear: () => localStorage.removeItem(KEY),
};

/** Fired when the API says the session has expired so the app can sign the user out. */
export const SESSION_EXPIRED_EVENT = 'ticketside:session-expired';
