import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName)?.value, process.env.DJOUMMA_ADMIN_SESSION_SECRET)) return NextResponse.json({ error: "Connexion administrateur requise." }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json().catch(() => null) as { status?: string } | null;
  if (!body || !["verified", "blocked"].includes(body.status ?? "")) return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  const supabase = createSupabaseAdminClient();
  const { data: company, error } = await supabase.from("companies").update({ status: body.status, updated_at: new Date().toISOString() }).eq("id", id).select("id,name,status").maybeSingle();
  if (error) return NextResponse.json({ error: "Le statut de l’entreprise n’a pas pu être enregistré." }, { status: 503 });
  if (!company) return NextResponse.json({ error: "Entreprise introuvable." }, { status: 404 });
  if (body.status === "blocked") {
    const { error: closeError } = await supabase.from("jobs").update({ status: "closed" }).eq("company_id", id).eq("status", "published");
    if (closeError) return NextResponse.json({ error: "Entreprise bloquée, mais ses offres déjà publiées n’ont pas pu être clôturées. Contactez l’administrateur de la base." }, { status: 503 });
  }
  await supabase.from("audit_logs").insert({ actor_role: "admin", action: body.status === "verified" ? "company_verified" : "company_blocked", target_entity: "companies", target_id: id, details: { actor_email: process.env.DJOUMMA_ADMIN_EMAIL ?? "admin" } });
  return NextResponse.json({ company });
}
