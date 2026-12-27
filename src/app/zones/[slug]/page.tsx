import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/LienSite";
import { AppelFinal } from "@/components/AppelFinal";
import { BandeauCuisines } from "@/components/BandeauCuisines";
import { QuestionsPrestation } from "@/components/BlocsPrestation";
import { classesPuce } from "@/components/base/Puce";
import { FAQSchema, ServiceSchema } from "@/components/JsonLd";
import { CarteRealisation } from "@/components/CarteRealisation";
import { OuverturePage } from "@/components/OuverturePage";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { ENTREPRISE } from "@/lib/entreprise";
import { versEtudeReelle } from "@/lib/etude-de-cas";
import { metadonneesPage } from "@/lib/metadonnees";
import { chargerPublications, type Publication } from "@/lib/publications";
import { descriptionVille, titreVille } from "../textes-seo";
import { ZONES, getZoneSlug, getZoneBySlug, secteurDe } from "@/data/zones";
import { DELAI_RENDU, DELAI_REPONSE, DUREE_POSE, GARANTIE, NB_REFERENCES, texteOffre } from "@/lib/offre";

/**
 * Les pages locales (8 villes, mission 16, partie 5) : adresses et textes conservés, thème clair, bouton principal
 * « Simuler ma cuisine ». Balisage : un `Service` par ville (`areaServed` : la ville ; `provider` : l'entreprise par son
 * `@id`, déclarée une fois dans le gabarit) — plus de seconde fiche `LocalBusiness` par ville (nom et coordonnées de
 * centre-ville concurrents de la vraie fiche). Délais, garantie, durée : `offre.ts`.
 * Site 3.0 (lot F5, maillage) : la ville mène à ses prestations et à ses réalisations — les chantiers publiés par le
 * CRM dans cette ville (trois au plus, relus toutes les cinq minutes), sinon une phrase honnête, et toujours
 * `/realisations`.
 * Site 4.0 (lot 6) : l'ouverture tient en un écran de téléphone (le titre garde ses mots, sa seconde moitié en plus petit),
 * puis les avant / après d'ambiance de l'accueil, dits comme tels. Ce qui distingue la ville suit : sa présentation, ses
 * quartiers, son habitat, ses questions. « Être rappelé » : `depuis=zone-<ville>` (docs/SUIVI.md).
 */
export const revalidate = 300;

/** Les réalisations montrées sur une page de ville, au plus. */
export const REALISATIONS_VILLE_MAX = 3;
const VERS_REALISATIONS = (
  <Lien href="/realisations" variante="clair">
    Voir nos réalisations
  </Lien>
);
const sansAccents = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** Les réalisations publiées (avec une photo après) faites dans cette ville, dans l'ordre du CRM. */
export function realisationsDeLaVille(ville: string, realisations: readonly Publication[]): Publication[] {
  return realisations.filter((p) => p.type === "REALISATION" && !!p.photoApres && !!p.ville && sansAccents(p.ville) === sansAccents(ville)).slice(0, REALISATIONS_VILLE_MAX);
}

/* ──────────────────────────────────────────────────────────────────
   STATIC GENERATION — pré-build des 8 pages au build time
────────────────────────────────────────────────────────────────── */
export async function generateStaticParams() {
  return ZONES.map((z) => ({ slug: getZoneSlug(z) }));
}

/* ──────────────────────────────────────────────────────────────────
   METADATA — title / description / OG / canonical par ville
────────────────────────────────────────────────────────────────── */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const zone = getZoneBySlug(slug);
  if (!zone) return {};

  return {
    ...metadonneesPage({
      titre: titreVille(zone.ville),
      description: descriptionVille(zone.ville, zone.codePostal),
      chemin: `/zones/${getZoneSlug(zone)}`,
    }),
    keywords: `covering ${zone.ville}, rénovation cuisine ${zone.ville}, covering adhésif ${zone.ville}, relooking meubles ${zone.ville}, film adhésif ${zone.ville}, Cover Styl ${zone.ville}, covering ${secteurDe(zone).departement}, covering ${secteurDe(zone).region}`,
    robots: { index: true, follow: true },
  };
}

