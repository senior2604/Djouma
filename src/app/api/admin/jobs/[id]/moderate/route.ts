import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

async function isAdmin() {
  const jar = await cookies();
  return verifyAdminSession(jar.get(adminCookieName)?.value, process.env.DJOUMMA_ADMIN_SESSION_SECRET);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Connexion administrateur requise." }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json().catch(() => null) as { decision?: string; reason?: string } | null;
  if (!body || !["publish", "reject"].includes(body.decision ?? "")) return NextResponse.json({ error: "Décision invalide." }, { status: 400 });
  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 1000) : "";
  if (body.decision === "reject" && reason.length < 5) return NextResponse.json({ error: "Un motif de refus d’au moins 5 caractères est requis." }, { status: 400 });

  const supabase = createSupabaseAdminClient();
  const { data: job, error: lookupError } = await supabase.from("jobs").select("id,status,pack_type,companies(status)").eq("id", id).maybeSingle();
  if (lookupError) return NextResponse.json({ error: "Impossible de lire cette offre." }, { status: 503 });
  if (!job) return NextResponse.json({ error: "Offre introuvable." }, { status: 404 });
  if (job.status !== "pending_moderation") return NextResponse.json({ error: "Cette offre doit avoir une vérification d’adresse e-mail terminée avant modération." }, { status: 409 });
  if (body.decision === "publish") {
    const company = Array.isArray(job.companies) ? job.companies[0] : job.companies;
    if (company?.status !== "verified") return NextResponse.json({ error: "Vérifiez d’abord l’entreprise dans la rubrique Entreprises." }, { status: 409 });
  }

  const now = new Date();
  const durationDays = ({ free: 7, boost: 14, premium: 30 } as Record<string, number>)[job.pack_type] ?? null;
  const update = body.decision === "publish"
    ? { status: "published", published_at: now.toISOString(), expires_at: durationDays ? new Date(now.getTime() + durationDays * 86400000).toISOString() : null, rejection_reason: null }
    : { status: "rejected", rejection_reason: reason };
  const { data: updated, error: updateError } = await supabase.from("jobs").update(update).eq("id", id).eq("status", "pending_moderation").select("id,status,published_at,expires_at,rejection_reason").maybeSingle();
  if (updateError) return NextResponse.json({ error: "La décision n’a pas pu être enregistrée." }, { status: 503 });
  if (!updated) return NextResponse.json({ error: "L’offre a déjà été modifiée. Actualisez la liste." }, { status: 409 });

  const email = process.env.DJOUMMA_ADMIN_EMAIL ?? "admin";
  await supabase.from("audit_logs").insert({ actor_role: "admin", action: body.decision === "publish" ? "job_published" : "job_rejected", target_entity: "jobs", target_id: id, details: body.decision === "reject" ? { reason, actor_email: email } : { actor_email: email } });
  return NextResponse.json({ job: updated });
}
