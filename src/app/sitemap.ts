import type { MetadataRoute } from 'next';
import { articles } from '@/data/blog-articles';
import { ZONES, getZoneSlug } from '@/data/zones';
import { PRESTATIONS, lienPrestation } from '@/data/prestations';
import { ENTREPRISE } from '@/lib/entreprise';
import { VILLES_FRANCE } from '@/data/villes-france';
import { ZONES_HERAULT_AJOUTS, ZONES_NANCY } from '@/data/zones-decembre';
import { cheminFamille } from '@/lib/familles-matieres';
import { fichesIndexees } from '@/lib/indexation-matieres';
import { lienMatiere } from '@/lib/matieres-vedettes';
import { SLUGS_FAMILLES } from '@/lib/pages-familles';

/**
 * Sitemap dynamique CoverSwap (mission 16, partie 5 : les six pages du tunnel, les pages par pièce, les zones, les
 * guides, les pages légales). Aucune adresse redirigée (`next.config.ts › redirects`) n'y figure : /devis, /blog,
 * /prestations, /revetements, /prestations/professionnel (test : src/app/sitemap.test.ts).
 *
 * Bonnes pratiques :
 *  - `lastModified` figé à une date fixe par URL (pas Date.now à chaque build)
 *    pour éviter que Google interprète tout le site comme "constamment modifié".
 *  - Priorités : 1.0 (accueil), 0.9 (simulateur, zones — SEO local), 0.8 (matières, réalisations, comment ça marche,
 *    pro, pages par pièce), 0.7 (contact, index des zones, familles de matières), 0.5 (guides, fiches de matière),
 *    0.3 (légal).
 *
 * Site 3.0 (lot D5) : les familles de matières (`/matieres/<famille>`) et les fiches indexées
 * (`fichesIndexees` : les matières vues dans une ambiance et les vedettes) ; les autres fiches sont servies en
 * `noindex, follow` et n'y figurent pas. Une référence arrêtée n'y est plus. Leur date est celle du relevé du catalogue (`DATE_CATALOGUE`).
 * Lot G2 : `LAST_BUILD` passe au jour de la mise en ligne du site 3.0 (le 6 octobre 2026) — toutes les pages ont
 * changé (gabarit, textes, images) ; les guides gardent leur propre date de modification.
 */
const LAST_BUILD = new Date('2026-10-06T00:00:00Z');
const DATE_CATALOGUE = new Date('2026-12-27T00:00:00Z');
/** Mission de décembre 2026 (lot 11) : les villes ajoutées (Hérault, Grand Nancy) et les grandes villes de France. */
export const DATE_DECEMBRE = new Date('2026-12-14T00:00:00Z');
/** Les pages retouchées depuis (leur FAQ, le 27/12/2026) : leur date avance, pas celle du site. */
const MODIFIEES = new Set(['/comment-ca-marche', '/prestations/cuisine', '/prestations/salle-de-bain', '/prestations/meubles']);
const DATE_MODIFIEES = new Date('2026-12-27T00:00:00Z');
const datePage = (chemin: string) => (MODIFIEES.has(chemin) ? DATE_MODIFIEES : LAST_BUILD);
const AJOUTEES = new Set([...ZONES_HERAULT_AJOUTS, ...ZONES_NANCY].map((z) => z.slug));

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = ENTREPRISE.site;

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: LAST_BUILD, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/simulateur`, lastModified: LAST_BUILD, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/matieres`, lastModified: LAST_BUILD, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/realisations`, lastModified: LAST_BUILD, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/inspirations`, lastModified: LAST_BUILD, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/comment-ca-marche`, lastModified: datePage('/comment-ca-marche'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/pro`, lastModified: LAST_BUILD, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: LAST_BUILD, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/zones`, lastModified: LAST_BUILD, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/mentions-legales`, lastModified: LAST_BUILD, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/politique-confidentialite`, lastModified: LAST_BUILD, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/cgv`, lastModified: LAST_BUILD, changeFrequency: 'yearly', priority: 0.3 },
  ];

  /** Pages par pièce (cuisine, salle de bain, meubles) et vitrages ; « professionnel » est devenue /pro (ci-dessus). */
  const prestationPages: MetadataRoute.Sitemap = PRESTATIONS.filter((p) => p.slug !== 'professionnel').map((p) => ({
    url: `${baseUrl}${lienPrestation(p.slug)}`,
    lastModified: datePage(lienPrestation(p.slug)),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  /** Pages locales (zones) — priorité haute (0.9) : forte intention de recherche locale. */
  const zonePages: MetadataRoute.Sitemap = ZONES.map((zone) => ({
    url: `${baseUrl}/zones/${getZoneSlug(zone)}`,
    lastModified: AJOUTEES.has(zone.slug) ? DATE_DECEMBRE : LAST_BUILD,
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }));

  const blogPages: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${baseUrl}/blog/${article.slug}`,
    lastModified: new Date(article.dateModifiedIso),
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }));

  /** Les familles de matières (produit : « film adhésif effet marbre », « adhésif cuisine imitation bois »). */
  const famillePages: MetadataRoute.Sitemap = SLUGS_FAMILLES.map((famille) => ({
    url: `${baseUrl}${cheminFamille(famille)}`,
    lastModified: DATE_CATALOGUE,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  /** Les fiches indexées, et seulement elles. */
  const fichePages: MetadataRoute.Sitemap = fichesIndexees().map((ref) => ({
    url: `${baseUrl}${lienMatiere(ref)}`,
    lastModified: DATE_CATALOGUE,
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }));

  /** Les grandes villes de France (rénovation de cuisine) : une page propre à chaque ville. */
  const villesFrance: MetadataRoute.Sitemap = VILLES_FRANCE.map((v) => ({
    url: `${baseUrl}/renovation-cuisine/${v.slug}`,
    lastModified: DATE_DECEMBRE,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...staticPages, ...prestationPages, ...zonePages, ...villesFrance, ...blogPages, ...famillePages, ...fichePages];
}
