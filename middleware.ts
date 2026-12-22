import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE = "nc_auth";

async function hmacHex(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Everything is private except the login screen itself and the static assets
// that carry no secret. Without a valid signed cookie, nothing is served.
export const config = {
  matcher: [
    "/((?!login|api/login|_next/static|_next/image|favicon.ico|manifest.json|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|css|js|woff|woff2|ttf|txt|xml)$).*)",
  ],
};

export async function middleware(req: NextRequest) {
  const secret = process.env.LOGIN_SECRET ?? "";
  const token = req.cookies.get(AUTH_COOKIE)?.value ?? "";

  if (secret && token) {
    const expected = await hmacHex("granted", secret);
    if (token === expected) {
      return NextResponse.next();
    }
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  return NextResponse.redirect(loginUrl);
}
