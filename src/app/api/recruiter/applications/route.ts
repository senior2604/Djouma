import { NextResponse } from "next/server";
import { getRecruiterJob } from "@/lib/recruiter-access";

export const runtime = "nodejs";
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const access = await getRecruiterJob(token);
  if ("error" in access) return NextResponse.json({ error: "Impossible de charger les candidatures." }, { status: 503 });
  if (!access.supabase || !access.job || !access.company?.email_verified_at || access.company.status === "blocked") return NextResponse.json({ error: "Lien de suivi invalide ou non vérifié." }, { status: 401 });
  const { data, error } = await access.supabase.from("applications").select("id,full_name,phone,email,candidate_city,experience_level,profile_summary,message,status,created_at,jobs!inner(id,title,slug,company_id)").eq("jobs.company_id", access.job.company_id).order("created_at", { ascending: false }).limit(300);
  if (error) return NextResponse.json({ error: "Impossible de charger les candidatures." }, { status: 503 });
  return NextResponse.json({ applications: (data ?? []).map(row => { const job = Array.isArray(row.jobs) ? row.jobs[0] : row.jobs; return { id: row.id, name: row.full_name, phone: row.phone, email: row.email, city: row.candidate_city, experience: row.experience_level, profile: row.profile_summary, message: row.message, status: row.status, createdAt: row.created_at, jobTitle: job?.title ?? "Offre", jobSlug: job?.slug ?? "" }; }) }, { headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}
