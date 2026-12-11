import { notFound } from "next/navigation";
import { PublicFooter, PublicHeader } from "@/components/site-shell";
import { ApplicationWizard } from "@/components/application-wizard";
import { formatSalary } from "@/lib/djoumma-data";
import { getPublicJobs } from "@/lib/public-data";
export default async function ApplyPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const {jobs}=await getPublicJobs();const job=jobs.find(item=>item.slug===slug);if(!job)notFound();
 return <><PublicHeader active="/offres"/><main><section className="page-title-band"><p className="eyebrow">CANDIDATURE · {job.company}</p><h1>{job.title}</h1><p>{job.city}, Togo · Postulez sans créer de compte.</p></section><ApplicationWizard jobTitle={job.title} company={job.company} city={job.city} salary={formatSalary(job)} jobSlug={job.slug}/></main><PublicFooter/></>
}
