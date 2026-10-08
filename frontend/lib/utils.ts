import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatShortDate(iso: string | Date) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function formatDate(iso: string | Date) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function genId() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function buildTenantUrl(subdomain: string): string {
  const configuredRoot = process.env.NEXT_PUBLIC_ROOT_DOMAIN?.replace(/^www\./i, "");

  if (typeof window === "undefined") {
    const domain = configuredRoot || "markerlms.tech";
    return `https://${subdomain}.${domain}`;
  }

  const url = new URL(window.location.href);
  const cleanHost = (configuredRoot || url.host).replace(/^www\./i, "");
  url.host = `${subdomain}.${cleanHost}`;
  url.pathname = "";
  url.search = "";
  url.hash = "";
  return url.toString();
}
