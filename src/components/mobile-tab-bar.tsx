"use client";

import { usePathname } from "next/navigation";

const tabs = [
  { label: "Accueil", href: "/", icon: "⌂", key: "home" },
  { label: "Offres", href: "/offres", icon: "▤", key: "jobs" },
  { label: "Entreprises", href: "/entreprises", icon: "▥", key: "companies" },
  { label: "Conseils", href: "/conseils", icon: "✦", key: "advice" },
  { label: "Déposer", href: "/publier-une-offre", icon: "+", key: "submit" },
];

function activeTab(pathname: string) {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/offres")) return "jobs";
  if (pathname.startsWith("/entreprises")) return "companies";
  if (pathname.startsWith("/conseils")) return "advice";
  if (pathname.startsWith("/publier-une-offre")) return "submit";
  if (pathname.startsWith("/espace-entreprise")) return "companies";
  return "";
}

export function MobileTabBar() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/admin")) return null;
  const current = activeTab(pathname);

  return <nav className="mobile-tabbar" aria-label="Navigation principale mobile"><ul>{tabs.map(tab => {
    const active = current === tab.key;
    return <li key={tab.key}><a href={tab.href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}><span className={`mobile-tab-icon mobile-tab-icon-${tab.key}`} aria-hidden="true">{tab.icon}</span><span>{tab.label}</span></a></li>;
  })}</ul></nav>;
}
