import { PublicFooter, PublicHeader } from "@/components/site-shell";
import { demoArticles } from "@/lib/djoumma-data";

const categories = ["CV & lettre de motivation", "Recherche d’emploi", "Entretien d’embauche", "Compétences professionnelles", "Évolution de carrière"];
const categoryIcons = ["▤", "⌕", "♙", "⚙", "↗"];
const formatDate = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default async function AdvicePage({ searchParams }: { searchParams: Promise<{ q?: string; categorie?: string }> }) {
  const filters = await searchParams;
  const query = filters.q?.trim().toLocaleLowerCase("fr") ?? "";
  const selectedCategory = filters.categorie ?? "";
  const articles = demoArticles.filter((article) =>
    (!query || `${article.title} ${article.category} ${article.excerpt}`.toLocaleLowerCase("fr").includes(query)) &&
    (!selectedCategory || article.category === selectedCategory)
  );
  const featured = demoArticles[0];
  const secondary = articles.filter((article) => article.slug !== featured.slug);

  return <><PublicHeader active="/conseils"/><main>
    <section className="subhero advice-hero"><div><p className="eyebrow">CONSEILS CARRIÈRE</p><h1>Construisez votre avenir<br/><em>professionnel</em></h1><p>Des conseils pratiques, des ressources et des témoignages pour avancer à chaque étape de votre parcours professionnel.</p><form className="search-bar advice-search" action="/conseils"><label><span>⌕</span><input name="q" defaultValue={filters.q} placeholder="Rechercher un article, un sujet..."/></label><button className="btn orange">Rechercher　→</button></form></div><div className="subhero-art woman-art"><span>De bons conseils aujourd’hui,<br/>plus d’opportunités demain !</span></div></section>
    <section className="article-feature"><div><a className="article-photo" href={`/conseils/${featured.slug}`}>Mon CV</a></div><div><p className="eyebrow">À LA UNE · {featured.category}</p><h2>{featured.title}</h2><p>{featured.excerpt}</p><small>▢　{formatDate(featured.publishedAt)}　 ◷　{featured.readingMinutes} min de lecture</small><br/><a className="btn orange" href={`/conseils/${featured.slug}`}>Lire l’article　→</a></div><aside>{secondary.slice(0, 3).map((article) => <article key={article.slug}><span className="mini-photo">✦</span><div><small>{article.category}</small><h3>{article.title}</h3><p>{formatDate(article.publishedAt)}　·　{article.readingMinutes} min</p><a className="text-link" href={`/conseils/${article.slug}`}>Lire　→</a></div></article>)}</aside></section>
    <section className="category-section"><h2>Explorer par catégorie</h2><div className="category-grid">{categories.map((category, index) => <a href={`/conseils?categorie=${encodeURIComponent(category)}`} key={category}><span>{categoryIcons[index]}</span><b>{category}</b><small>Articles et conseils pour avancer dans votre parcours professionnel.</small>→</a>)}</div></section>
    <section className="article-list" id="articles"><div className="section-heading"><div><h2>Derniers articles</h2><p>{selectedCategory || filters.q ? `Résultats : ${articles.length}` : "Nos ressources pour votre carrière."}</p></div><a className="text-link" href="/conseils">Effacer la recherche　→</a></div>{articles.length ? <div className="article-grid">{articles.map((article, index) => <article key={article.slug}><a className={`article-thumb thumb-${index % 4}`} href={`/conseils/${article.slug}`}>{["✎", "♙", "◈", "⌘"][index % 4]}</a><small>{article.category}</small><h3>{article.title}</h3><p>{formatDate(article.publishedAt)}　·　{article.readingMinutes} min de lecture</p><a className="text-link" href={`/conseils/${article.slug}`}>Lire l’article　→</a></article>)}</div> : <div className="workflow-card"><h2>Aucun article ne correspond à la recherche</h2><a className="btn outline" href="/conseils">Voir tous les articles</a></div>}</section>
    <section className="closing"><div className="closing-icon">▣</div><div><h2>Trouvez votre prochaine opportunité d’emploi</h2><p>Consultez les offres publiées sur DJOUMMA.</p></div><a className="btn orange" href="/offres">Voir les offres d’emploi　→</a></section>
  </main><PublicFooter/></>;
}
