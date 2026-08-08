import { refreshAccessToken } from "./axios";
import {
  setAuthSession,
  type AuthSession,
  type AuthUser,
} from "./auth-session";
import type { Institution } from "@marker/shared";

export type AccessTokenPayload = {
  userId: string;
  role: AuthUser["role"];
  institutionId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  schoolId: string | null;
  institutionName: string;
  institutionLogo: string;
  exp: number;
};

export function decodeJwtPayload(token: string): AccessTokenPayload {
  const base64Url = token.split(".")[1];
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(atob(base64)) as AccessTokenPayload;
}

export function buildSessionFromToken(
  accessToken: string,
  persist = false,
): AuthSession {
  const payload = decodeJwtPayload(accessToken);

  const user: AuthUser = {
    id: payload.userId,
    role: payload.role,
    institutionId: payload.institutionId,
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: payload.email,
    schoolId: payload.schoolId,
    createdAt: "",
    updatedAt: "",
  };

  const institution: Institution = {
    id: payload.institutionId,
    name: payload.institutionName,
    subdomain: "",
    createdAt: "",
    updatedAt: "",
  };

  const session: AuthSession = { accessToken, user, institution };

  if (persist) {
    setAuthSession(session);
  }

  return session;
}

export async function initializeSession(): Promise<AuthSession | null> {
  try {
    const accessToken = await refreshAccessToken();
    return buildSessionFromToken(accessToken, true);
  } catch {
    return null;
  }
}
