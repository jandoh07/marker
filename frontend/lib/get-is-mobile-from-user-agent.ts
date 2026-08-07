import { headers } from "next/headers";

// Deliberately excludes iPad-style tablets — treat tablets as "desktop"
// layout by default, since the sidebar reads fine at tablet widths and
// only phone-sized screens need the bottom-tab treatment. The client-side
// matchMedia check in use-mobile.ts will correct this on resize either way,
// this is only responsible for the very first guess before JS runs.
const MOBILE_UA_PATTERN = /Android|iPhone|iPod|Opera Mini|IEMobile|WPDesktop/i;

export async function getIsMobileFromUserAgent(): Promise<boolean> {
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") || "";
  return MOBILE_UA_PATTERN.test(userAgent);
}
