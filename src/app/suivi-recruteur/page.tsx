import { PublicFooter, PublicHeader } from "@/components/site-shell";
import { demoJobs, formatSalary } from "@/lib/djoumma-data";

const candidates = [
 {name:"Candidat exemple 01", applied:"Aujourd’hui", experience:"5 ans", status:"Nouveau"},
 {name:"Candidate exemple 02", applied:"Hier", experience:"3 ans", status:"À examiner"},
 {name:"Candidat exemple 03", applied:"Il y a 2 jours", experience:"2 ans", status:"À examiner"},
];
export default async function RecruiterTrackingPage({ searchParams }: { searchParams: Promise<{ offre?: string; acces?: string }> }) {
 const {offre,acces}=await searchParams;
 const job=demoJobs.find(item=>item.slug===offre)??demoJobs[0];
 const hasDemoAccess=acces==="demo";
 return <><PublicHeader/><main>
  <section className="page-title-band"><p className="eyebrow">ESPACE RECRUTEUR · LIEN DE SUIVI</p><h1>Suivi de votre offre</h1><p>Consultez l’avancement des candidatures associées à votre annonce.</p></section>
  {!hasDemoAccess?<section className="tracking-access"><div className="tracking-access-icon">⌑</div><h2>Ouvrez votre lien de suivi sécurisé</h2><p>Le lien personnel de suivi sera envoyé après la vérification de votre adresse e-mail et l’enregistrement de l’offre.</p><div className="tracking-access-notice"><b>Fonction non activée</b><span>La création et la validation des jetons nécessitent le backend DJOUMMA. Aucun accès recruteur n’est vérifié dans cette maquette.</span></div><a className="btn outline" href="/publier-une-offre">Retour au dépôt d’offre　→</a></section>:<section className="tracking-page"><div className="tracking-preview-note"><b>Aperçu avec données fictives</b><span>Ce lien de démonstration ne protège pas l’accès aux données réelles.</span></div><div className="tracking-top"><div><p className="eyebrow">VOTRE OFFRE</p><h2>{job.title}</h2><p>{job.company} · {job.city}, Togo · {job.contract} · {formatSalary(job)}</p></div><span className="status-pill">Publiée · exemple</span></div><div className="metric-grid"><article><b>{candidates.length}</b><span>Candidatures reçues</span></article><article><b>1</b><span>Nouveau dossier</span></article><article><b>0</b><span>Présélectionné</span></article></div><div className="dashboard-table"><table><thead><tr><th>Candidat</th><th>Date</th><th>Expérience</th><th>Statut</th><th>CV</th></tr></thead><tbody>{candidates.map(candidate=><tr key={candidate.name}><td>{candidate.name}</td><td>{candidate.applied}</td><td>{candidate.experience}</td><td><span className="status-pill">{candidate.status}</span></td><td><button className="btn outline small" type="button" disabled title="Le stockage sécurisé des CV sera activé avec le backend">CV indisponible</button></td></tr>)}</tbody></table></div><p className="tracking-note">Dans la version connectée, les CV seront servis par des liens privés temporaires.</p><button className="btn outline" type="button" disabled title="Action disponible après raccordement au backend">Clôturer l’offre</button></section>}
 </main><PublicFooter/></>;
}
