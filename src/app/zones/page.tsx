import type { Metadata } from "next";
import Link from "@/components/LienSite";
import Breadcrumb from "@/components/Breadcrumb";
import { classesPuce } from "@/components/base/Puce";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { ZONES, getZoneSlug } from "@/data/zones";
import { metadonneesPage } from "@/lib/metadonnees";
import { VILLES_FRANCE } from "@/data/villes-france";
import { TITRE_ZONES, descriptionZones } from "./textes-seo";

/**
 * Zones d'intervention (mission 16, partie 5) : l'index des 8 pages locales, conservé (lien du pied de page et de la
 * ligne « zone » de l'accueil), thème clair, bouton principal « Simuler ma cuisine » ; la demande pour une autre ville
 * en clair.
 */
export const metadata: Metadata = {
  ...metadonneesPage({
    titre: TITRE_ZONES,
    description: descriptionZones(ZONES.map((z) => z.ville)),
    chemin: "/zones",
  }),
  keywords: "covering Montpellier, covering Pérols, covering Hérault, covering Occitanie, rénovation cuisine Montpellier, covering adhésif France, zone intervention covering",
};

/** Une ville : une ligne de liste (un trait au-dessus), pas une carte. */
const VILLE = "group block border-t border-trait py-5 underline-offset-4";

export default function ZonesIndexPage() {
  // Mission de décembre 2026 (lot 11) : l'Hérault (autour de Pérols), le Grand Nancy, puis les grandes villes de France.
  const sortedZones = [...ZONES].filter((z) => z.secteur !== "NANCY").sort((a, b) => a.distanceKm - b.distanceKm);
  const zonesNancy = ZONES.filter((z) => z.secteur === "NANCY");

  return (
    <div className="bg-fond">
      {/* OUVERTURE */}
      <section className="px-5 pt-6 pb-2 md:px-6 md:pt-12">
        <div className="mx-auto max-w-6xl">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Zones d'intervention", href: "/zones" }]} />
          <h1 className="titre-1 max-w-3xl text-encre">Zones d&apos;intervention CoverSwap</h1>
          <p className="texte mt-4 max-w-3xl text-encre-2">
            Basés à Pérols, nous intervenons en priorité sur l&apos;agglomération de Montpellier et tout l&apos;Hérault, ainsi
            qu&apos;à Nancy et dans le Grand Nancy. Partout ailleurs en France, chaque demande est étudiée sur devis.
          </p>
          <div className="mt-8 max-md:hidden">
            <Lien href="/simulateur?projet=cuisine" doubleBarre>
              Simuler ma cuisine
            </Lien>
          </div>
        </div>
      </section>

      {/* VILLES */}
      <Section large>
        <div className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {sortedZones.map((zone) => (
            <Link
              key={zone.slug}
              href={`/zones/${getZoneSlug(zone)}`}
              className={VILLE}
            >
              <h2 className="titre-3 mb-1 text-encre group-hover:underline">Covering {zone.ville}</h2>
              <p className="mb-4 text-[13.5px] text-encre-2">
                {zone.codePostal.split(" / ")[0]} · {zone.distanceKm === 0 ? "Notre commune" : `${zone.distanceKm} km depuis Pérols`}
              </p>
              <p className="texte-2 mb-4 line-clamp-3">{zone.habitat}</p>
              <p className="text-[13px] text-encre-2">
                {zone.quartiers.slice(0, 3).join(" · ")}
                {zone.quartiers.length > 3 ? ` · +${zone.quartiers.length - 3}` : ""}
              </p>
            </Link>
          ))}
        </div>
      </Section>

      {/* GRAND NANCY */}
      <Section large titre="Nancy et le Grand Nancy">
        <div className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {zonesNancy.map((zone) => (
            <Link key={zone.slug} href={`/zones/${getZoneSlug(zone)}`} className={VILLE}>
              <h2 className="titre-3 mb-1 text-encre group-hover:underline">Covering {zone.ville}</h2>
              <p className="mb-4 text-[13.5px] text-encre-2">{zone.codePostal.split(" / ")[0]} · Grand Nancy</p>
              <p className="texte-2 line-clamp-3">{zone.habitat}</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* FRANCE ENTIÈRE — une page propre par grande ville */}
      <Section titre="Rénovation de cuisine dans les grandes villes de France" intro="Chaque demande est étudiée sur devis : la simulation et vos photos suffisent pour commencer.">
        <div className="flex flex-wrap gap-2">
          {VILLES_FRANCE.map((v) => (
            <Link key={v.slug} href={`/renovation-cuisine/${v.slug}`} className={classesPuce()}>
              {v.ville}
            </Link>
          ))}
        </div>
        <div className="mt-6">
          <Lien href="/contact" variante="clair">
            Demander un devis pour ma ville
          </Lien>
        </div>
      </Section>
    </div>
  );
}
