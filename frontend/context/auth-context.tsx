"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  initializeSession,
  buildSessionFromToken,
  decodeJwtPayload,
} from "@/lib/auth-init";
import { api, refreshAccessToken } from "@/lib/axios";
import {
  clearAuthSession,
  setAuthSession,
  type AuthSession,
  type AuthUser,
} from "@/lib/auth-session";
import { Institution } from "@marker/shared";
import { useInstitution } from "@/hooks/use-institution";

const PROACTIVE_REFRESH_BUFFER_MS = 2 * 60 * 1000;

type AuthContextValue = {
  user: AuthUser | null;
  institution: Institution | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (session: AuthSession) => void;
  logout: () => Promise<void>;
};

const defaultAuthValue: AuthContextValue = {
  user: null,
  institution: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,
  setSession: () => {},
  logout: async () => {},
};

const AuthContext = createContext<AuthContextValue>(defaultAuthValue);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { data: institution } = useInstitution();

  useEffect(() => {
    let cancelled = false;

    initializeSession().then((restoredSession) => {
      if (!cancelled) {
        setSessionState(restoredSession);
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!session?.accessToken) return;

    const payload = decodeJwtPayload(session.accessToken);
    const msUntilExpiry = payload.exp * 1000 - Date.now();
    const delay = Math.max(0, msUntilExpiry - PROACTIVE_REFRESH_BUFFER_MS);

    const timerId = setTimeout(async () => {
      try {
        const newToken = await refreshAccessToken();
        const newSession = buildSessionFromToken(newToken, true);
        setSessionState(newSession);
      } catch {
        // Silent fail — the 401 interceptor in axios.ts will handle the next
        // failed API call as a fallback.
      }
    }, delay);

    return () => clearTimeout(timerId);
  }, [session?.accessToken]);

  const setSession = (nextSession: AuthSession) => {
    setAuthSession(nextSession);
    setSessionState(nextSession);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore — proceed with client-side cleanup regardless.
    } finally {
      clearAuthSession();
      setSessionState(null);
      router.push("/login");
    }
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      institution: institution ?? session?.institution ?? null,
      accessToken: session?.accessToken ?? null,
      isAuthenticated: Boolean(session),
      isLoading,
      setSession,
      logout,
    }),
    [session, institution, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
