"use client";
import { useEffect, useState } from "react";
export function JobShareActions({ title, shareUrl }: { title: string; shareUrl?: string }) {
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");
  const [nativeShare, setNativeShare] = useState(false);
  useEffect(() => { setUrl(shareUrl ? new URL(shareUrl, window.location.origin).toString() : `${window.location.origin}${window.location.pathname}`); setNativeShare(typeof navigator.share === "function"); }, [shareUrl]);
  const encodedUrl = encodeURIComponent(url), encodedText = encodeURIComponent(`${title} — Découvrez cette offre sur DJOUMMA`);
  async function copy() {
    try { await navigator.clipboard.writeText(url); setMessage("Lien copié. Vous pouvez le partager."); }
    catch { setMessage(url); }
  }
  async function share() {
    if (!url) return;
    if (navigator.share) { try { await navigator.share({ title, text: "Découvrez cette offre d’emploi sur DJOUMMA", url }); } catch { /* L’utilisateur a fermé le panneau de partage. */ } }
    else await copy();
  }
  return <section className="job-share" aria-label="Partager cette offre"><b>Partager cette offre</b><button className="btn outline small" type="button" onClick={()=>void share()} disabled={!url}>{nativeShare?"Partager…":"Copier le lien"}</button><button className="btn outline small" type="button" onClick={()=>void copy()} disabled={!url}>Copier le lien</button><div className="job-share-links"><a href={url?`https://wa.me/?text=${encodedText}%20${encodedUrl}`:"#"} aria-disabled={!url} target="_blank" rel="noreferrer">WhatsApp</a><a href={url?`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`:"#"} aria-disabled={!url} target="_blank" rel="noreferrer">Facebook</a><a href={url?`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`:"#"} aria-disabled={!url} target="_blank" rel="noreferrer">LinkedIn</a></div>{message&&<span role="status">{message}</span>}</section>;
}
