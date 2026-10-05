import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import {
  clearAuthSession,
  getAccessToken,
  getAuthSession,
  setAuthSession,
} from "./auth-session";

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
});

let refreshPromise: Promise<string> | null = null;

async function forceLogout() {
  try {
    await refreshClient.post("/auth/logout");
  } catch {
    // Ignore — proceed with client-side cleanup regardless.
  }
  clearAuthSession();
  if (typeof window !== "undefined") {
    const pathname = window.location.pathname;
    if (!pathname.includes("/login")) {
      const redirect = encodeURIComponent(pathname + window.location.search);
      window.location.href = `/login?redirect=${redirect}`;
    }
  }
}

function getApiErrorMessage(error: AxiosError) {
  const responseData = error.response?.data as
    { error?: string; message?: string } | string | undefined;

  if (typeof responseData === "string") {
    return responseData;
  }

  return responseData?.error ?? responseData?.message ?? error.message;
}

function applyTenantSubdomainHeader(config: InternalAxiosRequestConfig) {
  if (typeof window === "undefined") {
    return config;
  }

  const hostname = window.location.hostname;
  const rootDomain =
    process.env.NEXT_PUBLIC_ROOT_DOMAIN?.split(":")[0] || "localhost";

  const currentHost = hostname
    .replace(`.${rootDomain}`, "")
    .replace(`${rootDomain}`, "");

  if (currentHost && currentHost !== "www") {
    config.headers["x-tenant-subdomain"] = currentHost;
  }

  return config;
}

export async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<{ message: string; accessToken: string }>("/auth/refresh")
      .then(({ data }) => {
        if (!data?.accessToken) {
          throw new Error("Refresh response did not include an access token");
        }

        const currentSession = getAuthSession();

        if (currentSession) {
          setAuthSession({
            ...currentSession,
            accessToken: data.accessToken,
          });
        }

        return data.accessToken;
      })
      .catch(async (err) => {
        if (
          axios.isAxiosError(err) &&
          (err.response?.status === 401 || err.response?.status === 403)
        ) {
          await forceLogout();
        }
        throw err;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

api.interceptors.request.use((config) => {
  applyTenantSubdomainHeader(config);

  const accessToken = getAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

refreshClient.interceptors.request.use((config) => {
  return applyTenantSubdomainHeader(config);
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 403) {
      const errorMessage = getApiErrorMessage(error);
      const isTenantMismatch =
        typeof errorMessage === "string" &&
        errorMessage.toLowerCase().includes("do not have access to this institution");

      if (isTenantMismatch) {
        await forceLogout();
      }

      error.message = errorMessage;
      return Promise.reject(error);
    }

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      error.message = getApiErrorMessage(error);
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url ?? "";
    if (
      requestUrl.includes("/auth/refresh") ||
      requestUrl.includes("/auth/login")
    ) {
      error.message = getApiErrorMessage(error);
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const accessToken = await refreshAccessToken();

      originalRequest.headers.Authorization = `Bearer ${accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      await forceLogout();

      return Promise.reject(
        refreshError instanceof Error
          ? refreshError
          : new Error("Session refresh failed."),
      );
    }
  },
);
