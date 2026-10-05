import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const config = {
  matcher: ["/((?!api|s3-proxy|_next/static|_next/image|favicon.ico|robots.txt).*)"],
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

  const isLoginPage = url.pathname === "/login";
  const sessionRole =
    req.cookies.get(`sessionRole_${currentHost}`)?.value ||
    req.cookies.get("sessionRole")?.value;

  if (!isLoginPage && !sessionRole) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirect", url.pathname + url.search);
    return NextResponse.redirect(loginUrl);
  }

  if (url.pathname === "/") {
    if (sessionRole === "ADMIN") {
      const redirectUrl = new URL(`/academic-terms`, req.url);
      return NextResponse.redirect(redirectUrl);
    } else if (sessionRole === "LECTURER" || sessionRole === "STUDENT") {
      const redirectUrl = new URL(`/courses`, req.url);
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.rewrite(
    new URL(`/tenant/${currentHost}${url.pathname}${url.search}`, req.url),
  );
}
