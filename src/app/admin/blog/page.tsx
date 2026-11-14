import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-session";
import { AdminBlogManager } from "@/components/admin-blog-manager";
export default async function AdminBlogPage(){
 const jar=await cookies();if(!verifyAdminSession(jar.get(adminCookieName)?.value,process.env.DJOUMMA_ADMIN_SESSION_SECRET))redirect("/admin/connexion");
 return <main className="admin-dashboard"><aside className="admin-sidebar"><a className="admin-brand" href="/admin"><span>D</span><b>DJOUMMA<small>Administration</small></b></a><nav><a href="/admin">⌂　Tableau de bord</a><a href="/admin/offres">▣　Offres d’emploi</a><a href="/admin/candidatures">♙　Candidatures</a><a href="/admin/entreprises">▥　Entreprises</a><a href="/admin/paiements">₣　Paiements</a><a className="current" href="/admin/blog">▤　Blog et conseils</a><a href="/admin/parametres">⚙　Paramètres</a></nav><form action="/api/admin/logout" method="post"><button className="admin-logout">↪　Déconnexion</button></form></aside><section className="admin-main"><header className="admin-topbar"><div><small>ADMINISTRATION · CONTENUS</small><h1>Blog et conseils carrière</h1></div><a className="btn outline" href="/admin">←　Tableau de bord</a></header><div className="admin-offers-body"><AdminBlogManager/></div><p className="admin-footer-note">Le stockage, les images et la publication permanente seront activés avec le backend éditorial.</p></section></main>;
}
