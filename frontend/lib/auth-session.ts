import type { User } from "@marker/shared";

export type AuthUser = User;

export type AuthSession = {
  accessToken: string;
  user: AuthUser;
};

let inMemorySession: AuthSession | null = null;

export function getAuthSession(): AuthSession | null {
  return inMemorySession;
}

export function getAccessToken(): string | null {
  return inMemorySession?.accessToken ?? null;
}

export function setAuthSession(session: AuthSession) {
  inMemorySession = session;
}

export function clearAuthSession() {
  inMemorySession = null;
}
