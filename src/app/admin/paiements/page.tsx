import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { AdminPaymentsManager } from "@/components/admin-payments-manager";
export default async function AdminPaymentsPage(){
 const jar=await cookies();if(!verifyAdminSession(jar.get(adminCookieName)?.value,process.env.DJOUMMA_ADMIN_SESSION_SECRET))redirect("/admin/connexion");
 return <main className="admin-dashboard"><aside className="admin-sidebar"><a className="admin-brand" href="/admin"><span>D</span><b>DJOUMMA<small>Administration</small></b></a><nav><a href="/admin">⌂　Tableau de bord</a><a href="/admin/offres">▣　Offres d’emploi</a><a href="/admin/candidatures">♙　Candidatures</a><a href="/admin/entreprises">▥　Entreprises</a><a className="current" href="/admin/paiements">₣　Paiements</a><a href="/admin/blog">▤　Blog et conseils</a><a href="/admin/parametres">⚙　Paramètres</a></nav><form action="/api/admin/logout" method="post"><button className="admin-logout">↪　Déconnexion</button></form></aside><section className="admin-main"><header className="admin-topbar"><div><small>ADMINISTRATION · FINANCES</small><h1>Paiements et offres</h1></div><a className="btn outline" href="/admin">←　Tableau de bord</a></header><div className="admin-offers-body"><AdminPaymentsManager/></div><p className="admin-footer-note">Le suivi réel demandera un prestataire de paiement, la confirmation serveur des transactions et la persistance en base.</p></section></main>;
}
