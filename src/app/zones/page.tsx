import type { Metadata } from "next";
import Link from "@/components/LienSite";
import Breadcrumb from "@/components/Breadcrumb";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { ZONES, getZoneSlug } from "@/data/zones";
import { metadonneesPage } from "@/lib/metadonnees";
import { VILLES_FRANCE } from "@/data/villes-france";
import { TITRE_ZONES, descriptionZones } from "./textes-seo";

/**
 * Zones d'intervention (mission 16, partie 5) : l'index des 8 pages locales, conservé (lien du pied de page et de la
 * ligne « zone » de l'accueil), thème clair, bouton principal « Simuler ma cuisine » ; la demande pour une autre ville
 * en secondaire.
 */
export const metadata: Metadata = {
  ...metadonneesPage({
    titre: TITRE_ZONES,
    description: descriptionZones(ZONES.map((z) => z.ville)),
    chemin: "/zones",
  }),
  keywords: "covering Montpellier, covering Pérols, covering Hérault, covering Occitanie, rénovation cuisine Montpellier, covering adhésif France, zone intervention covering",
};

export default function ZonesIndexPage() {
  // Mission de décembre 2026 (lot 11) : l'Hérault (autour de Pérols), le Grand Nancy, puis les grandes villes de France.
  const sortedZones = [...ZONES].filter((z) => z.secteur !== "NANCY").sort((a, b) => a.distanceKm - b.distanceKm);
  const zonesNancy = ZONES.filter((z) => z.secteur === "NANCY");

  return (
    <div className="bg-fond">
      {/* OUVERTURE */}
      <section className="bg-fond-2 px-4 pt-10 pb-[var(--espace-5)] md:px-6 md:pt-14">
        <div className="mx-auto max-w-6xl">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Zones d'intervention", href: "/zones" }]} />
          <p className="surtitre">Hérault · Grand Nancy · France entière</p>
          <h1 className="titre-1 mt-2 max-w-3xl text-encre">Zones d&apos;intervention CoverSwap</h1>
          <p className="texte mt-4 max-w-3xl text-encre-2">
            Basés à Pérols, nous intervenons en priorité sur l&apos;agglomération de Montpellier et tout l&apos;Hérault, ainsi
            qu&apos;à Nancy et dans le Grand Nancy. Partout ailleurs en France, chaque demande est étudiée sur devis.
          </p>
          <div className="mt-8">
            <Lien href="/simulateur?projet=cuisine">Simuler ma cuisine</Lien>
          </div>
        </div>
      </section>

      {/* VILLES */}
      <Section large>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sortedZones.map((zone) => (
            <Link
              key={zone.slug}
              href={`/zones/${getZoneSlug(zone)}`}
              className="block h-full rounded-[var(--rayon-md)] border border-trait bg-white p-6 transition-colors duration-[var(--duree-courte)] hover:border-encre"
            >
              <h2 className="mb-1 text-[17px] font-semibold text-encre">Covering {zone.ville}</h2>
              <p className="mb-4 text-[13.5px] text-encre-2">
                {zone.codePostal.split(" / ")[0]} · {zone.distanceKm === 0 ? "Notre commune" : `${zone.distanceKm} km depuis Pérols`}
              </p>
              <p className="texte-2 mb-4 line-clamp-3">{zone.habitat}</p>
              <p className="text-[13px] text-encre-2">
                {zone.quartiers.slice(0, 3).join(" · ")}
                {zone.quartiers.length > 3 ? ` · +${zone.quartiers.length - 3}` : ""}
              </p>
              <span className="mt-4 inline-flex text-[15px] font-medium text-encre underline underline-offset-4">Voir la page locale</span>
            </Link>
          ))}
        </div>
      </Section>

      {/* GRAND NANCY */}
      <Section large fond="fond-2" titre="Nancy et le Grand Nancy">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {zonesNancy.map((zone) => (
            <Link key={zone.slug} href={`/zones/${getZoneSlug(zone)}`} className="block h-full rounded-[var(--rayon-md)] border border-trait bg-white p-6 transition-colors duration-[var(--duree-courte)] hover:border-encre">
              <h2 className="mb-1 text-[17px] font-semibold text-encre">Covering {zone.ville}</h2>
              <p className="mb-4 text-[13.5px] text-encre-2">{zone.codePostal.split(" / ")[0]} · Grand Nancy</p>
              <p className="texte-2 line-clamp-3">{zone.habitat}</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* FRANCE ENTIÈRE — une page propre par grande ville */}
      <Section titre="Rénovation de cuisine dans les grandes villes de France" intro="Chaque demande est étudiée sur devis : la simulation et vos photos suffisent pour commencer.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {VILLES_FRANCE.map((v) => (
            <Link key={v.slug} href={`/renovation-cuisine/${v.slug}`} className="block rounded-[var(--rayon-md)] border border-trait bg-white p-3 text-center text-[15px] text-encre hover:border-encre">
              {v.ville}
            </Link>
          ))}
        </div>
        <div className="mt-6">
          <Lien href="/contact" variante="secondaire">
            Demander un devis pour ma ville
          </Lien>
        </div>
      </Section>
    </div>
  );
}
