import { NextResponse } from "next/server";
import { getRecruiterJob } from "@/lib/recruiter-access";

export const runtime = "nodejs";
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params, url = new URL(request.url), token = url.searchParams.get("token") ?? "";
  const access = await getRecruiterJob(token);
  if (!access.supabase || !access.job || !access.company?.email_verified_at || access.company.status === "blocked") return NextResponse.json({ error: "Lien de suivi invalide ou non vérifié." }, { status: 401 });
  const body = await request.json().catch(() => null) as { status?: string } | null;
  if (!body || !["viewed", "shortlisted", "rejected"].includes(body.status ?? "")) return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  const { data: current, error: lookupError } = await access.supabase.from("applications").select("id,status,job_id,jobs!inner(company_id)").eq("id", id).eq("jobs.company_id", access.job.company_id).maybeSingle();
  if (lookupError) return NextResponse.json({ error: "Impossible de retrouver cette candidature." }, { status: 503 });
  if (!current) return NextResponse.json({ error: "Candidature introuvable pour cette offre." }, { status: 404 });
  if (current.status === "withdrawn") return NextResponse.json({ error: "Cette candidature a été retirée par le candidat." }, { status: 409 });
  const { error } = await access.supabase.from("applications").update({ status: body.status }).eq("id", id).eq("job_id", current.job_id);
  if (error) return NextResponse.json({ error: "Le statut n’a pas pu être enregistré." }, { status: 503 });
  await access.supabase.from("audit_logs").insert({ actor_role: "company", action: `application_${body.status}`, target_entity: "applications", target_id: id, details: { job_id: access.job.id } });
  return NextResponse.json({ id, status: body.status });
}
