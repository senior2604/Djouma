import { NextResponse } from "next/server";
import { getRecruiterJob } from "@/lib/recruiter-access";

export const runtime = "nodejs";
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params, token = new URL(request.url).searchParams.get("token") ?? "";
  const access = await getRecruiterJob(token);
  if (!access.supabase || !access.job || !access.company?.email_verified_at || access.company.status === "blocked") return NextResponse.json({ error: "Lien de suivi invalide ou non vérifié." }, { status: 401 });
  const { data: application, error } = await access.supabase.from("applications").select("cv_file_path,jobs!inner(company_id)").eq("id", id).eq("jobs.company_id", access.job.company_id).maybeSingle();
  if (error) return NextResponse.json({ error: "Impossible de retrouver le CV." }, { status: 503 });
  if (!application?.cv_file_path) return NextResponse.json({ error: "CV introuvable." }, { status: 404 });
  const { data, error: signError } = await access.supabase.storage.from("candidate-cvs").createSignedUrl(application.cv_file_path, 60, { download: true });
  if (signError || !data?.signedUrl) return NextResponse.json({ error: "Le lien temporaire du CV n’a pas pu être créé." }, { status: 503 });
  return NextResponse.redirect(data.signedUrl, 302);
}
