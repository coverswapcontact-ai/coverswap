import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/LienSite";
import Breadcrumb from "@/components/Breadcrumb";
import { QuestionsPrestation } from "@/components/BlocsPrestation";
import { Carte } from "@/components/base/Carte";
import { classesPuce } from "@/components/base/Puce";
import { FAQSchema, ServiceSchema } from "@/components/JsonLd";
import { CarteRealisation } from "@/components/CarteRealisation";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { ENTREPRISE } from "@/lib/entreprise";
import { versEtudeReelle } from "@/lib/etude-de-cas";
import { metadonneesPage } from "@/lib/metadonnees";
import { chargerPublications, type Publication } from "@/lib/publications";
import { descriptionVille, titreVille } from "../textes-seo";
import { ZONES, getZoneSlug, getZoneBySlug, secteurDe } from "@/data/zones";
import { DELAI_RENDU, DELAI_REPONSE, DELAI_REPONSE_COURT, DUREE_POSE, GARANTIE, NB_REFERENCES, texteOffre } from "@/lib/offre";

/**
 * Les pages locales (8 villes, mission 16, partie 5) : adresses et textes conservés, thème clair, bouton principal
 * « Simuler ma cuisine ». Balisage : un `Service` par ville (`areaServed` : la ville ; `provider` : l'entreprise par son
 * `@id`, déclarée une fois dans le gabarit) — plus de seconde fiche `LocalBusiness` par ville (nom et coordonnées de
 * centre-ville concurrents de la vraie fiche). Délais, garantie, durée : `offre.ts`.
 * Site 3.0 (lot F5, maillage) : la ville mène à ses prestations et à ses réalisations — les chantiers publiés par le
 * CRM dans cette ville (trois au plus, relus toutes les cinq minutes), sinon une phrase honnête, et toujours
 * `/realisations`.
 */
export const revalidate = 300;

