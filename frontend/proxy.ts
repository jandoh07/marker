import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt).*)"],
};

export function proxy(req: NextRequest) {
  const url = req.nextUrl;

  const hostname = req.headers.get("host") || "";

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";

  const currentHost = hostname
    .replace(`.${rootDomain}`, "")
    .replace(`${rootDomain}`, "");

  if (!currentHost || currentHost === "www") {
    return NextResponse.next();
  }

  return NextResponse.rewrite(
    new URL(`/tenant/${currentHost}${url.pathname}${url.search}`, req.url),
  );
}
