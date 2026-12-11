import { createHmac, timingSafeEqual } from "node:crypto";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function decodeBase32(value: string) {
  const normalized = value.toUpperCase().replace(/[=\s-]/g, "");
  if (!normalized || /[^A-Z2-7]/.test(normalized)) return null;
  let bits = 0;
  let buffer = 0;
  const bytes: number[] = [];
  for (const character of normalized) {
    buffer = (buffer << 5) | alphabet.indexOf(character);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >>> bits) & 0xff);
    }
  }
  return Buffer.from(bytes);
}

export function isValidAdminTotpSecret(secret: string | undefined) {
  const key = secret ? decodeBase32(secret) : null;
  return Boolean(key && key.length >= 20);
}

function totpAt(key: Buffer, counter: number) {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", key).update(message).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = ((digest[offset] & 0x7f) << 24) | ((digest[offset + 1] & 0xff) << 16) | ((digest[offset + 2] & 0xff) << 8) | (digest[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, "0");
}

export function verifyAdminTotp(code: unknown, secret: string | undefined, now = Date.now()) {
  if (typeof code !== "string" || !/^\d{6}$/.test(code) || !isValidAdminTotpSecret(secret)) return false;
  const key = decodeBase32(secret!)!;
  const counter = Math.floor(now / 30_000);
  for (let drift = -1; drift <= 1; drift += 1) {
    const expected = Buffer.from(totpAt(key, counter + drift));
    const supplied = Buffer.from(code);
    if (timingSafeEqual(expected, supplied)) return true;
  }
  return false;
}
