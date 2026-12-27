import type { ReactNode } from "react";
import { VueBandeau } from "@/components/ambiances/VueBandeau";
import { cuisinesAccueil } from "@/components/accueil/Preuve";
import { Bandeau } from "@/components/base/Bandeau";
import { Section } from "@/components/simulation/Section";
import { lienInspiration } from "@/lib/ambiances";

/**
 * Le bandeau d'avant / après des pages de ville (site 4.0) : les six cuisines d'ambiance de l'accueil. Étiquetées, et
 * dites comme telles : aucune n'est un chantier de la ville. `immediat` : le bandeau est au premier écran, sa première vue se
 * charge tout de suite. `children` : ce qui suit sous le bandeau. Composant serveur.
 */
export function BandeauCuisines({ id, immediat = false, children }: { id?: string; immediat?: boolean; children?: ReactNode }) {
  return (
    <Section id={id} large titre="La même cuisine, avant et après" intro="Des images d'ambiance, pas des chantiers. Les teintes sont celles de Cover Styl'.">
      <Bandeau nom="Avant et après">
        {cuisinesAccueil().map((c, i) => (
          <VueBandeau
            key={c.ambiance.id}
            href={lienInspiration(c.ambiance.id)}
            nom={c.nom}
            texte={`Refaite en ${c.matieres.map((m) => m.matiere.nom).join(" et ")}`}
            alt={c.ambiance.alt}
            altAvant={c.altAvant ?? ""}
            avant={c.preparees.avant}
            apres={c.preparees.apres}
            etiquette="Ambiance"
            immediat={immediat && i === 0}
          />
        ))}
      </Bandeau>
      {children}
    </Section>
  );
}
