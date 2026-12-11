import { NextResponse } from "next/server";
import { getRecruiterJob } from "@/lib/recruiter-access";

export const runtime = "nodejs";
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const access = await getRecruiterJob(token);
  if ("error" in access) return NextResponse.json({ error: "Impossible de charger l’espace entreprise." }, { status: 503 });
  if (!access.supabase || !access.job || !access.company?.email_verified_at || access.company.status === "blocked") return NextResponse.json({ error: "Lien de suivi invalide ou non vérifié." }, { status: 401 });
  const { data: jobs, error } = await access.supabase.from("jobs").select("id,title,slug,city,contract_type,status,created_at,published_at,expires_at,rejection_reason,pack_type").eq("company_id", access.job.company_id).order("created_at", { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: "Impossible de charger les offres." }, { status: 503 });
  const ids = (jobs ?? []).map(job => job.id);
  const counts = new Map<string, number>();
  if (ids.length) {
    const { data: applications, error: applicationError } = await access.supabase.from("applications").select("job_id").in("job_id", ids).range(0, 9999);
    if (applicationError) return NextResponse.json({ error: "Impossible de compter les candidatures." }, { status: 503 });
    for (const application of applications ?? []) counts.set(application.job_id, (counts.get(application.job_id) ?? 0) + 1);
  }
  return NextResponse.json({ jobs: (jobs ?? []).map(job => ({ ...job, applicationCount: counts.get(job.id) ?? 0 })) }, { headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}
