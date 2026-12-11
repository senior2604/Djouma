import { createClient } from "@supabase/supabase-js";
import { demoJobs, type Job } from "@/lib/djoumma-data";

export type PublicJobsResult={jobs:Job[];demoMode:boolean;error?:string};
type PublicJobRow={id:string;slug:string;title:string;sector:string;city:string;contract_type:Job["contract"];salary_min:number|null;salary_max:number|null;salary_type:"net"|"brut"|null;stage_stipend:number|null;published_at:string|null;created_at:string;description?:string;requirements?:string;benefits?:string;job_type?:"emploi"|"stage";deadline?:string|null;companies:{name:string}|{name:string}[]|null};

export async function getPublicJobs():Promise<PublicJobsResult>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY??process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return {jobs:demoJobs,demoMode:true};
 try{
  const client=createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
  const {data,error}=await client.from("jobs").select("id,slug,title,sector,city,contract_type,salary_min,salary_max,salary_type,stage_stipend,published_at,created_at,description,requirements,benefits,job_type,deadline,companies(name)").eq("status","published").or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`).order("published_at",{ascending:false}).limit(20);
  if(error)throw error;
  const jobs=(data as unknown as PublicJobRow[]).map(row=>{const company=Array.isArray(row.companies)?row.companies[0]:row.companies;const salary=row.stage_stipend??row.salary_min??0;return {id:row.id,slug:row.slug,title:row.title,company:company?.name??"Entreprise vérifiée",sector:row.sector,city:row.city,contract:row.contract_type,salaryMin:row.salary_min??salary,salaryMax:row.salary_max??salary,salaryBasis:(row.salary_type??"Net").replace(/^./,char=>char.toUpperCase()) as "Net"|"Brut",publishedAt:(row.published_at??row.created_at).slice(0,10),status:"published" as const,description:row.description,requirements:row.requirements,benefits:row.benefits,jobType:row.job_type,deadline:row.deadline??undefined};});
  return {jobs,demoMode:false};
 }catch(error){return {jobs:demoJobs,demoMode:true,error:error instanceof Error?error.message:"Lecture Supabase impossible"};}
}
