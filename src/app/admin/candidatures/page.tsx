import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { AdminCandidatesManager } from "@/components/admin-candidates-manager";
export default async function AdminCandidatesPage(){
 const jar=await cookies();if(!verifyAdminSession(jar.get(adminCookieName)?.value,process.env.DJOUMMA_ADMIN_SESSION_SECRET))redirect("/admin/connexion");
 return <main className="admin-dashboard"><aside className="admin-sidebar"><a className="admin-brand" href="/admin"><span>D</span><b>DJOUMMA<small>Administration</small></b></a><nav><a href="/admin">⌂　Tableau de bord</a><a href="/admin/offres">▣　Offres d’emploi</a><a className="current" href="/admin/candidatures">♙　Candidatures</a><a href="/admin/entreprises">▥　Entreprises</a><a href="/admin/paiements">₣　Paiements</a><a href="/admin/blog">▤　Blog et conseils</a><a href="/admin/parametres">⚙　Paramètres</a></nav><form action="/api/admin/logout" method="post"><button className="admin-logout">↪　Déconnexion</button></form></aside><section className="admin-main"><header className="admin-topbar"><div><small>ADMINISTRATION · RECRUTEMENT</small><h1>Gestion des candidatures</h1></div><a className="btn outline" href="/admin">←　Tableau de bord</a></header><div className="admin-offers-body"><AdminCandidatesManager/></div><p className="admin-footer-note">Les décisions sont simulées en mémoire de session. Les dossiers réels nécessiteront la base et le stockage sécurisé des pièces jointes.</p></section></main>;
}
