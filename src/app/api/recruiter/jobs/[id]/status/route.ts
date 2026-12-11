import { NextResponse } from "next/server";
import { getRecruiterJob } from "@/lib/recruiter-access";

export const runtime = "nodejs";
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params, token = new URL(request.url).searchParams.get("token") ?? "";
  const access = await getRecruiterJob(token);
  if ("error" in access) return NextResponse.json({ error: "Impossible de vérifier le lien de suivi." }, { status: 503 });
  if (!access.supabase || !access.job || !access.company?.email_verified_at || access.company.status === "blocked") return NextResponse.json({ error: "Lien de suivi invalide ou non vérifié." }, { status: 401 });
  const body = await request.json().catch(() => null) as { action?: string } | null;
  if (body?.action !== "close") return NextResponse.json({ error: "Action non autorisée." }, { status: 400 });
  const { data, error } = await access.supabase.from("jobs").update({ status: "closed" }).eq("id", id).eq("company_id", access.job.company_id).in("status", ["published", "pending_moderation"]).select("id,status").maybeSingle();
  if (error) return NextResponse.json({ error: "L’offre n’a pas pu être clôturée." }, { status: 503 });
  if (!data) return NextResponse.json({ error: "Offre introuvable ou déjà clôturée." }, { status: 404 });
  await access.supabase.from("audit_logs").insert({ actor_role: "company", action: "job_closed", target_entity: "jobs", target_id: id, details: { company_id: access.job.company_id } });
  return NextResponse.json({ job: data }, { headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}
