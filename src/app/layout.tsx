import type { Metadata, Viewport } from "next";
import { Radio_Canada_Big } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import EnteteSite from "@/components/EnteteSite";
import PiedDePage from "@/components/PiedDePage";
import ScrollToTop from "@/components/ScrollToTop";
import SuiviParcours from "@/components/SuiviParcours";
import HorsEspaceClient from "@/components/HorsEspaceClient";
import HorsSimulateur from "@/components/HorsSimulateur";
import PrechargementDiffere from "@/components/PrechargementDiffere";
import { VignettesManquantes } from "@/components/VignettesManquantes";
import { LocalBusinessSchema, OrganizationSchema } from "@/components/JsonLd";

import { DELAI_REPONSE } from "@/lib/offre";
import { ENTREPRISE } from "@/lib/entreprise";
import BaliseGoogle from "@/components/BaliseGoogle";
import BarreDuBas from "@/components/BarreDuBas";
import { IMAGE_PARTAGE } from "@/lib/partage";
/**
 * Site 4.0 : une seule famille, Radio Canada Big, pour les titres et le texte (docs/DESIGN.md dit pourquoi elle plutôt
 * que Host Grotesk). Police variable (400 à 700) téléchargée au build et servie par le site (next/font) : un seul
 * fichier, aucun appel à Google depuis le navigateur. `display: swap`, préchargée, avec une police de repli ajustée
 * contre le décalage au chargement. Le jeton --font-sans de globals.css pointe sur cette variable.
 */
const police = Radio_Canada_Big({ subsets: ["latin"], variable: "--font-site", display: "swap" });

/**
 * Site 3.0 (lot F3) : une seule adresse du site, `ENTREPRISE.site` (https://coverswap.fr, l'hôte gardé : le www et
 * l'adresse vercel.app de production y redirigent en 301, vercel.json). Aucune adresse canonique par défaut ici :
 * chaque page pose la sienne (`metadonneesPage`) ; la 404 et les pages privées n'en ont pas (avant, elles héritaient
 * de celle de l'accueil).
 */
const SITE_URL = ENTREPRISE.site;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CoverSwap — Covering adhésif, rénovation en une journée",
    template: "%s | CoverSwap",
  },
  // Relecture des phases D, E, F : 155 signes au plus, comme toutes les descriptions (elle n'était lue que sur la 404).
  description: `Cuisine, salle de bain, meubles rénovés en une journée par covering adhésif, posé sur place. Simulation et devis gratuits ${DELAI_REPONSE}.`,
  keywords:
    "covering adhésif, rénovation cuisine, covering salle de bain, covering meubles, revêtement adhésif, simulation IA, rénovation rapide",
  applicationName: "CoverSwap",
  authors: [{ name: "Lucas Villemin", url: SITE_URL }],
  creator: "CoverSwap",
  publisher: "CoverSwap",
  openGraph: {
    title: "CoverSwap — Covering adhésif, rénovation en une journée",
    description:
      `Cuisine, salle de bain et meubles rénovés en une journée. Simulation gratuite sur votre photo, devis gratuit ${DELAI_REPONSE}.`,
    url: SITE_URL,
    siteName: "CoverSwap",
    locale: "fr_FR",
    type: "website",
    // Site 3.0 (lot F2) : l'image du site, une seule source (`lib/partage`) ; chaque page pose la sienne (`metadonneesPage`).
    images: [
      {
        url: IMAGE_PARTAGE.url,
        width: IMAGE_PARTAGE.largeur,
        height: IMAGE_PARTAGE.hauteur,
        alt: "CoverSwap — Covering adhésif, rénovation en une journée",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CoverSwap — Covering adhésif, rénovation en une journée",
    description: "Cuisine, salle de bain et meubles rénovés en une journée. Simulation gratuite sur votre photo.",
    images: [IMAGE_PARTAGE.url],
  },
  // Lot F7 : l'icône de l'onglet en 64 px (2 Ko, `scripts/generate-assets.mjs`) — le navigateur la demande pendant le
  // chargement de chaque page ; le logo de 512 px (12 Ko) reste celui de l'écran d'accueil.
  icons: {
    icon: { url: "/icone-64.png", type: "image/png", sizes: "64x64" },
    apple: "/logo.png",
  },
  robots: {
    index: true,
    follow: true,
  },
};

/** La couleur de la barre du navigateur = le fond de la page (jeton --color-fond, vérifié par theme.test.ts) ; l'espace client (/e/…) a la même. */
export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={police.variable}>
      <body className="bg-fond font-sans text-encre antialiased">
        {/* Tout ce qui suit disparaît sur l'espace client (/e/…) : page privée, sans suivi de parcours ni habillage commercial. */}
        {/* Mission 16 (partie 6) : aucun script tiers ni cookie de mesure (GTM, GA4, pixel Meta, Clarity et Vercel Analytics retirés,
            plus de bandeau cookies). La seule mesure est première partie et sans cookie : SuiviParcours → CRM. */}
        <HorsEspaceClient>
          <LocalBusinessSchema />
          <OrganizationSchema />
          <Suspense fallback={null}>
            <ScrollToTop />
          </Suspense>
          <Suspense fallback={null}>
            <SuiviParcours />
          </Suspense>
          {/* Mission de décembre 2026 (lot 11) : la balise Google, seulement avec son identifiant ET le consentement du visiteur. */}
          <BaliseGoogle />
          {/* Le simulateur a son propre en-tête (retour, étape). */}
          <HorsSimulateur>
            <EnteteSite />
          </HorsSimulateur>
        </HorsEspaceClient>
        <main id="main-content">{children}</main>
        {/* Lot F7 : le préchargement des liens, au geste puis après le chargement (les liens ne préchargent plus seuls). */}
        <PrechargementDiffere />
        {/* Un échantillon que le CRM n'a pas encore : sa couleur, jamais l'icône d'image cassée. */}
        <VignettesManquantes />
        <HorsEspaceClient>
          <PiedDePage />
          {/* Site 4.0 : « Être rappelé » et « Simuler ma cuisine », collés en bas du téléphone ; le simulateur a ses propres boutons. */}
          <HorsSimulateur>
            <BarreDuBas />
          </HorsSimulateur>
        </HorsEspaceClient>
      </body>
    </html>
  );
}
