import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function GET() {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName)?.value, process.env.DJOUMMA_ADMIN_SESSION_SECRET)) return NextResponse.json({ error: "Connexion administrateur requise." }, { status: 401 });
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("companies").select("id,name,email,phone,website,rccm_nif,status,created_at,jobs(id)").order("created_at", { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: "Impossible de charger les entreprises." }, { status: 503 });
  const companies = (data ?? []).map((row) => ({ id: row.id, name: row.name, email: row.email, phone: row.phone, website: row.website, rccmNif: row.rccm_nif, status: row.status, createdAt: row.created_at, jobCount: Array.isArray(row.jobs) ? row.jobs.length : 0 }));
  return NextResponse.json({ companies });
}
