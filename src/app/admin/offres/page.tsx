import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { AdminOffersManager } from "@/components/admin-offers-manager";
import { PublicFooter } from "@/components/site-shell";

export default async function AdminOffersPage(){
 const jar=await cookies();if(!verifyAdminSession(jar.get(adminCookieName)?.value,process.env.DJOUMMA_ADMIN_SESSION_SECRET))redirect("/admin/connexion");
 return <main className="admin-dashboard"><aside className="admin-sidebar"><a className="admin-brand" href="/admin"><span>D</span><b>DJOUMMA<small>Administration</small></b></a><nav><a href="/admin">⌂　Tableau de bord</a><a className="current" href="/admin/offres">▣　Offres d’emploi</a><a href="/admin/candidatures">♙　Candidatures</a><a href="/admin/entreprises">▥　Entreprises</a><a href="/admin/paiements">₣　Paiements</a><a href="/admin/blog">▤　Blog et conseils</a><a href="/admin/parametres">⚙　Paramètres</a></nav><form action="/api/admin/logout" method="post"><button className="admin-logout">↪　Déconnexion</button></form></aside><section className="admin-main"><header className="admin-topbar"><div><small>ADMINISTRATION · MODÉRATION</small><h1>Gestion des offres d’emploi</h1></div><a className="btn outline" href="/admin">←　Tableau de bord</a></header><div className="admin-offers-body"><AdminOffersManager/></div><p className="admin-footer-note">Modération prévue avant publication. Toute décision devra être journalisée une fois le backend connecté.</p></section></main>;
}
