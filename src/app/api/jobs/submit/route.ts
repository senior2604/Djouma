import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
const contracts = new Set(["CDI", "CDD", "Stage", "Freelance"]);
const packs = new Set(["free", "boost", "premium", "recruitment"]);
function clean(form: FormData, name: string, max = 200) { return String(form.get(name) ?? "").trim().slice(0, max); }
function slugify(value: string) { return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90); }
function htmlEscape(value: string) { return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!); }
async function verifyTurnstile(token: string, ip: string | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return process.env.NODE_ENV === "development";
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token }); if (ip) body.set("remoteip", ip);
  try { const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, cache: "no-store" }); return (await response.json() as { success?: boolean }).success === true; } catch { return false; }
}
async function checkRateLimit(ip: string | null) {
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return process.env.NODE_ENV === "development" ? true : null;
  const identity = createHash("sha256").update(ip ?? "unknown").digest("hex").slice(0, 32), key = `djoumma:job-submission:${identity}:${Math.floor(Date.now() / 60000)}`;
  try { const headers = { Authorization: `Bearer ${token}` }; const response = await fetch(`${url.replace(/\/$/, "")}/incr/${key}`, { headers, cache: "no-store" }); if (!response.ok) return null; const { result } = await response.json() as { result: number }; if (result === 1) await fetch(`${url.replace(/\/$/, "")}/expire/${key}/60`, { headers, cache: "no-store" }); return result <= 3; } catch { return null; }
}

