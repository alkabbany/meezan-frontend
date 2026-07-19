const TOKEN_KEY = "meezan_token";
const USER_KEY = "meezan_user";

export interface StoredUser {
  username: string;
  role: string;
}

// NOTE: sessionStorage, not localStorage -- deliberately scoped to the
// browser tab/session rather than persisting indefinitely, matching the
// backend's 8-hour token expiry (auth.py). A coach logging in once per
// session is an acceptable tradeoff for not needing a refresh-token flow.
export function saveAuth(token: string, user: StoredUser) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(TOKEN_KEY);
}

export function getUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearAuth() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function isLoggedIn(): boolean {
  return getToken() !== null;
}
