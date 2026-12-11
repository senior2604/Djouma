import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export async function GET() {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName)?.value, process.env.DJOUMMA_ADMIN_SESSION_SECRET)) return NextResponse.json({ error: "Connexion administrateur requise." }, { status: 401 });
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("applications").select("id,full_name,phone,email,candidate_city,experience_level,profile_summary,message,status,created_at,jobs(title,slug,companies(name))").order("created_at", { ascending: false }).limit(300);
  if (error) return NextResponse.json({ error: "Impossible de charger les candidatures." }, { status: 503 });
  const applications = (data ?? []).map(row => {
    const job = Array.isArray(row.jobs) ? row.jobs[0] : row.jobs;
    const company = job ? (Array.isArray(job.companies) ? job.companies[0] : job.companies as { name: string } | null) : null;
    return { id: row.id, name: row.full_name, phone: row.phone, email: row.email, city: row.candidate_city, experience: row.experience_level, profile: row.profile_summary, message: row.message, status: row.status, createdAt: row.created_at, jobTitle: job?.title ?? "Offre", jobSlug: job?.slug ?? "", company: company?.name ?? "Entreprise" };
  });
  return NextResponse.json({ applications });
}
