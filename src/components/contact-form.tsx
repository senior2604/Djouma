"use client";
import { useState, type FormEvent } from "react";

export function ContactForm(){
  const [submitted,setSubmitted]=useState(false);
  const submit=(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();setSubmitted(true)};
  return <form className="contact-form" onSubmit={submit}>
    <h2>Écrivez-nous</h2><p>Remplissez ce formulaire et notre équipe vous répondra dans les meilleurs délais.</p>
    <div className="form-pair"><label htmlFor="contact-name">Nom et prénom *<input id="contact-name" name="name" required autoComplete="name" placeholder="Votre nom"/></label><label htmlFor="contact-email">Adresse e-mail *<input id="contact-email" name="email" required type="email" autoComplete="email" placeholder="vous@exemple.com"/></label></div>
    <label htmlFor="contact-phone">Téléphone (facultatif)<input id="contact-phone" name="phone" type="tel" autoComplete="tel" placeholder="+228"/></label>
    <label htmlFor="contact-subject">Objet de votre message *<select id="contact-subject" name="subject" required defaultValue=""><option value="" disabled>Choisir un sujet</option><option>Question sur une offre</option><option>Assistance candidat</option><option>Service entreprise</option><option>Autre demande</option></select></label>
    <label htmlFor="contact-message">Votre message *<textarea id="contact-message" name="message" required rows={5} placeholder="Comment pouvons-nous vous aider ?"/></label>
    <button className="btn orange" type="submit">Vérifier le message　→</button>
    {submitted?<p className="contact-feedback" role="status">Le formulaire est valide. Son envoi sera activé après le raccordement du service de messagerie.</p>:<small>Cette maquette ne transmet pas encore votre message.</small>}
  </form>;
}
