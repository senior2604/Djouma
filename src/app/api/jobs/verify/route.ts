import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null), token = String(form?.get("token") ?? "");
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return NextResponse.redirect(new URL("/publier-une-offre/confirmation?statut=invalide", request.url), 303);
  const hash = createHash("sha256").update(token).digest("hex"), supabase = createSupabaseAdminClient();
  const { data: job, error } = await supabase.from("jobs").select("id,company_id,status,created_at").eq("tracking_token_hash", hash).maybeSingle();
  if (error || !job) return NextResponse.redirect(new URL("/publier-une-offre/confirmation?statut=invalide", request.url), 303);
  if (job.status === "pending_email") {
    if (Date.now() - new Date(job.created_at).getTime() > 24 * 60 * 60 * 1000) return NextResponse.redirect(new URL("/publier-une-offre/confirmation?statut=expire", request.url), 303);
    const { error: companyError } = await supabase.from("companies").update({ email_verified_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", job.company_id);
    if (companyError) return NextResponse.redirect(new URL("/publier-une-offre/confirmation?statut=erreur", request.url), 303);
    const { error: updateError } = await supabase.from("jobs").update({ status: "pending_moderation" }).eq("id", job.id).eq("status", "pending_email");
    if (updateError) return NextResponse.redirect(new URL("/publier-une-offre/confirmation?statut=erreur", request.url), 303);
    await supabase.from("audit_logs").insert({ actor_role: "company", action: "job_email_verified", target_entity: "jobs", target_id: job.id, details: {} });
  } else if (job.status !== "pending_moderation") return NextResponse.redirect(new URL("/publier-une-offre/confirmation?statut=invalide", request.url), 303);
  return NextResponse.redirect(new URL(`/suivi-recruteur?token=${encodeURIComponent(token)}&verifie=1`, request.url), 303);
}
