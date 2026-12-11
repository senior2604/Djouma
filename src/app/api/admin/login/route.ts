import { NextResponse } from "next/server";
import { adminCookieName, createAdminSession } from "@/lib/admin-session";
import { isValidAdminTotpSecret, verifyAdminTotp } from "@/lib/admin-totp";

export async function POST(request: Request) {
  const { email, password, otp } = await request.json().catch(() => ({}));
  const expectedEmail = process.env.DJOUMMA_ADMIN_EMAIL;
  const expectedPassword = process.env.DJOUMMA_ADMIN_PASSWORD;
  const secret = process.env.DJOUMMA_ADMIN_SESSION_SECRET;
  const totpSecret = process.env.DJOUMMA_ADMIN_TOTP_SECRET;
  if (!expectedEmail || !expectedPassword || !secret) {
    return NextResponse.json({ error: "Le compte administrateur local n’est pas configuré." }, { status: 503 });
  }
  if ((process.env.NODE_ENV === "production" || totpSecret) && !isValidAdminTotpSecret(totpSecret)) {
    return NextResponse.json({ error: "La double authentification de l’administrateur n’est pas configurée correctement." }, { status: 503 });
  }
  if (typeof email !== "string" || typeof password !== "string" || email.toLowerCase() !== expectedEmail.toLowerCase() || password !== expectedPassword) {
    return NextResponse.json({ error: "Adresse e-mail ou mot de passe incorrect." }, { status: 401 });
  }
  if (totpSecret && !verifyAdminTotp(otp, totpSecret)) {
    return NextResponse.json({ error: "Code de vérification incorrect ou expiré." }, { status: 401 });
  }
  const session = createAdminSession(expectedEmail, secret);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(session.name, session.value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: session.maxAge });
  return response;
}
