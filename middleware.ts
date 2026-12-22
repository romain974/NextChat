import { NextRequest, NextResponse } from "next/server";

import { hasValidSession } from "./app/utils/session";

// Nothing is served without a valid session cookie, except the login screen
// itself and static assets that carry no secret.
export const config = {
  matcher: [
    "/((?!login|api/login|_next/static|_next/image|favicon.ico|manifest.json|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|css|js|woff|woff2|ttf|txt|xml)$).*)",
  ],
};

export async function middleware(req: NextRequest) {
  if (await hasValidSession(req)) {
    return NextResponse.next();
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  return NextResponse.redirect(loginUrl);
}
