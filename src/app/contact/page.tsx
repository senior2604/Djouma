import { ContactForm } from "@/components/contact-form";
import { PublicFooter, PublicHeader } from "@/components/site-shell";

const contactMethods = [
  ["☎", "Téléphone", "+228 93 12 34 56", "Lun – ven : 8h00 – 18h00"],
  ["✉", "Email", "contact@djoumma.tg", "Nous répondons sous 24 h"],
  ["⌖", "Adresse", "Lomé, Togo", "Quartier administratif"],
  ["◉", "WhatsApp", "+228 93 12 34 56", "Écrivez-nous directement"],
];

export default function ContactPage(){
  return <><PublicHeader active="/contact"/><main>
    <section className="subhero contact-hero"><div><p className="eyebrow">CONTACT</p><h1>Restons en <em>contact</em></h1><p>Une question, une suggestion ou besoin d’assistance ?<br/>Notre équipe est là pour vous répondre.</p></div><div className="subhero-art contact-art"><span>Nous sommes là<br/>pour vous !</span></div></section>
    <section className="contact-layout"><div><h2>Nos coordonnées</h2><div className="contact-methods">{contactMethods.map(([icon,title,value,detail])=><article key={title}><span aria-hidden="true">{icon}</span><div><b>{title}</b><p>{value}</p><small>{detail}</small></div></article>)}</div><div className="map-card"><div className="map-placeholder" aria-label="Carte de Lomé"><span>⌖<small>Lomé</small></span></div><div><b>Notre bureau</b><p>Nous sommes situés à Lomé, au Togo.<br/>N’hésitez pas à passer nous voir !</p><a className="btn outline" href="https://maps.google.com/?q=Lome+Togo" target="_blank" rel="noreferrer">Voir sur la carte　→</a></div></div></div><ContactForm/></section>
    <section className="closing"><div className="closing-icon">▣</div><div><h2>Vous êtes une entreprise ?</h2><p>Découvrez nos solutions et nos offres de recrutement.</p></div><a className="btn orange" href="/entreprises">Espace entreprises　→</a></section>
  </main><PublicFooter/></>;
}
