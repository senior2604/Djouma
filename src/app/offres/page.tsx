import { PublicFooter, PublicHeader } from "@/components/site-shell";
import { formatSalary } from "@/lib/djoumma-data";
import { getPublicJobs } from "@/lib/public-data";

type Filters = { q?: string; ville?: string; secteur?: string; contrat?: string; salaire?: string; tri?: string };
const normalize = (value: string) => value.trim().toLocaleLowerCase("fr");

export default async function OffersPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const filters = await searchParams;
  const { jobs, demoMode, error } = await getPublicJobs();
  const q = normalize(filters.q ?? "");
  const ville = normalize(filters.ville ?? "");
  const secteur = normalize(filters.secteur ?? "");
  const contrat = filters.contrat ?? "";
  const minimum = Number(filters.salaire ?? 0);
  const filteredJobs = jobs.filter((job) =>
    (!q || normalize(`${job.title} ${job.company} ${job.sector}`).includes(q)) &&
    (!ville || normalize(job.city).includes(ville)) &&
    (!secteur || normalize(job.sector).includes(secteur)) &&
    (!contrat || job.contract === contrat) &&
    (!minimum || job.salaryMin >= minimum)
  );
  if (filters.tri === "salaire") filteredJobs.sort((a, b) => a.salaryMin - b.salaryMin);
  else filteredJobs.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return <><PublicHeader active="/offres"/><main>
    <section className="offers-hero"><p className="eyebrow">DES OFFRES POUR VOTRE AVENIR</p><h1>Trouvez l’emploi qui<br/><em>vous correspond</em></h1><p>Des opportunités au Togo et en Afrique francophone, dans tous les secteurs d’activité.</p>
      <form className="search-bar offers-search" action="/offres"><label><span>⌕</span><input name="q" defaultValue={filters.q} placeholder="Poste, métier, mot-clé..."/></label><i/><label><span>♧</span><input name="ville" defaultValue={filters.ville} placeholder="Ville, région, pays..."/></label><select name="secteur" aria-label="Secteur" defaultValue={filters.secteur ?? ""}><option value="">Tous les secteurs</option>{Array.from(new Set(jobs.map((job) => job.sector))).map((sector) => <option key={sector}>{sector}</option>)}</select><button className="btn orange">Rechercher　→</button></form>
      <div className="popular"><strong>Recherches populaires :</strong>{["Finance","Aéroportuaire","Marketing","Lomé"].map((value) => <a key={value} href={`/offres?${value === "Lomé" ? "ville" : "secteur"}=${encodeURIComponent(value)}`}>{value}</a>)}</div>
    </section>
    {demoMode && <p className="public-demo-banner" role="status">{error ? "Données de démonstration : la lecture Supabase a échoué." : "Mode démonstration : ces offres ne viennent pas d’une base connectée."}</p>}
    <section className="offers-content" id="resultats"><form className="filter-panel" action="/offres"><h3>☷　Filtres <a href="/offres">Réinitialiser</a></h3><input type="hidden" name="q" value={filters.q ?? ""}/><input type="hidden" name="tri" value={filters.tri ?? ""}/>
      <label>⌖　Localisation<select name="ville" defaultValue={filters.ville ?? ""}><option value="">Toutes les localisations</option><option>Lomé</option><option>Kpalimé</option></select></label>
      <label>▣　Secteur d’activité<select name="secteur" defaultValue={filters.secteur ?? ""}><option value="">Tous les secteurs</option>{Array.from(new Set(jobs.map((job) => job.sector))).map((sector) => <option key={sector}>{sector}</option>)}</select></label>
      <label>▤　Type de contrat<select name="contrat" defaultValue={contrat}><option value="">Tous les contrats</option>{["CDI","CDD","Stage","Freelance"].map((type) => <option key={type}>{type}</option>)}</select></label>
      <label>₣　Salaire minimum<select name="salaire" defaultValue={filters.salaire ?? "0"}><option value="0">Tous les salaires</option><option value="150000">150 000 FCFA</option><option value="250000">250 000 FCFA</option><option value="400000">400 000 FCFA</option></select></label>
      <button className="btn orange filter-btn">Appliquer les filtres</button>
    </form>
    <div className="results"><div className="result-head"><b>Résultats : {filteredJobs.length} offre{filteredJobs.length === 1 ? "" : "s"}</b><form action="/offres"><input type="hidden" name="q" value={filters.q ?? ""}/><input type="hidden" name="ville" value={filters.ville ?? ""}/><input type="hidden" name="secteur" value={filters.secteur ?? ""}/><input type="hidden" name="contrat" value={filters.contrat ?? ""}/><input type="hidden" name="salaire" value={filters.salaire ?? "0"}/><label>Trier par : <select name="tri" defaultValue={filters.tri ?? "recent"}><option value="recent">Plus récentes</option><option value="salaire">Salaire croissant</option></select></label><button className="btn outline small">Trier</button></form></div>
      {filteredJobs.map((job, index) => <article className="result-card" key={job.id}><div className={`company-mark result-mark ${["coral","green","red","blue"][index % 4]}`}>{["◉","▰","✳","∞"][index % 4]}</div><div className="result-main"><small>{job.company}</small><h3>{job.title}</h3><span className="tag">{job.sector}</span><div className="result-meta"><span>⌖ {job.city}, Togo</span><span>▣ {job.contract}</span><b>₣ {formatSalary(job)}</b></div></div><div className="result-action"><small>Publié le {job.publishedAt}</small><a className="btn orange" href={`/offres/${job.slug}`}>Voir l’offre　→</a></div></article>)}
      {filteredJobs.length === 0 && <div className="workflow-card"><h2>Aucune offre ne correspond à ces critères</h2><p>Essayez un autre mot-clé ou réinitialisez les filtres.</p><a className="btn outline" href="/offres">Effacer les filtres</a></div>}
    </div><aside className="offers-aside"><div className="employer-card"><div className="employer-icon">▥</div><h3>Vous êtes une entreprise ?</h3><p>Publiez vos offres et trouvez les meilleurs talents.</p><a className="btn orange" href="/entreprises">Publier une offre　→</a></div><div className="aside-box"><b>Les secteurs les plus recherchés</b>{Array.from(new Set(jobs.map((job) => job.sector))).map((sector) => <p key={sector}>⌕　{sector}</p>)}<a className="text-link" href="/entreprises">Publier dans votre secteur　→</a></div><div className="advice-small"><b>Besoin de conseils pour votre carrière ?</b><p>Découvrez nos guides et conseils pratiques.</p><a className="btn outline" href="/conseils">Voir nos conseils</a></div></aside></section>
  </main><PublicFooter/></>;
}
