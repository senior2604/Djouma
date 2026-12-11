import { randomBytes } from "node:crypto";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const bytes = randomBytes(20);
let bits = 0;
let buffer = 0;
let secret = "";

for (const byte of bytes) {
  buffer = (buffer << 8) | byte;
  bits += 8;
  while (bits >= 5) {
    bits -= 5;
    secret += alphabet[(buffer >>> bits) & 31];
  }
}
if (bits > 0) secret += alphabet[(buffer << (5 - bits)) & 31];

const account = process.env.DJOUMMA_ADMIN_EMAIL || "admin@djoumma.tg";
const label = encodeURIComponent(`DJOUMMA:${account}`);
const issuer = encodeURIComponent("DJOUMMA");
const uri = `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;

console.log("Secret à enregistrer dans le gestionnaire de secrets sous DJOUMMA_ADMIN_TOTP_SECRET :");
console.log(secret);
console.log("URI à importer dans une application compatible (ne pas partager) :");
console.log(uri);
console.log("Conservez le secret et un code de secours dans un endroit sûr. Ne les ajoutez pas au dépôt Git.");
