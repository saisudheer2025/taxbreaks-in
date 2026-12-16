import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  if (request.nextUrl.pathname.startsWith("/api/")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    if (request.nextUrl.pathname !== "/api/v1/updates") {
      response.headers.set("Cache-Control", "no-store");
    }
  }
  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};
