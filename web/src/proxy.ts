import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Light routing only. There is no auth gate — the workspace is a local,
 * single-user app. The landing page owns "/"; the app lives under /notebook
 * and /settings, which are rendered directly.
 */
export function proxy(request: NextRequest) {
  void request;
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