export async function POST(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)) return NextResponse.json({ error: "La base Supabase n’est pas configurée." }, { status: 503 });
  if (process.env.NODE_ENV === "production" && (!process.env.RESEND_API_KEY || !process.env.DJOUMMA_FROM_EMAIL || !process.env.DJOUMMA_SITE_URL || !process.env.TURNSTILE_SECRET_KEY || !process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN)) return NextResponse.json({ error: "Le dépôt d’offres n’est pas encore activé : l’e-mail, la protection anti-robot et la limitation de débit doivent être configurés." }, { status: 503 });
  const form = await request.formData().catch(() => null); if (!form) return NextResponse.json({ error: "Formulaire invalide." }, { status: 400 });
  if (clean(form, "websiteConfirm", 300)) return NextResponse.json({ error: "Impossible de traiter cette demande." }, { status: 400 });
  const company = clean(form, "company", 160), email = clean(form, "email", 254).toLowerCase(), phone = clean(form, "phone", 40), website = clean(form, "website", 300), registration = clean(form, "registration", 100);
  const title = clean(form, "title", 180), jobType = clean(form, "jobType", 20), sector = clean(form, "sector", 100), city = clean(form, "city", 100), contract = clean(form, "contract", 30), description = clean(form, "description", 10000), requirements = clean(form, "requirements", 10000), benefits = clean(form, "benefits", 5000), deadline = clean(form, "deadline", 10), pack = clean(form, "pack", 30);
  const consent = form.get("consent") === "true", salaryMin = Number(clean(form, "salaryMin", 20)), salaryMax = Number(clean(form, "salaryMax", 20)), salaryType = clean(form, "salaryBasis", 10).toLowerCase(), stagePaid = clean(form, "stagePaid", 5), stipend = Number(clean(form, "stipend", 20)), transport = clean(form, "transport", 5), hiring = clean(form, "hiring", 5);
  if (company.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length < 6 || title.length < 3 || !["emploi", "stage"].includes(jobType) || !sector || !city || !contracts.has(contract) || description.length < 20 || requirements.length < 10 || !consent || !packs.has(pack)) return NextResponse.json({ error: "Vérifiez les informations obligatoires du formulaire." }, { status: 400 });
  if (website && !/^https?:\/\//i.test(website)) return NextResponse.json({ error: "L’adresse du site web doit commencer par http:// ou https://." }, { status: 400 });
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return NextResponse.json({ error: "La date limite n’est pas valide." }, { status: 400 });
  if (jobType === "emploi" && (!(salaryMin > 0) || salaryMax < salaryMin || salaryMax > 2 * salaryMin || !["net", "brut"].includes(salaryType))) return NextResponse.json({ error: "La rémunération doit respecter les règles indiquées dans le formulaire." }, { status: 400 });
  if (jobType === "stage" && ((stagePaid === "yes" && !(stipend > 0)) || (stagePaid === "no" && (!['yes', 'no'].includes(transport) || !['yes', 'no'].includes(hiring))) || !["yes", "no"].includes(stagePaid))) return NextResponse.json({ error: "Complétez les informations de rémunération du stage." }, { status: 400 });
  if (pack !== "free") return NextResponse.json({ error: "Les packs payants et le recrutement sur mesure seront ouverts après la configuration des tarifs et du paiement. Vous pouvez choisir l’offre gratuite." }, { status: 409 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  if (process.env.NODE_ENV === "production" && !process.env.TURNSTILE_SECRET_KEY) return NextResponse.json({ error: "La vérification anti-robot n’est pas configurée." }, { status: 503 });
  if (!await verifyTurnstile(clean(form, "captchaToken", 2000), ip)) return NextResponse.json({ error: "La vérification anti-robot a échoué. Réessayez." }, { status: 400 });
  const limited = await checkRateLimit(ip); if (limited === null) return NextResponse.json({ error: "La limitation des dépôts n’est pas configurée." }, { status: 503 }); if (!limited) return NextResponse.json({ error: "Limite atteinte : réessayez dans une minute." }, { status: 429 });

  const supabase = createSupabaseAdminClient();
  const { data: existing, error: lookupError } = await supabase.from("companies").select("id,status").eq("email", email).maybeSingle();
  if (lookupError) return NextResponse.json({ error: "Impossible de vérifier cette adresse e-mail." }, { status: 503 });
  if (existing?.status === "blocked") return NextResponse.json({ error: "Cette entreprise ne peut pas déposer d’offre. Contactez l’équipe DJOUMMA." }, { status: 403 });
  const token = randomBytes(32).toString("base64url"), tokenHash = createHash("sha256").update(token).digest("hex");
  let companyId = existing?.id as string | undefined, isNewCompany = false;
  if (!companyId) {
    const { data: createdCompany, error: companyError } = await supabase.from("companies").insert({ name: company, email, phone, website: website || null, rccm_nif: registration || null }).select("id").single();
    if (companyError || !createdCompany) return NextResponse.json({ error: "L’entreprise n’a pas pu être enregistrée." }, { status: 503 });
    companyId = createdCompany.id; isNewCompany = true;
  }
  const slug = `${slugify(title) || "offre"}-${randomBytes(4).toString("hex")}`;
  const jobValues = { company_id: companyId, title, slug, job_type: jobType, sector, city, contract_type: contract, description, requirements, benefits: benefits || null, deadline: deadline || null, salary_min: jobType === "emploi" ? salaryMin : null, salary_max: jobType === "emploi" ? salaryMax : null, salary_type: jobType === "emploi" ? salaryType : null, is_stage_paid: jobType === "stage" ? stagePaid === "yes" : null, stage_stipend: jobType === "stage" && stagePaid === "yes" ? stipend : null, stage_transport_covered: jobType === "stage" && stagePaid === "no" ? transport === "yes" : null, stage_hiring_opportunity: jobType === "stage" && stagePaid === "no" ? hiring === "yes" : null, pack_type: pack, status: "pending_email", tracking_token_hash: tokenHash };
  const { data: createdJob, error: jobError } = await supabase.from("jobs").insert(jobValues).select("id").single();
  if (jobError || !createdJob) { if (isNewCompany) await supabase.from("companies").delete().eq("id", companyId); return NextResponse.json({ error: "L’offre n’a pas pu être enregistrée. Vérifiez les informations de rémunération." }, { status: 503 }); }
  await supabase.from("audit_logs").insert({ actor_role: "company", action: "job_submitted", target_entity: "jobs", target_id: createdJob.id, details: { pack } });

  const baseUrl = process.env.DJOUMMA_SITE_URL || new URL(request.url).origin;
  const verificationUrl = new URL(`/publier-une-offre/verifier?token=${encodeURIComponent(token)}`, baseUrl).toString();
  if (process.env.RESEND_API_KEY && process.env.DJOUMMA_FROM_EMAIL) {
    const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: process.env.DJOUMMA_FROM_EMAIL, to: [email], subject: "Confirmez le dépôt de votre offre sur DJOUMMA", text: `Bonjour ${company},\n\nConfirmez votre adresse e-mail pour poursuivre le dépôt de « ${title} » :\n${verificationUrl}\n\nLa confirmation doit être effectuée sous 24 heures. Après confirmation, ce même lien ouvrira le suivi privé de votre offre ; gardez-le confidentiel. L’équipe DJOUMMA examinera l’entreprise et l’annonce avant publication.`, html: `<p>Bonjour ${htmlEscape(company)},</p><p>Confirmez votre adresse e-mail pour poursuivre le dépôt de <strong>${htmlEscape(title)}</strong>.</p><p><a href="${htmlEscape(verificationUrl)}">Confirmer mon adresse e-mail</a></p><p>La confirmation doit être effectuée sous 24 heures. Après confirmation, ce même lien ouvrira le suivi privé de votre offre ; gardez-le confidentiel. L’équipe DJOUMMA examinera l’entreprise et l’annonce avant publication.</p>` }), cache: "no-store" });
    if (!response.ok) { await supabase.from("jobs").delete().eq("id", createdJob.id); if (isNewCompany) await supabase.from("companies").delete().eq("id", companyId); return NextResponse.json({ error: "L’e-mail de vérification n’a pas pu être envoyé. L’offre n’a pas été conservée, réessayez plus tard." }, { status: 502 }); }
  }
  return NextResponse.json({ ok: true, email, verificationUrl: process.env.RESEND_API_KEY ? undefined : process.env.NODE_ENV === "development" ? verificationUrl : undefined }, { status: 201 });
}
