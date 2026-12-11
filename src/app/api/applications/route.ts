import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime="nodejs";
const maxFileSize=5*1024*1024;
const allowedTypes=new Set(["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","image/jpeg","image/png"]);

async function verifyTurnstile(token:string,ip:string|null){
 const secret=process.env.TURNSTILE_SECRET_KEY;
 if(!secret) return process.env.NODE_ENV==="development";
 if(!token) return false;
 const body=new URLSearchParams({secret,response:token});if(ip)body.set("remoteip",ip);
 try{const response=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body,cache:"no-store"});const result=await response.json() as {success?:boolean};return result.success===true}catch{return false}
}
async function checkRateLimit(ip:string|null){
 const url=process.env.UPSTASH_REDIS_REST_URL;const token=process.env.UPSTASH_REDIS_REST_TOKEN;
 if(!url||!token)return process.env.NODE_ENV==="development"?true:null;
 const identity=createHash("sha256").update(ip??"unknown").digest("hex").slice(0,32);
 const bucket=Math.floor(Date.now()/60000);const key=`djoumma:application:${identity}:${bucket}`;
 try{
  const headers={Authorization:`Bearer ${token}`};
  const countResponse=await fetch(`${url.replace(/\/$/,"")}/incr/${key}`,{headers,cache:"no-store"});
  if(!countResponse.ok)return null;
  const {result}=await countResponse.json() as {result:number};
  if(result===1)await fetch(`${url.replace(/\/$/,"")}/expire/${key}/60`,{headers,cache:"no-store"});
  return result<=5;
 }catch{return null;}
}

export async function POST(request:Request){
 if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!(process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY))return NextResponse.json({error:"La base Supabase n’est pas configurée. La candidature n’a pas été enregistrée."},{status:503});
 const form=await request.formData().catch(()=>null);if(!form)return NextResponse.json({error:"Formulaire invalide."},{status:400});
 const fullName=String(form.get("fullName")??"").trim();const phone=String(form.get("phone")??"").trim();const email=String(form.get("email")??"").trim();const city=String(form.get("city")??"").trim();const experience=String(form.get("experience")??"").trim();const profile=String(form.get("profile")??"").trim();const message=String(form.get("message")??"").trim();const jobSlug=String(form.get("jobSlug")??"").trim();const consent=form.get("consent")==="true";const captcha=String(form.get("captchaToken")??"");const file=form.get("cv");
 if(fullName.length<2||phone.length<6||!jobSlug||!consent||!(file instanceof File)||file.size<1||file.size>maxFileSize||!allowedTypes.has(file.type))return NextResponse.json({error:"Vérifiez les champs obligatoires et le CV (PDF, DOC, DOCX, JPG ou PNG, 5 Mo maximum)."},{status:400});
 if(process.env.NODE_ENV==="production"&&!process.env.TURNSTILE_SECRET_KEY)return NextResponse.json({error:"La vérification anti-robot n’est pas configurée."},{status:503});
 const forwarded=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()??null;if(!await verifyTurnstile(captcha,forwarded))return NextResponse.json({error:"La vérification anti-robot a échoué. Actualisez la page puis réessayez."},{status:400});
 const limited=await checkRateLimit(forwarded);if(limited===null)return NextResponse.json({error:"La limitation de débit n’est pas configurée. La candidature n’a pas été envoyée."},{status:503});if(!limited)return NextResponse.json({error:"Limite atteinte : réessayez dans une minute."},{status:429});
 const supabase=createSupabaseAdminClient();
 const {data:job,error:jobError}=await supabase.from("jobs").select("id,status,expires_at").eq("slug",jobSlug).maybeSingle();
 if(jobError)return NextResponse.json({error:"Impossible de vérifier l’offre pour le moment."},{status:503});
 if(!job||job.status!=="published"||(job.expires_at&&new Date(job.expires_at)<new Date()))return NextResponse.json({error:"Cette offre n’est plus ouverte aux candidatures."},{status:404});
 const extension=file.name.split(".").pop()?.toLowerCase()??"bin";const path=`${job.id}/${crypto.randomUUID()}.${extension}`;
 const {error:uploadError}=await supabase.storage.from("candidate-cvs").upload(path,file,{contentType:file.type,upsert:false});
 if(uploadError)return NextResponse.json({error:"Le CV n’a pas pu être stocké de manière sécurisée. Réessayez plus tard."},{status:503});
 const {data:created,error:insertError}=await supabase.from("applications").insert({job_id:job.id,full_name:fullName,phone,email:email||null,candidate_city:city||null,experience_level:experience||null,profile_summary:profile||null,message:message||null,cv_file_path:path,consent_given_at:new Date().toISOString()}).select("id").single();
 if(insertError){await supabase.storage.from("candidate-cvs").remove([path]);if(insertError.code==="23505")return NextResponse.json({error:"Une candidature avec ce numéro a déjà été envoyée pour cette offre."},{status:409});return NextResponse.json({error:"La candidature n’a pas pu être enregistrée. Réessayez plus tard."},{status:503});}
 return NextResponse.json({ok:true,id:created.id},{status:201});
}
