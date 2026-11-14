import { PublicFooter, PublicHeader } from "@/components/site-shell";
import { demoPlans } from "@/lib/djoumma-data";

export default async function OfferConfirmationPage({ searchParams }: { searchParams: Promise<{ pack?: string }> }) {
 const { pack }=await searchParams;
 const plan=demoPlans.find(item=>item.id===pack)??demoPlans[0];
 return <><PublicHeader active="/entreprises"/><main>
  <section className="page-title-band"><p className="eyebrow">PUBLICATION D’OFFRE · ÉTAPE 3</p><h1>Confirmation et prochaines étapes</h1><p>Voici ce qui se passera après l’envoi de votre annonce sur DJOUMMA.</p></section>
  <section className="offer-confirmation"><div className="offer-confirmation-icon">✉</div><p className="eyebrow">APERÇU DE LA MAQUETTE</p><h2>Vérifiez votre adresse e-mail</h2><p className="offer-confirmation-lead">Aucune annonce n’a été envoyée : le formulaire est encore en mode démonstration. Le message de vérification sera activé avec le backend.</p><article className="application-target"><b>Pack choisi : {plan.name}</b><span>{plan.durationDays?`${plan.durationDays} jours`:"Accompagnement sur mesure"} · {plan.priceFcfa===0?"Gratuit":plan.priceFcfa===null?"Tarif à définir":"Sur devis"}</span></article><div className="offer-steps"><article><span>1</span><div><b>Vérification de l’e-mail</b><p>Un lien magique sera envoyé à l’adresse professionnelle afin de confirmer le dépôt.</p></div></article><article><span>2</span><div><b>Vérification et modération</b><p>L’équipe vérifiera l’entreprise et examinera l’annonce avant toute publication.</p></div></article><article><span>3</span><div><b>Paiement après validation</b><p>Pour un pack payant, les instructions Flooz ou Mixx seront communiquées après validation. Aucun paiement n’est exigé avant.</p></div></article></div><div className="confirmation-actions"><a className="btn outline" href="/publier-une-offre">Modifier l’annonce</a><a className="btn orange" href="/entreprises">Retour à l’espace entreprises　→</a></div></section>
 </main><PublicFooter/></>;
}
