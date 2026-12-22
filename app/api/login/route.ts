import { NextRequest, NextResponse } from "next/server";

import { AUTH_COOKIE, buildSessionToken } from "@/app/utils/session";

export const runtime = "edge";

const SESSION_SECONDS = 60 * 60 * 24 * 30;

function safeEqual(a: string, b: string) {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const password = typeof body?.password === "string" ? body.password : "";

  const expectedPassword = process.env.LOGIN_PASSWORD ?? "";
  const secret = process.env.LOGIN_SECRET ?? "";

  if (!expectedPassword || !secret || !safeEqual(password, expectedPassword)) {
    return NextResponse.json({ error: "Mot de passe incorrect" }, { status: 401 });
  }

  const token = await buildSessionToken(secret);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return res;
}
