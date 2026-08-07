import { headers } from "next/headers";

const MOBILE_UA_PATTERN = /Android|iPhone|iPod|Opera Mini|IEMobile|WPDesktop/i;

export async function isMobileServer(): Promise<boolean> {
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") || "";
  return MOBILE_UA_PATTERN.test(userAgent);
}
