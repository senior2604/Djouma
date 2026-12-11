import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PublicFooter, PublicHeader } from "@/components/site-shell";
import { JobShareActions } from "@/components/job-share-actions";
import { formatSalary } from "@/lib/djoumma-data";
import { getPublicJobs } from "@/lib/public-data";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { jobs } = await getPublicJobs();
  const job = jobs.find(item => item.slug === slug);
  if (!job) return { title: "Offre d’emploi | DJOUMMA" };
  const title = `${job.title} chez ${job.company} | DJOUMMA`;
  const description = `${job.title} à ${job.city}, ${job.contract}. Découvrez l’offre et postulez sur DJOUMMA.`;
  return { title, description, openGraph: { title, description, type: "website", siteName: "DJOUMMA", locale: "fr_TG", url: `/offres/${job.slug}` }, twitter: { card: "summary", title, description } };
}

export default async function JobDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { jobs, demoMode } = await getPublicJobs();
  const job = jobs.find((item) => item.slug === slug);
  if (!job) notFound();
  return <><PublicHeader active="/offres"/><main>
    <section className="job-detail-hero"><div className="job-detail-hero-inner"><a href="/offres" className="back-link">←　Retour aux offres</a><div className="job-detail-head"><div><span className="tag">{job.contract}</span><h1>{job.title}</h1><p>{job.city}, Togo　·　{job.company}</p></div><div className="detail-company-mark">{job.company.slice(0,1)}</div><div className="detail-company"><b>{job.company}</b><small>Entreprise référencée sur DJOUMMA</small></div></div><div className="detail-tags"><span>⌖　{job.city}, Togo</span><span>▣　{job.contract}</span><span>₣　{formatSalary(job)}</span><span>▤　{job.sector}</span></div></div></section>
    {demoMode && <p className="public-demo-banner">Mode démonstration : cette annonce est un exemple.</p>}<section className="job-detail-layout"><article className="job-description"><section><h2>À propos du poste</h2><p>{job.description??`Cette offre de démonstration présente le poste de ${job.title} chez ${job.company}. Le descriptif final sera fourni par l’entreprise.`}</p></section><section><h2>Avantages</h2><p>{job.benefits??"Les avantages seront précisés dans l’annonce validée par l’entreprise recruteuse."}</p></section><section><h2>Profil recherché</h2><p>{job.requirements??"L’entreprise précisera les compétences, la formation et l’expérience attendues pour ce poste."}</p></section><section><h2>Rémunération</h2><p>{formatSalary(job)} ({job.salaryBasis.toLowerCase()}).</p></section><section className="company-summary"><div className="detail-company-mark">{job.company.slice(0,1)}</div><div><h3>{job.company}</h3><p>{job.sector} · {job.city}, Togo</p><a className="text-link" href="/entreprises">Découvrir l’espace entreprises　→</a></div></section></article><aside className="apply-card"><p className="eyebrow">CANDIDATURE SIMPLE</p><h2>Cette offre vous intéresse ?</h2><p>Postulez sans créer de compte. Préparez votre CV au format PDF, Word ou image (5 Mo maximum).</p><a className="btn orange" href={`/offres/${job.slug}/postuler`}>Postuler à cette offre　→</a><JobShareActions title={job.title}/><a className="report-link" href={`/signaler-une-offre?offre=${encodeURIComponent(job.slug)}`}>⚑　Signaler cette offre</a><small>Une seule candidature par offre et par numéro de téléphone.</small></aside></section>
  </main><PublicFooter/></>;
}
