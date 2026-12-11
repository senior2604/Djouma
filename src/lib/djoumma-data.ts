export type Job = {
  id: string; slug: string; title: string; company: string; sector: string;
  city: string; contract: "CDI" | "CDD" | "Stage" | "Freelance";
  salaryMin: number; salaryMax: number; salaryBasis: "Net" | "Brut";
  publishedAt: string; status: "published" | "pending" | "expired";
  description?: string; requirements?: string; benefits?: string; jobType?: "emploi" | "stage"; deadline?: string;
};

export type Company = { id: string; name: string; city: string; sector: string; verified: boolean };
export type Article = { slug: string; title: string; category: string; excerpt: string; publishedAt: string; readingMinutes: number };

// Jeu de données commun de démonstration. Remplacer l’implémentation de ce module par Supabase
// conservera les mêmes formes de données côté interface.
export const demoCompanies: Company[] = [
  { id: "togocom", name: "Togocom", city: "Lomé", sector: "Télécoms", verified: true },
  { id: "orabank", name: "Orabank", city: "Lomé", sector: "Finance", verified: true },
  { id: "swissport", name: "Swissport Togo", city: "Lomé", sector: "Transport", verified: true },
  { id: "linkera", name: "Linkera Group", city: "Lomé", sector: "Marketing", verified: false },
];
export const demoJobs: Job[] = [
  { id: "job-001", slug: "chargee-clientele-togocom", title: "Chargé(e) de clientèle", company: "Togocom", sector: "Télécoms", city: "Lomé", contract: "CDI", salaryMin: 300000, salaryMax: 450000, salaryBasis: "Net", publishedAt: "2026-11-05", status: "published" },
  { id: "job-002", slug: "assistant-comptable-orabank", title: "Assistant(e) comptable", company: "Orabank", sector: "Finance", city: "Lomé", contract: "CDD", salaryMin: 250000, salaryMax: 350000, salaryBasis: "Net", publishedAt: "2026-11-04", status: "pending" },
  { id: "job-003", slug: "agent-escale-swissport", title: "Agent d’escale", company: "Swissport Togo", sector: "Aéroportuaire", city: "Lomé", contract: "CDI", salaryMin: 400000, salaryMax: 600000, salaryBasis: "Brut", publishedAt: "2026-11-03", status: "expired" },
  { id: "job-004", slug: "assistant-marketing-linkera", title: "Assistant(e) marketing", company: "Linkera Group", sector: "Marketing", city: "Lomé", contract: "Stage", salaryMin: 150000, salaryMax: 250000, salaryBasis: "Net", publishedAt: "2026-11-02", status: "published" },
];
export const demoArticles: Article[] = [
  { slug: "rediger-un-cv", title: "Comment rédiger un CV qui attire l’attention ?", category: "CV & lettre de motivation", excerpt: "Les éléments essentiels pour un CV clair, impactant et adapté au marché de l’emploi.", publishedAt: "2026-06-12", readingMinutes: 5 },
  { slug: "chercher-un-emploi-au-togo", title: "Où et comment chercher un emploi au Togo ?", category: "Recherche d’emploi", excerpt: "Des pistes pratiques pour organiser sa recherche et repérer les offres sérieuses.", publishedAt: "2026-06-10", readingMinutes: 4 },
];
export const formatSalary = (job: Job) => `${job.salaryMin.toLocaleString("fr-FR")} – ${job.salaryMax.toLocaleString("fr-FR")} FCFA ${job.salaryBasis.toLowerCase()}`;
export type RecruitingPlan = { id: string; name: string; durationDays: number | null; priceFcfa: number | null; description: string; features: string[] };
export const demoPlans: RecruitingPlan[] = [
  { id: "free", name: "Offre gratuite", durationDays: 7, priceFcfa: 0, description: "Testez DJOUMMA et publiez votre première offre.", features: ["1 offre active à la fois", "Visibilité standard", "Gestion des candidatures"] },
  { id: "boost", name: "Offre Boost", durationDays: 14, priceFcfa: null, description: "Augmentez votre visibilité et touchez plus de candidats.", features: ["Repositionnement en tête", "Badge Sponsorisé", "Diffusion sur les réseaux sociaux"] },
  { id: "premium", name: "Offre Premium", durationDays: 30, priceFcfa: null, description: "Gagnez en visibilité avec un accompagnement de présélection.", features: ["Avantages Boost", "Présélection de 5 CV", "Livraison sous 5 jours ouvrés"] },
  { id: "recruitment", name: "Recrutement sur mesure", durationDays: null, priceFcfa: null, description: "Confiez le processus de recrutement à l’équipe DJOUMMA.", features: ["Sourcing des profils", "Tri et entretiens", "Suivi personnalisé"] },
];

