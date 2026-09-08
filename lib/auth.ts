import type { Lang } from "./types";

const TOKEN_KEY = "meezan_token";
const USER_KEY = "meezan_user";

export interface StoredUser {
  username: string;
  role: string;
  language: Lang;
}

export function saveAuth(token: string, user: StoredUser) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  // meezan_lang is the single source of truth the LanguageProvider reads;
  // keep it in sync with what was actually returned by the login response
  // (the server's authoritative record of the session's language), not
  // just whatever the login form's UI happened to be showing.
  sessionStorage.setItem("meezan_lang", user.language);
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
  // Deliberately NOT clearing meezan_lang here -- logging out returns the
  // user to the login page, which is allowed to remember the last-chosen
  // language as a convenience default for the next login, without that
  // being treated as an active authenticated session's language.
}

export function isLoggedIn(): boolean {
  return getToken() !== null;
}
