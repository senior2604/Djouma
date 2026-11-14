import { createHmac, timingSafeEqual } from "node:crypto";

const cookieName = "djoumma_admin_demo";
const maxAgeSeconds = 60 * 60 * 8;
function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}
export function createAdminSession(email: string, secret: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + maxAgeSeconds;
  const payload = `${email}|${expiresAt}`;
  return { name: cookieName, value: `${Buffer.from(payload).toString("base64url")}.${signature(payload, secret)}`, maxAge: maxAgeSeconds };
}
export function verifyAdminSession(value: string | undefined, secret: string | undefined) {
  if (!value || !secret) return false;
  const [encoded, supplied] = value.split(".");
  if (!encoded || !supplied) return false;
  try {
    const payload = Buffer.from(encoded, "base64url").toString();
    const expected = signature(payload, secret);
    const suppliedBuffer = Buffer.from(supplied);
    const expectedBuffer = Buffer.from(expected);
    if (suppliedBuffer.length !== expectedBuffer.length || !timingSafeEqual(suppliedBuffer, expectedBuffer)) return false;
    const [email, expires] = payload.split("|");
    return email === process.env.DJOUMMA_ADMIN_EMAIL && Number(expires) > Math.floor(Date.now() / 1000);
  } catch { return false; }
}
export const adminCookieName = cookieName;
