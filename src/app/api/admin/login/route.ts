import { NextResponse } from "next/server";
import { adminCookieName, createAdminSession } from "@/lib/admin-session";

export async function POST(request: Request) {
  const { email, password } = await request.json().catch(() => ({}));
  const expectedEmail = process.env.DJOUMMA_ADMIN_EMAIL;
  const expectedPassword = process.env.DJOUMMA_ADMIN_PASSWORD;
  const secret = process.env.DJOUMMA_ADMIN_SESSION_SECRET;
  if (!expectedEmail || !expectedPassword || !secret) {
    return NextResponse.json({ error: "Le compte administrateur local n’est pas configuré." }, { status: 503 });
  }
  if (typeof email !== "string" || typeof password !== "string" || email.toLowerCase() !== expectedEmail.toLowerCase() || password !== expectedPassword) {
    return NextResponse.json({ error: "Adresse e-mail ou mot de passe incorrect." }, { status: 401 });
  }
  const session = createAdminSession(expectedEmail, secret);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(session.name, session.value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: session.maxAge });
  return response;
}
