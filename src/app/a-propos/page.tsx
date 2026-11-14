import { PublicFooter, PublicHeader } from "@/components/site-shell";

const commitments = [
  ["◈", "Offres transparentes", "La rémunération doit apparaître sur les offres publiées."],
  ["✓", "Annonces contrôlées", "Une modération humaine est prévue avant la publication."],
  ["♙", "Parcours candidat simple", "En V1, postuler se fait sans créer de compte."],
  ["♡", "Accompagnement des entreprises", "Des packs et services adaptés au besoin de recrutement."],
];

export default function AboutPage() {
  return <><PublicHeader active="/a-propos"/><main>
    <section className="subhero"><div><p className="eyebrow">À PROPOS DE DJOUMMA</p><h1>Une plateforme au service<br/>de <em>votre avenir professionnel</em></h1><p>DJOUMMA rapproche les talents et les entreprises au Togo et en Afrique francophone à travers une plateforme de recrutement pensée pour être fiable, simple et accessible.</p></div><div className="subhero-art woman-art"><span>Plus qu’un emploi,<br/>une opportunité de grandir !</span></div></section>
    <section className="story-section"><div className="story-image"><b>Une idée<br/>Une vision<br/>Un impact</b></div><div><p className="eyebrow">NOTRE HISTOIRE</p><h2>Une idée née d’un constat</h2><p>Au Togo et en Afrique francophone, des candidats peinent à trouver des opportunités adaptées à leurs compétences et des entreprises à recruter les bons profils.</p><p>DJOUMMA propose un espace dédié à l’emploi, avec des annonces mieux renseignées et un parcours de candidature conçu pour rester simple sur mobile.</p></div></section>
    <section className="values-band"><article><span>◎</span><p className="eyebrow">NOTRE MISSION</p><h3>Faciliter l’accès aux opportunités professionnelles</h3><p>Mettre en relation les candidats et les entreprises dans un espace clair et accessible.</p></article><article><span>◉</span><p className="eyebrow">NOTRE VISION</p><h3>Un marché de l’emploi plus accessible, transparent et fiable</h3><p>Aider chaque talent à trouver sa place et chaque entreprise à recruter avec confiance.</p></article></section>
    <section className="commitment"><p className="eyebrow">NOS ENGAGEMENTS</p><h2>La confiance commence par des règles claires</h2><div className="commit-grid">{commitments.map(([icon,title,description])=><article key={title}><span>{icon}</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>
    <section className="about-principles"><h2>Des repères concrets pour la V1</h2><div><article><b>Rémunération affichée</b><p>Chaque offre doit indiquer le salaire ou les conditions prévues pour un stage.</p></article><article><b>Modération humaine</b><p>Les entreprises et les annonces sont contrôlées avant leur publication, avec un objectif de traitement sous 24 h.</p></article><article><b>Candidature sans compte</b><p>Le parcours candidat vise un envoi simple, adapté au mobile et sans création de compte.</p></article></div></section>
    <section className="cta-panel"><div><h2>Prêt à avancer vers de nouvelles opportunités ?</h2><p>Que vous cherchiez un emploi ou des talents, DJOUMMA vous accompagne.</p></div><a className="btn orange" href="/offres">Consulter les offres　→</a><a className="btn outline" href="/entreprises">Espace entreprises　→</a></section>
  </main><PublicFooter/></>;
}
