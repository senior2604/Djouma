import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
const allowed = new Set(["received", "viewed", "shortlisted", "rejected", "withdrawn"]);
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName)?.value, process.env.DJOUMMA_ADMIN_SESSION_SECRET)) return NextResponse.json({ error: "Connexion administrateur requise." }, { status: 401 });
  const { id } = await context.params, body = await request.json().catch(() => null) as { status?: string } | null;
  if (!body || !allowed.has(body.status ?? "")) return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("applications").update({ status: body.status }).eq("id", id).select("id,status,job_id").maybeSingle();
  if (error) return NextResponse.json({ error: "Le statut n’a pas pu être enregistré." }, { status: 503 });
  if (!data) return NextResponse.json({ error: "Candidature introuvable." }, { status: 404 });
  await supabase.from("audit_logs").insert({ actor_role: "admin", action: `application_${body.status}`, target_entity: "applications", target_id: id, details: { job_id: data.job_id, actor_email: process.env.DJOUMMA_ADMIN_EMAIL ?? "admin" } });
  return NextResponse.json({ id: data.id, status: data.status });
}