/** Les réalisations montrées sur une page de ville, au plus. */
export const REALISATIONS_VILLE_MAX = 3;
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

      {/* ══════════════════ OUVERTURE ══════════════════ */}
      <section className="px-5 pt-6 pb-2 md:px-6 md:pt-12">
        <div className="mx-auto max-w-6xl">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Zones d'intervention", href: "/zones" }, { label: `Covering ${zone.ville}`, href: `/zones/${getZoneSlug(zone)}` }]} />
          <h1 className="titre-1 max-w-4xl text-encre">Covering adhésif à {zone.ville} — Cuisine, salle de bain, meubles&nbsp;: rénovés en {DUREE_POSE}</h1>
          <p className="texte mt-4 mb-8 max-w-3xl text-encre-2">
            Vous habitez {zone.ville} et souhaitez moderniser votre cuisine, salle de bain ou vos meubles sans
            engager de gros travaux&nbsp;? Nous intervenons à {zone.ville} et {nancy ? "dans tout le Grand Nancy" : "dans toute la métropole"} avec le covering
            adhésif Cover Styl&apos;&nbsp;: pose en {DUREE_POSE}, {NB_REFERENCES} références au catalogue, garanti {GARANTIE}.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Lien href="/simulateur?projet=cuisine" doubleBarre>
              Simuler ma cuisine
            </Lien>
            <Lien href="/contact" variante="clair">
              Devis gratuit {DELAI_REPONSE}
            </Lien>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-encre-2">
            <li>{nancy ? "Intervention dans le Grand Nancy" : zone.distanceKm === 0 ? "Basés à Pérols, chez vous" : `Basés à Pérols, à ${zone.distanceKm} km`}</li>
            <li>Devis {DELAI_REPONSE}</li>
            <li>Garanti {GARANTIE} Cover Styl&apos;</li>
          </ul>
        </div>
      </section>

      {/* ══════════════════ INTRO + QUARTIERS ══════════════════ */}
      <Section titre={`Le covering Cover Styl' à ${zone.ville}`}>
        <div className="texte space-y-5 text-encre-2">
          {texteOffre(zone.intro)
            .split(/\n+/)
            .filter(Boolean)
            .map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
        </div>

        <Carte className="mt-10 p-5 md:p-8">
          <h3 className="titre-3 mb-4 text-encre">Quartiers et secteurs couverts à {zone.ville}</h3>
          <ul className="flex flex-wrap gap-2">
            {zone.quartiers.map((q) => (
              <li key={q} className="rounded-full bg-pose px-3 py-1.5 text-[14px] text-encre">
                {q}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[14px] text-encre-2">
            Votre quartier ne figure pas dans la liste&nbsp;? Nous intervenons sur l&apos;ensemble du territoire
            de {zone.ville} et de ses communes voisines. Contactez-nous pour confirmer.
          </p>
        </Carte>
      </Section>

      {/* ══════════════════ NOS PRESTATIONS DANS LA VILLE ══════════════════ */}
      <Section large titre={`Nos prestations covering à ${zone.ville}`} intro="Toute la palette du covering Cover Styl' disponible chez vous, en un seul jour de pose.">
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {prestationsVille.map((p) => (
            <Link key={p.href} href={p.href} className="group block">
              <h3 className="titre-3 mb-1 text-encre underline decoration-trait underline-offset-4 group-hover:decoration-encre">{p.title}</h3>
              <p className="texte-2">{p.desc}</p>
            </Link>
          ))}
        </div>
        {/* Site 3.0 (lot F5) : les réalisations de la ville, sinon une phrase honnête ; toujours /realisations. */}
        <div id="realisations" className="mt-12">
          <h3 className="titre-3 text-encre">{chantiers.length > 0 ? `Nos réalisations à ${zone.ville}` : "Nos réalisations"}</h3>
          <p className="texte-2 mt-2 max-w-2xl">
            {chantiers.length > 0 ? `Photos prises à la fin de nos chantiers à ${zone.ville}, publiées avec l'accord des clients.` : "Les photos de nos chantiers paraissent sur la page Réalisations, avec l'accord des clients. Vous y trouverez aussi des avant / après en ambiance, étiquetés comme tels."}
          </p>
          {chantiers.length > 0 ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {chantiers.map((p) => (
                <CarteRealisation key={p.id} etude={versEtudeReelle(p)} />
              ))}
            </div>
          ) : null}
          <div className="mt-6">
            <Lien href="/realisations" variante="clair">
              Voir nos réalisations
            </Lien>
          </div>
        </div>
      </Section>

      {/* ══════════════════ POURQUOI COVERSWAP À [VILLE] ══════════════════ */}
      <Section large titre={`Pourquoi choisir CoverSwap à ${zone.ville} ?`}>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="texte space-y-5 text-encre-2">
            <p>{texteOffre(zone.pourquoi)}</p>
            <p>
              <strong className="text-encre">Type d&apos;habitat couvert à {zone.ville}&nbsp;:</strong> {zone.habitat}.
            </p>
          </div>

          <dl className="grid grid-cols-2 content-start gap-x-6 gap-y-8">
            {[
              nancy
                ? { value: zone.distanceKm === 0 ? "Nancy" : `${zone.distanceKm} km`, label: zone.distanceKm === 0 ? "et le Grand Nancy" : "du centre de Nancy" }
                : { value: `${zone.distanceKm === 0 ? "Sur place" : zone.distanceKm + " km"}`, label: "depuis Pérols" },
              { value: `${DELAI_REPONSE_COURT}`, label: "pour un devis" },
              { value: DUREE_POSE, label: "de pose typique" },
              { value: `${GARANTIE}`, label: "garanti Cover Styl'" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="text-[14px] text-encre-2">{stat.label}</dt>
                <dd className="titre-2 text-encre">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      {/* ══════════════════ FAQ LOCALE ══════════════════ */}
      <Section titre={`Questions fréquentes — ${zone.ville}`}>
        <QuestionsPrestation faq={zone.faqLocale.map((f) => ({ q: f.q, a: texteOffre(f.a) }))} />
      </Section>

      {/* ══════════════════ AUTRES ZONES (maillage interne) ══════════════════ */}
      <Section large titre="Autres zones d'intervention CoverSwap" intro={nancy ? `Nous intervenons aussi dans ces communes proches de ${zone.ville}, dans tout le Grand Nancy.` : `Nous intervenons aussi dans ces villes proches de ${zone.ville} et partout en Hérault & Occitanie.`}>
        <div className="flex flex-wrap gap-2">
          {otherZones.map((z) => (
            <Link key={z.slug} href={`/zones/${getZoneSlug(z)}`} className={classesPuce()}>
              Covering {z.ville}
            </Link>
          ))}
        </div>
      </Section>

      {/* ══════════════════ DERNIER APPEL ══════════════════ */}
      <Section
        titre={`Votre projet covering à ${zone.ville} commence ici`}
        intro={`Envoyez-nous une photo, recevez un rendu IA en ${DELAI_RENDU} et un devis détaillé ${DELAI_REPONSE.replace("48 h", "48\u00a0h")}. Sans engagement, sans visite obligatoire.`}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Lien href="/simulateur?projet=cuisine">Simuler ma cuisine</Lien>
          <Lien href={ENTREPRISE.reseaux.whatsapp} target="_blank" rel="noopener noreferrer" variante="clair">
            WhatsApp direct
          </Lien>
        </div>
      </Section>
    </div>
  );
}
