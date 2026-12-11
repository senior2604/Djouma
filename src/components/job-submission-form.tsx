"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Script from "next/script";
import { demoPlans } from "@/lib/djoumma-data";

export function JobSubmissionForm({initialPack}:{initialPack?:string}){
 const [jobType,setJobType]=useState("emploi");
 const [pack,setPack]=useState(()=>initialPack==="free"?"free":"free");
 const [error,setError]=useState("");
 const [submitted,setSubmitted]=useState("");
 const [submitting,setSubmitting]=useState(false);
 const [captchaReady,setCaptchaReady]=useState(false);
 const [captchaToken,setCaptchaToken]=useState("");
 const captchaContainer=useRef<HTMLDivElement>(null);
 const captchaWidget=useRef<string|undefined>(undefined);
 const captchaSiteKey=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
 useEffect(()=>{
  if(!captchaSiteKey||!captchaReady||!captchaContainer.current||!window.turnstile||captchaWidget.current)return;
  captchaWidget.current=window.turnstile.render(captchaContainer.current,{sitekey:captchaSiteKey,callback:setCaptchaToken,"expired-callback":()=>setCaptchaToken("")});
  return ()=>{if(captchaWidget.current)window.turnstile?.remove?.(captchaWidget.current);captchaWidget.current=undefined;};
 },[captchaReady,captchaSiteKey]);
 const submit=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();setError("");
  const data=new FormData(event.currentTarget);
  const min=Number(data.get("salaryMin"));const max=Number(data.get("salaryMax"));
  if(jobType==="emploi"&&(!(min>0)||!(max>=min)||max>2*min)){setError("Pour un emploi, indiquez un salaire minimum positif et un maximum compris entre ce minimum et deux fois celui-ci.");return;}
  if(jobType==="stage"&&data.get("stagePaid")==="yes"&&Number(data.get("stipend"))<=0){setError("Indiquez l’indemnité mensuelle du stage rémunéré.");return;}
  if(jobType==="stage"&&data.get("stagePaid")==="no"&&(!data.get("transport")||!data.get("hiring"))){setError("Pour un stage non rémunéré, précisez la prise en charge du transport et l’opportunité d’embauche.");return;}
  data.set("captchaToken",captchaToken);data.set("pack",pack);
  setSubmitting(true);
  try{const response=await fetch("/api/jobs/submit",{method:"POST",body:data});const result=await response.json();if(!response.ok)throw new Error(result.error??"L’offre n’a pas pu être envoyée.");setSubmitted(result.verificationUrl??"sent");}
  catch(cause){setError(cause instanceof Error?cause.message:"L’offre n’a pas pu être envoyée. Réessayez.");}
  finally{setSubmitting(false);}
 };
 if(submitted){const selected=demoPlans.find(plan=>plan.id===pack);return <section className="success-card"><span>✓</span><p className="eyebrow">OFFRE ENREGISTRÉE</p><h2>Confirmez votre adresse e-mail</h2><p>{submitted==="sent"?"Un e-mail de vérification a été envoyé à l’adresse professionnelle indiquée. Ouvrez le lien dans ce message pour transmettre l’offre à l’équipe DJOUMMA.":"L’offre est enregistrée en attente de vérification. En mode local, vous pouvez ouvrir le lien ci-dessous pour confirmer l’adresse e-mail."}</p>{submitted!=="sent"&&<p><a className="text-link" href={submitted}>Ouvrir le lien de vérification　→</a></p>}<div className="application-target"><b>Pack choisi : {selected?.name}</b><span>{selected?.durationDays?`${selected.durationDays} jours`:"Accompagnement sur mesure"} · {selected?.priceFcfa===0?"Gratuit":"Tarif à confirmer"}</span></div><a className="btn outline" href="/entreprises">Retour à l’espace entreprises</a></section>}
 return <div className="submission-layout">{captchaSiteKey&&<Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={()=>setCaptchaReady(true)}/>}<form className="submission-form" onSubmit={submit}>
  <label aria-hidden="true" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}}>Laisser ce champ vide<input name="websiteConfirm" tabIndex={-1} autoComplete="off"/></label>
  <section className="submission-section"><h2>1. Informations sur l’entreprise</h2><div className="submission-grid"><label>Nom de l’entreprise *<input required name="company" autoComplete="organization"/></label><label>E-mail professionnel *<input required name="email" type="email" autoComplete="email"/></label><label>Téléphone *<input required name="phone" type="tel" autoComplete="tel"/></label><label>Site web (facultatif)<input name="website" type="url" placeholder="https://"/></label><label>RCCM / NIF (facultatif)<input name="registration"/></label></div><small>La première annonce d’une entreprise peut nécessiter une vérification renforcée.</small></section>
  <section className="submission-section"><h2>2. Détails de l’offre</h2><div className="submission-grid"><label>Titre du poste *<input required name="title"/></label><label>Type d’offre *<select name="jobType" value={jobType} onChange={event=>setJobType(event.target.value)}><option value="emploi">Emploi</option><option value="stage">Stage</option></select></label><label>Secteur d’activité *<select required name="sector" defaultValue=""><option value="" disabled>Sélectionnez un secteur</option>{["Administration & RH","Commerce & Vente","Finance & Comptabilité","Informatique & Télécoms","Santé & Social","Industrie & BTP","Transport & Logistique","Éducation & Formation","Autre"].map(item=><option key={item}>{item}</option>)}</select></label><label>Ville *<input required name="city" placeholder="Lomé"/></label><label>Type de contrat *<select required name="contract" defaultValue=""><option value="" disabled>Sélectionnez</option>{["CDI","CDD","Stage","Freelance"].map(item=><option key={item}>{item}</option>)}</select></label><label>Date limite de candidature<input name="deadline" type="date"/></label><label className="wide">Description du poste *<textarea required name="description" rows={5}/></label><label className="wide">Missions et responsabilités *<textarea required name="requirements" rows={4}/></label><label className="wide">Avantages (facultatif)<textarea name="benefits" rows={3}/></label></div></section>
  <section className="submission-section"><h2>3. Rémunération</h2>{jobType==="emploi"?<><p>Le salaire est obligatoire. Indiquez les montants en FCFA et choisissez Net ou Brut.</p><div className="submission-grid"><label>Salaire minimum mensuel *<input required name="salaryMin" type="number" min="1" step="1" placeholder="150000"/></label><label>Salaire maximum mensuel *<input required name="salaryMax" type="number" min="1" step="1" placeholder="250000"/></label><label>Montant exprimé en *<select required name="salaryBasis"><option>Net</option><option>Brut</option></select></label></div></>:<><div className="submission-grid"><label>Le stage est-il rémunéré ? *<select name="stagePaid" defaultValue="yes"><option value="yes">Oui</option><option value="no">Non</option></select></label><label>Indemnité mensuelle (FCFA)<input name="stipend" type="number" min="0" placeholder="Montant si rémunéré"/></label><label>Transport pris en charge ? *<select name="transport" defaultValue=""><option value="" disabled>Sélectionnez</option><option value="yes">Oui</option><option value="no">Non</option></select></label><label>Possibilité d’embauche ? *<select name="hiring" defaultValue=""><option value="" disabled>Sélectionnez</option><option value="yes">Oui</option><option value="no">Non</option></select></label></div><p>Pour un stage non rémunéré, renseignez obligatoirement le transport et l’opportunité d’embauche.</p></>}</section>
  <section className="submission-section"><h2>4. Choisissez un pack</h2><div className="submission-plans">{demoPlans.map(plan=><label className={pack===plan.id?"chosen":""} key={plan.id}><input type="radio" name="pack" checked={pack===plan.id} disabled={plan.id!=="free"} onChange={()=>setPack(plan.id)}/><b>{plan.name}</b><small>{plan.durationDays?`${plan.durationDays} jours`:"Sur mesure"} · {plan.priceFcfa===0?"Gratuit":plan.priceFcfa===null?"Bientôt disponible":"Sur devis"}</small></label>)}</div><p>Les packs payants seront ouverts après la configuration de leurs tarifs et du paiement.</p></section>
  <section className="submission-consent"><label><input required name="consent" value="true" type="checkbox"/>Je confirme que les informations fournies sont exactes et j’accepte le traitement de mes données pour la gestion de cette annonce. *</label>{captchaSiteKey?<div ref={captchaContainer} className="captcha-slot" aria-label="Vérification anti-robot"/>:<p className="privacy-note">La vérification anti-robot sera obligatoire avant l’ouverture publique du dépôt.</p>}</section>
  {error&&<p className="form-error" role="alert">{error}</p>}<button className="btn orange submission-submit" disabled={submitting||Boolean(captchaSiteKey&&!captchaToken)}>{submitting?"Envoi en cours…":"Soumettre l’offre à la vérification　→"}</button><p className="submission-note">L’offre reste privée tant que l’adresse e-mail et l’entreprise ne sont pas vérifiées.</p>
 </form><aside className="workflow-aside"><b>Étapes après l’envoi</b><p>1. Vérification de votre adresse e-mail</p><p>2. Contrôle de l’entreprise et modération de l’annonce</p><p>3. Publication après validation</p><p>Aucun paiement n’est exigé avant la validation par un modérateur.</p></aside></div>
}


