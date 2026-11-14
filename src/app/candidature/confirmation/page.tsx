import { PublicFooter, PublicHeader } from "@/components/site-shell";
import { demoJobs } from "@/lib/djoumma-data";

export default async function ApplicationConfirmationPage({ searchParams }: { searchParams: Promise<{ offre?: string }> }) {
  const { offre } = await searchParams;
  const job = demoJobs.find((item) => item.slug === offre) ?? demoJobs[0];
  return <><PublicHeader active="/offres"/><main>
    <section className="page-title-band"><p className="eyebrow">PARCOURS CANDIDAT</p><h1>Confirmation de candidature</h1><p>Aperçu de l’écran de confirmation après l’envoi d’une candidature.</p></section>
    <section className="application-confirmation"><span className="confirmation-check">✓</span><p className="eyebrow">APERÇU DE LA MAQUETTE</p><h2>Votre candidature est prête</h2><p className="confirmation-lead">L’envoi réel n’est pas encore activé. Votre candidature n’a pas été transmise à l’entreprise.</p><article className="confirmation-job"><b>{job.title}</b><span>{job.company} · {job.city}, Togo</span></article><div className="confirmation-next"><h3>Une fois le site connecté</h3><p>Cette page confirmera l’enregistrement de votre candidature et vous rappellera les prochaines étapes.</p><p>Vos données seront traitées conformément à la politique de confidentialité, et votre CV sera supprimé au plus tard après 24 mois.</p></div><div className="confirmation-actions"><a className="btn outline" href={`/offres/${job.slug}`}>Retour à l’offre</a><a className="btn orange" href="/offres">Consulter d’autres offres　→</a></div></section>
  </main><PublicFooter/></>;
}
