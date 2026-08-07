import { api, refreshAccessToken } from "./axios";
import {
  setAuthSession,
  type AuthSession,
  type AuthUser,
} from "./auth-session";
import { Institution } from "@marker/shared";

export async function initializeSession(): Promise<AuthSession | null> {
  try {
    const accessToken = await refreshAccessToken();

    const { data } = await api.get<{
      user: AuthUser;
      institution: Institution;
    }>("/auth/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!data?.user) {
      return null;
    }

    const session: AuthSession = {
      accessToken,
      user: data.user,
      institution: data.institution,
    };
    setAuthSession(session);

    return session;
  } catch {
    return null;
  }
}
