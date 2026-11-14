"use client";
import { useState, type FormEvent } from "react";

type ApplicationWizardProps = { jobTitle: string; company: string; city: string; salary: string; jobSlug: string };
const steps = ["Informations personnelles", "Parcours & compétences", "Pièces jointes", "Confirmation"];

export function ApplicationWizard({ jobTitle, company, city, salary, jobSlug }: ApplicationWizardProps) {
  const [step, setStep] = useState(0);
  const [fileError, setFileError] = useState("");
  const next = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (step < 2) setStep(step + 1); else setStep(3); };
  return <section className="wizard-card"><header><p className="eyebrow">CANDIDATURE SANS CRÉATION DE COMPTE</p><h2>Postuler à cette offre</h2><div className="application-target"><b>{jobTitle}</b><span>{company} · {city}, Togo</span><strong>{salary}</strong></div><div className="wizard-steps">{steps.map((label, index) => <div className={index === step ? "current" : index < step ? "done" : ""} key={label}><span>{index < step ? "✓" : index + 1}</span><small>{label}</small></div>)}</div></header>
    {step === 3 ? <div className="wizard-success"><span>✓</span><h3>Votre candidature est prête</h3><p>Le formulaire a été vérifié dans cette maquette. Il ne sera transmis au recruteur qu’après connexion de la base de données.</p><div className="application-target"><b>{jobTitle}</b><span>{company} · {city}, Togo</span><strong>{salary}</strong></div><div className="wizard-complete-actions"><a className="btn outline" href={`/offres/${jobSlug}`}>Retour à l’offre</a><a className="btn orange" href={`/candidature/confirmation?offre=${jobSlug}`}>Voir l’aperçu de confirmation　→</a></div></div> : <form className="workflow-form wizard-form" onSubmit={next}>
      {step === 0 && <><h3>1. Vos informations personnelles</h3><label>Nom complet *<input required autoComplete="name" placeholder="Votre nom et prénom"/></label><label>Téléphone *<input required autoComplete="tel" type="tel" placeholder="+228 90 12 34 56"/></label><label>Adresse e-mail<input autoComplete="email" type="email" placeholder="vous@exemple.com"/></label><label>Ville de résidence *<select required defaultValue=""><option value="" disabled>Sélectionnez votre ville</option><option>Lomé</option><option>Kpalimé</option><option>Sokodé</option><option>Autre</option></select></label></>}
      {step === 1 && <><h3>2. Parcours et compétences</h3><label>Années d’expérience *<select required defaultValue=""><option value="" disabled>Sélectionnez</option><option>Débutant</option><option>1 à 3 ans</option><option>3 à 5 ans</option><option>Plus de 5 ans</option></select></label><label>Votre parcours *<textarea required rows={4} placeholder="Décrivez brièvement votre expérience pertinente"/></label><label>Message au recruteur<textarea rows={3} placeholder="Pourquoi cette offre vous intéresse ?"/></label></>}
      {step === 2 && <><h3>3. Pièces jointes et consentement</h3><label>Votre CV *<input required type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(event) => { const selected = event.target.files?.[0]; setFileError(selected && selected.size > 5 * 1024 * 1024 ? "Le fichier dépasse la limite de 5 Mo." : ""); }}/><small>PDF, DOC, DOCX, JPG ou PNG — 5 Mo maximum</small></label>{fileError && <p className="form-error" role="alert">{fileError}</p>}<label className="consent-label"><input required type="checkbox"/>J’accepte le traitement de mes données personnelles pour cette candidature. *</label><p className="privacy-note">Votre CV est conservé dans un espace privé et supprimé au plus tard après 24 mois.</p></>}
      <div className="wizard-actions">{step > 0 && <button className="btn outline" type="button" onClick={() => setStep(step - 1)}>←　Précédent</button>}<button className="btn orange" disabled={Boolean(fileError)} type="submit">{step === 2 ? "Vérifier ma candidature" : "Continuer vers l’étape suivante"}　→</button></div>
    </form>}
  </section>;
}


