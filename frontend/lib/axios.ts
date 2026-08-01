import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    const rootDomain =
      process.env.NEXT_PUBLIC_ROOT_DOMAIN?.split(":")[0] || "localhost";

    const currentHost = hostname
      .replace(`.${rootDomain}`, "")
      .replace(`${rootDomain}`, "");

    if (currentHost && currentHost !== "www") {
      config.headers["x-tenant-subdomain"] = currentHost;
    }
  }

  return config;
});
