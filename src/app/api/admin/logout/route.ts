import { NextResponse } from "next/server";
import { adminCookieName } from "@/lib/admin-session";
export async function POST(request: Request) {
  const response = NextResponse.redirect(new URL("/admin/connexion", request.url), 303);
  response.cookies.set(adminCookieName, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
