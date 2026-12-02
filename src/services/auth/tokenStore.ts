const ACCESS_TOKEN_KEY = 'evsafeinfra.access_token';

type UnauthorizedListener = () => void;
const listeners = new Set<UnauthorizedListener>();

export const tokenStore = {
  getAccessToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }
    try {
      return window.sessionStorage.getItem(ACCESS_TOKEN_KEY);
    } catch {
      return null;
    }
  },

  setAccessToken(token: string): void {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    } catch {
      // Ignore storage errors in restricted environments
    }
  },

  clearAccessToken(): void {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    } catch {
      // Ignore storage errors
    }
  },

  onUnauthorized(listener: UnauthorizedListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  notifyUnauthorized(): void {
    for (const listener of listeners) {
      listener();
    }
  },
};

