import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName)?.value, process.env.DJOUMMA_ADMIN_SESSION_SECRET)) return NextResponse.json({ error: "Connexion administrateur requise." }, { status: 401 });
  const { id } = await context.params, supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("applications").select("cv_file_path").eq("id", id).maybeSingle();
  if (error) return NextResponse.json({ error: "Impossible de retrouver le CV." }, { status: 503 });
  if (!data?.cv_file_path) return NextResponse.json({ error: "CV introuvable." }, { status: 404 });
  const { data: signed, error: signError } = await supabase.storage.from("candidate-cvs").createSignedUrl(data.cv_file_path, 60, { download: true });
  if (signError || !signed?.signedUrl) return NextResponse.json({ error: "Le lien temporaire du CV n’a pas pu être créé." }, { status: 503 });
  return NextResponse.redirect(signed.signedUrl, 302);
}
