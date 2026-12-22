import { NextRequest } from "next/server";

export const AUTH_COOKIE = "nc_auth";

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

export async function buildSessionToken(secret: string) {
  return hmacHex("granted", secret);
}

// A request is allowed only if it carries a cookie equal to the HMAC of the
// shared secret. Without LOGIN_SECRET, nothing is allowed (fail closed).
export async function hasValidSession(req: NextRequest) {
  const secret = process.env.LOGIN_SECRET ?? "";
  const token = req.cookies.get(AUTH_COOKIE)?.value ?? "";
  if (!secret || !token) return false;
  const expected = await buildSessionToken(secret);
  return token === expected;
}

export function guardResponse() {
  return { error: true, msg: "unauthorized" } as const;
}
