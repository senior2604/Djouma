import type { Metadata } from "next";
import { CompanyDashboardPanel } from "@/components/company-dashboard-panel";
import { getRecruiterJob } from "@/lib/recruiter-access";
export const dynamic="force-dynamic";
export const metadata:Metadata={robots:{index:false,follow:false}};
export default async function CompanyDashboardPage({searchParams}:{searchParams:Promise<{token?:string}>}){
 const {token=""}=await searchParams;
 const access=await getRecruiterJob(token);
 const unavailable="error" in access;
 const valid=!access.invalid&&!('error' in access)&&Boolean(access.job&&access.company?.email_verified_at&&access.company.status!=="blocked");
 const companyName=valid&&access.company?access.company.name:"";
 return <main className="admin-dashboard company-dashboard"><aside className="admin-sidebar"><a className="admin-brand" href={`/espace-entreprise?token=${encodeURIComponent(token)}`}><span>D</span><b>DJOUMMA<small>Espace entreprise</small></b></a><nav><a className="current" href={`/espace-entreprise?token=${encodeURIComponent(token)}`}>⌂　Tableau de bord</a><a href={`/espace-entreprise/offres?token=${encodeURIComponent(token)}`}>▣　Mes offres d’emploi</a><a href={`/espace-entreprise/candidatures?token=${encodeURIComponent(token)}`}>♙　Candidatures</a><a href="/publier-une-offre">＋　Publier une offre</a><a href="/contact">♧　Aide et support</a></nav><a className="admin-logout" href="/">↪　Retour au site</a></aside><section className="admin-main"><header className="admin-topbar"><div><small>ESPACE ENTREPRISE · LIEN PRIVÉ</small><h1>{companyName?`Bonjour, ${companyName}`:"Mon espace entreprise"}</h1></div><span className="admin-avatar">{companyName.slice(0,2).toUpperCase()||"DJ"}</span></header><div className="admin-offers-body">{unavailable?<div className="tracking-access"><h2>Service momentanément indisponible</h2><p>Nous n’avons pas pu vérifier le lien auprès de Supabase. Réessaie plus tard.</p></div>:valid?<CompanyDashboardPanel token={token} companyName={companyName}/>:<div className="tracking-access"><h2>Lien de suivi requis</h2><p>Ouvre le lien privé envoyé à l’adresse e-mail confirmée pour consulter les données de cette entreprise.</p><a className="btn outline" href="/">Retour au site</a></div>}</div></section></main>;
}
