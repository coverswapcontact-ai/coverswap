import type { Metadata } from "next";
import Link from "@/components/LienSite";
import { AppelFinal } from "@/components/AppelFinal";
import { classesPuce } from "@/components/base/Puce";
import { OuverturePage } from "@/components/OuverturePage";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { ZONES, getZoneSlug, type Zone } from "@/data/zones";
import { metadonneesPage } from "@/lib/metadonnees";
import { VILLES_FRANCE } from "@/data/villes-france";
import { TITRE_ZONES, descriptionZones } from "./textes-seo";

/**
 * Zones d'intervention (mission 16, partie 5 ; site 4.0, lot 6) : l'index des pages locales (lien du pied de page et du
 * dernier appel de l'accueil), une ligne par ville ; bouton principal « Simuler ma cuisine » ; la demande pour une autre
 * ville en clair.
 */
export const metadata: Metadata = {
  ...metadonneesPage({
    titre: TITRE_ZONES,
    description: descriptionZones(ZONES.map((z) => z.ville)),
    chemin: "/zones",
  }),
  keywords: "covering Montpellier, covering Pérols, covering Hérault, covering Occitanie, rénovation cuisine Montpellier, covering adhésif France, zone intervention covering",
};

const VILLES = "grid gap-x-8 border-b border-trait sm:grid-cols-2 sm:border-b-0 lg:grid-cols-3";

/** Une ville : une ligne de liste, pas une carte. Ses quartiers et ses questions sont sur sa page. */
function LigneVille({ zone, precision, balise: Titre }: { zone: Zone; precision: string; balise: "h2" | "h3" }) {
  return (
    <li className="border-t border-trait">
      <Link href={`/zones/${getZoneSlug(zone)}`} className="group block py-3.5">
        <Titre className="titre-3 text-encre underline-offset-4 group-hover:underline">Covering {zone.ville}</Titre>
        <p className="text-[15px] text-encre-2">
          {zone.codePostal.split(" / ")[0]} · {precision}
        </p>
        <p className="mt-1 line-clamp-2 text-[15px] text-encre-2 max-sm:hidden">{zone.habitat}</p>
      </Link>
    </li>
  );
}

export default function ZonesIndexPage() {
  // Mission de décembre 2026 (lot 11) : l'Hérault (autour de Pérols), le Grand Nancy, puis les grandes villes de France.
  const sortedZones = [...ZONES].filter((z) => z.secteur !== "NANCY").sort((a, b) => a.distanceKm - b.distanceKm);
  const zonesNancy = ZONES.filter((z) => z.secteur === "NANCY");

  return (
    <div className="bg-fond">
      <OuverturePage
        fil={[{ label: "Accueil", href: "/" }, { label: "Zones d'intervention", href: "/zones" }]}
        titre="Zones d'intervention CoverSwap"
        intro="Basés à Pérols, nous intervenons en priorité sur l'agglomération de Montpellier et tout l'Hérault, ainsi qu'à Nancy et dans le Grand Nancy. Partout ailleurs en France, chaque demande est étudiée sur devis."
        action={{ href: "/simulateur?projet=cuisine", libelle: "Simuler ma cuisine", depuis: "zones" }}
      />

      <Section large>
        <ul className={VILLES}>
          {sortedZones.map((zone) => (
            <LigneVille key={zone.slug} zone={zone} balise="h2" precision={zone.distanceKm === 0 ? "Notre commune" : `${zone.distanceKm} km depuis Pérols`} />
          ))}
        </ul>
      </Section>

      <Section large titre="Nancy et le Grand Nancy">
        <ul className={VILLES}>
          {zonesNancy.map((zone) => (
            <LigneVille key={zone.slug} zone={zone} balise="h3" precision="Grand Nancy" />
          ))}
        </ul>
      </Section>

      {/* Une page propre par grande ville. */}
      <Section titre="Rénovation de cuisine dans les grandes villes de France" intro="Chaque demande est étudiée sur devis : la simulation et vos photos suffisent pour commencer.">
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

      <AppelFinal titre="Où que vous soyez, commencez par une photo" intro="Vous voyez votre cuisine transformée avant de décider. C'est gratuit, et le devis précise le déplacement." href="/simulateur?projet=cuisine" libelle="Simuler ma cuisine" depuis="zones" />
    </div>
  );
}
