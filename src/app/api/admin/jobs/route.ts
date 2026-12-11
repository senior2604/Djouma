import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function GET() {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName)?.value, process.env.DJOUMMA_ADMIN_SESSION_SECRET)) {
    return NextResponse.json({ error: "Connexion administrateur requise." }, { status: 401 });
  }
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("jobs")
    .select("id,title,slug,sector,city,contract_type,salary_min,salary_max,salary_type,stage_stipend,pack_type,status,rejection_reason,created_at,published_at,expires_at,companies(name,status)")
    .order("created_at", { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: "Impossible de charger les offres." }, { status: 503 });
  const jobs = (data ?? []).map((row) => {
    const company = Array.isArray(row.companies) ? row.companies[0] : row.companies;
    return { id: row.id, title: row.title, slug: row.slug, company: company?.name ?? "Entreprise", companyStatus: company?.status ?? "to_verify", sector: row.sector, city: row.city, contract: row.contract_type, salaryMin: row.stage_stipend ?? row.salary_min ?? 0, salaryMax: row.salary_max ?? row.salary_min ?? row.stage_stipend ?? 0, salaryBasis: (row.salary_type ?? "net").toUpperCase(), pack: row.pack_type, status: row.status, rejectionReason: row.rejection_reason, createdAt: row.created_at, publishedAt: row.published_at, expiresAt: row.expires_at };
  });
  return NextResponse.json({ jobs });
}
