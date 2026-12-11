"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Script from "next/script";

type ApplicationWizardProps = { jobTitle: string; company: string; city: string; salary: string; jobSlug: string };
const steps = ["Informations personnelles", "Parcours & compétences", "Pièces jointes", "Confirmation"];
type TurnstileApi={render:(container:HTMLElement,options:{sitekey:string;callback:(token:string)=>void;"expired-callback":()=>void})=>string;remove?:(widgetId:string)=>void};
declare global { interface Window { turnstile?:TurnstileApi } }

export function ApplicationWizard({ jobTitle, company, city, salary, jobSlug }: ApplicationWizardProps) {
  const [step, setStep] = useState(0);
  const [fileError, setFileError] = useState("");
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [captchaReady, setCaptchaReady] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const captchaContainer = useRef<HTMLDivElement>(null);
  const captchaWidget = useRef<string|undefined>(undefined);
  const captchaSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  useEffect(() => {
    if(step!==2){captchaWidget.current=undefined;setCaptchaToken("");return;}
    if(!captchaSiteKey||!captchaReady||!captchaContainer.current||!window.turnstile||captchaWidget.current)return;
    captchaWidget.current=window.turnstile.render(captchaContainer.current,{sitekey:captchaSiteKey,callback:setCaptchaToken,"expired-callback":()=>setCaptchaToken("")});
    return ()=>{if(captchaWidget.current)window.turnstile?.remove?.(captchaWidget.current);captchaWidget.current=undefined;};
  },[step,captchaReady,captchaSiteKey]);
  const next = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const current = new FormData(event.currentTarget);
    const values = { ...formValues };
    current.forEach((value, key) => { if (key !== "cv" && typeof value === "string") values[key] = value; });
    setFormValues(values);
    if (step < 2) { setStep(step + 1); return; }
    setSubmitting(true); setSubmitError("");
    const payload = new FormData();
    Object.entries(values).forEach(([key, value]) => payload.set(key, value));
    payload.set("jobSlug", jobSlug);payload.set("captchaToken",captchaToken);
    payload.set("consent", current.get("consent") === "true" ? "true" : "false");
    const cv = current.get("cv");
    if (cv instanceof File) payload.set("cv", cv);
    try {
      const response = await fetch("/api/applications", { method: "POST", body: payload });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "La candidature n’a pas pu être envoyée.");
      setStep(3);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Une erreur est survenue. Réessayez.");
    } finally { setSubmitting(false); }
  };
  return <section className="wizard-card"><header><p className="eyebrow">CANDIDATURE SANS CRÉATION DE COMPTE</p><h2>Postuler à cette offre</h2><div className="application-target"><b>{jobTitle}</b><span>{company} · {city}, Togo</span><strong>{salary}</strong></div><div className="wizard-steps">{steps.map((label, index) => <div className={index === step ? "current" : index < step ? "done" : ""} key={label}><span>{index < step ? "✓" : index + 1}</span><small>{label}</small></div>)}</div></header>
    {captchaSiteKey&&<Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={()=>setCaptchaReady(true)}/>} {step === 3 ? <div className="wizard-success"><span>✓</span><h3>Votre candidature a été envoyée</h3><p>Votre dossier a été enregistré. Le recruteur pourra consulter votre candidature après vérification.</p><div className="application-target"><b>{jobTitle}</b><span>{company} · {city}, Togo</span><strong>{salary}</strong></div><div className="wizard-complete-actions"><a className="btn outline" href={`/offres/${jobSlug}`}>Retour à l’offre</a><a className="btn orange" href={`/candidature/confirmation?offre=${jobSlug}`}>Voir la confirmation　→</a></div></div> : <form className="workflow-form wizard-form" onSubmit={next}>
      {step === 0 && <><h3>1. Vos informations personnelles</h3><label>Nom complet *<input required name="fullName" autoComplete="name" defaultValue={formValues.fullName} placeholder="Votre nom et prénom"/></label><label>Téléphone *<input required name="phone" autoComplete="tel" type="tel" defaultValue={formValues.phone} placeholder="+228 90 12 34 56"/></label><label>Adresse e-mail<input name="email" autoComplete="email" type="email" defaultValue={formValues.email} placeholder="vous@exemple.com"/></label><label>Ville de résidence *<select required name="city" defaultValue={formValues.city??""}><option value="" disabled>Sélectionnez votre ville</option><option>Lomé</option><option>Kpalimé</option><option>Sokodé</option><option>Autre</option></select></label></>}
      {step === 1 && <><h3>2. Parcours et compétences</h3><label>Années d’expérience *<select required name="experience" defaultValue={formValues.experience??""}><option value="" disabled>Sélectionnez</option><option>Débutant</option><option>1 à 3 ans</option><option>3 à 5 ans</option><option>Plus de 5 ans</option></select></label><label>Votre parcours *<textarea required name="profile" rows={4} defaultValue={formValues.profile} placeholder="Décrivez brièvement votre expérience pertinente"/></label><label>Message au recruteur<textarea name="message" rows={3} defaultValue={formValues.message} placeholder="Pourquoi cette offre vous intéresse ?"/></label></>}
      {step === 2 && <><h3>3. Pièces jointes et consentement</h3><label>Votre CV *<input required name="cv" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(event) => { const selected = event.target.files?.[0]; setFileError(selected && selected.size > 5 * 1024 * 1024 ? "Le fichier dépasse la limite de 5 Mo." : ""); }}/><small>PDF, DOC, DOCX, JPG ou PNG — 5 Mo maximum</small></label>{fileError && <p className="form-error" role="alert">{fileError}</p>}<label className="consent-label"><input required name="consent" value="true" type="checkbox"/>J’accepte le traitement de mes données personnelles pour cette candidature. *</label>{captchaSiteKey?<div ref={captchaContainer} className="captcha-slot" aria-label="Vérification anti-robot"/>:<p className="privacy-note">La vérification anti-robot sera activée avec les clés Turnstile de DJOUMMA.</p>}<p className="privacy-note">Votre CV est conservé dans un espace privé et supprimé au plus tard après 24 mois.</p></>}
      {submitError && <p className="form-error" role="alert">{submitError}</p>}<div className="wizard-actions">{step > 0 && <button className="btn outline" type="button" onClick={() => setStep(step - 1)}>←　Précédent</button>}<button className="btn orange" disabled={Boolean(fileError) || submitting || (step===2&&Boolean(captchaSiteKey)&&!captchaToken)} type="submit">{submitting ? "Envoi en cours…" : step === 2 ? "Envoyer ma candidature" : "Continuer vers l’étape suivante"}　→</button></div>
    </form>}
  </section>;
}


