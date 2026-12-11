import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.DJOUMMA_SITE_URL || "http://localhost:3000"),
  title: "DJOUMMA — Emploi et recrutement",
  description: "La plateforme de recrutement et d’employabilité au Togo et en Afrique francophone.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