/* ──────────────────────────────────────────────────────────────────
   PAGE
────────────────────────────────────────────────────────────────── */
export default async function ZonePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const zone = getZoneBySlug(slug);
  if (!zone) notFound();

  // Mission de décembre (lot 11) : les autres villes du même secteur (Hérault, ou Grand Nancy) ; la base et la région suivent.
  const secteur = secteurDe(zone);
  const otherZones = ZONES.filter((z) => z.slug !== zone.slug && secteurDe(z).base === secteur.base);
  const nancy = zone.secteur === "NANCY";
  const { realisations } = await chargerPublications();
  const chantiers = realisationsDeLaVille(zone.ville, realisations);
  const depuis = `zone-${zone.slug}`;
  const url = `${ENTREPRISE.site}/zones/${getZoneSlug(zone)}`;

  const prestationsVille = [
    { href: "/prestations/cuisine", title: `Covering Cuisine à ${zone.ville}`, desc: "Plans de travail, crédences, façades de meubles. Effet marbre, bois, béton." },
    { href: "/prestations/salle-de-bain", title: `Covering SDB à ${zone.ville}`, desc: "Carrelage mural, meubles vasque, portes : rénovation sans dépose." },
    { href: "/prestations/meubles", title: `Covering Meubles à ${zone.ville}`, desc: "Dressing, bibliothèque, commodes : seconde vie à votre mobilier." },
    { href: "/pro", title: `Covering Pro à ${zone.ville}`, desc: "Bureaux, comptoirs, vitrines : modernisation rapide de vos locaux." },
    { href: "/prestations/vitrages", title: `Covering Vitrages à ${zone.ville}`, desc: "Films décoratifs, occultants, dépoli sur mesure pour vitres et baies." },
    { href: "/matieres", title: "Catalogue Cover Styl'", desc: `Parcourez les ${NB_REFERENCES} références : bois, pierre, métal, textile, couleurs unies.` },
  ];

  return (
    <div className="bg-fond">
      <ServiceSchema
        name={`Covering adhésif à ${zone.ville}`}
        description={`Rénovation par revêtement adhésif Cover Styl' à ${zone.ville} : cuisines, salles de bain, meubles, surfaces professionnelles. Pose en ${DUREE_POSE}, ${NB_REFERENCES} références disponibles.`}
        url={url}
        zone={{ "@type": "City", name: zone.ville }}
      />
      <FAQSchema faqs={zone.faqLocale.map((f) => ({ q: f.q, a: texteOffre(f.a) }))} />

      <OuverturePage
        fil={[{ label: "Accueil", href: "/" }, { label: "Zones d'intervention", href: "/zones" }, { label: `Covering ${zone.ville}`, href: `/zones/${getZoneSlug(zone)}` }]}
        titre={
          <>
            Covering adhésif à {zone.ville}
            <span className="sr-only">.</span>{" "}
            <span className="titre-3 mt-2 block text-encre-2">Cuisine, salle de bain, meubles&nbsp;: rénovés en {DUREE_POSE}</span>
          </>
        }
        intro={
          <>
            Nous intervenons à {zone.ville} et {nancy ? "dans tout le Grand Nancy" : "dans toute la métropole"} avec le covering adhésif Cover Styl&apos;&nbsp;: pose en {DUREE_POSE}, {NB_REFERENCES} références au catalogue, revêtement garanti {GARANTIE} par son fabricant.
          </>
        }
        action={{ href: "/simulateur?projet=cuisine", libelle: "Simuler ma cuisine", depuis }}
      >
        <p className="mt-3 text-[15px] text-encre-2 md:mt-6">
          {nancy ? "Intervention dans le Grand Nancy" : zone.distanceKm === 0 ? "Basés à Pérols, chez vous" : `Basés à Pérols, à ${zone.distanceKm} km`} · Devis gratuit {DELAI_REPONSE}
        </p>
      </OuverturePage>

      {/* Les vrais chantiers de la ville d'abord ; sans chantier, une phrase honnête sous les ambiances. Toujours /realisations. */}
      {chantiers.length > 0 ? (
        <Section id="realisations" large titre={`Nos réalisations à ${zone.ville}`} intro={`Photos prises à la fin de nos chantiers à ${zone.ville}, publiées avec l'accord des clients.`}>
          <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {chantiers.map((p) => (
              <CarteRealisation key={p.id} etude={versEtudeReelle(p)} />
            ))}
          </div>
          <div className="mt-8">{VERS_REALISATIONS}</div>
        </Section>
      ) : null}
      <BandeauCuisines immediat={chantiers.length === 0}>
        {chantiers.length > 0 ? null : (
          <div id="realisations" className="mt-10">
            <h3 className="titre-3 text-encre">Nos réalisations</h3>
            <p className="texte-2 mt-1 mb-4 max-w-2xl">Les photos de nos chantiers paraissent sur la page Réalisations, avec l&apos;accord des clients. Vous y trouverez aussi des avant / après en ambiance, étiquetés comme tels.</p>
            {VERS_REALISATIONS}
          </div>
        )}
      </BandeauCuisines>

      <Section titre={`Le covering Cover Styl' à ${zone.ville}`} differee>
        <div className="texte space-y-4 text-encre-2">
          {texteOffre(zone.intro)
            .split(/\n+/)
            .filter(Boolean)
            .map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
        </div>
        <h3 className="titre-3 mt-8 text-encre">Quartiers et secteurs couverts à {zone.ville}</h3>
        <p className="texte-2 mt-1">{zone.quartiers.join(", ")}.</p>
        <p className="texte-2 mt-2">
          Votre quartier ne figure pas dans la liste&nbsp;? Nous intervenons sur l&apos;ensemble du territoire de {zone.ville} et de ses communes voisines.{" "}
          <Link href="/contact" className="text-encre underline underline-offset-4">
            Contactez-nous pour confirmer
          </Link>
          .
        </p>
      </Section>

      <Section large differee titre={`Nos prestations covering à ${zone.ville}`}>
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {prestationsVille.map((p) => (
            <Link key={p.href} href={p.href} className="group block">
              <h3 className="titre-3 text-encre underline decoration-trait underline-offset-4 group-hover:decoration-encre">{p.title}</h3>
              <p className="texte-2 mt-1">{p.desc}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section differee titre={`Pourquoi choisir CoverSwap à ${zone.ville} ?`}>
        <div className="texte space-y-4 text-encre-2">
          <p>{texteOffre(zone.pourquoi)}</p>
          <p>
            <strong className="text-encre">Type d&apos;habitat couvert à {zone.ville}&nbsp;:</strong> {zone.habitat}.
          </p>
        </div>
      </Section>

      <Section differee titre={`Questions fréquentes à ${zone.ville}`}>
        <QuestionsPrestation faq={zone.faqLocale.map((f) => ({ q: f.q, a: texteOffre(f.a) }))} />
      </Section>

      <Section large differee titre="Autres zones d'intervention CoverSwap" intro={nancy ? `Nous intervenons aussi dans ces communes proches de ${zone.ville}, dans tout le Grand Nancy.` : `Nous intervenons aussi dans ces villes proches de ${zone.ville} et partout en Hérault & Occitanie.`}>
        <div className="flex flex-wrap gap-2">
          {otherZones.map((z) => (
            <Link key={z.slug} href={`/zones/${getZoneSlug(z)}`} className={classesPuce()}>
              Covering {z.ville}
            </Link>
          ))}
        </div>
      </Section>

      <AppelFinal
        titre={`Votre projet covering à ${zone.ville} commence ici`}
        intro={`Envoyez-nous une photo : le rendu arrive en ${DELAI_RENDU}, le devis détaillé ${DELAI_REPONSE}. Sans engagement, et la visite n'est pas obligatoire.`}
        href="/simulateur?projet=cuisine"
        libelle="Simuler ma cuisine"
        depuis={depuis}
      >
        <Lien href={ENTREPRISE.reseaux.whatsapp} target="_blank" rel="noopener noreferrer" variante="sur-encre">
          Écrire sur WhatsApp
        </Lien>
      </AppelFinal>
    </div>
  );
}
