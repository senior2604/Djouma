import { PublicFooter, PublicHeader } from "@/components/site-shell";
import { JobSubmissionForm } from "@/components/job-submission-form";
export default async function SubmitJobPage({searchParams}:{searchParams:Promise<{pack?:string}>}){
 const {pack}=await searchParams;return <><PublicHeader/><main><section className="page-title-band"><p className="eyebrow">ESPACE ENTREPRISE</p><h1>Publier une offre d’emploi</h1><p>Présentez votre entreprise et le poste à pourvoir. L’annonce sera vérifiée avant sa publication.</p></section><JobSubmissionForm initialPack={pack}/></main><PublicFooter/></>
}
