import "server-only";
import { createHash } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function getRecruiterJob(token: string) {
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return { supabase: null, job: null, company: null, invalid: true as const };
  const supabase = createSupabaseAdminClient();
  const hash = createHash("sha256").update(token).digest("hex");
  const { data, error } = await supabase.from("jobs").select("id,title,slug,sector,city,contract_type,salary_min,salary_max,salary_type,status,rejection_reason,published_at,expires_at,created_at,company_id,companies(name,email,email_verified_at,status)").eq("tracking_token_hash", hash).maybeSingle();
  if (error) return { supabase, job: null, company: null, invalid: false as const, error };
  if (!data) return { supabase, job: null, company: null, invalid: true as const };
  const company = Array.isArray(data.companies) ? data.companies[0] : data.companies;
  return { supabase, job: data, company, invalid: false as const };
}
