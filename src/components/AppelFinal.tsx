import type { ReactNode } from "react";
import { FormulaireRappel } from "@/components/accueil/FormulaireRappel";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";

/**
 * Le dernier appel d'une page intérieure (site 4.0), le même partout : un bloc encre, l'action de la page en rouge, puis
 * « Être rappelé » (`depuis` : docs/SUIVI.md). `children` : un troisième bouton, en `sur-encre`. L'accueil a le sien
 * (`accueil/DernierAppel`, avec WhatsApp). Composant serveur.
 */
export function AppelFinal({ titre, intro, href, libelle, depuis, children }: { titre: ReactNode; intro: ReactNode; href: string; libelle: string; depuis: string; children?: ReactNode }) {
  return (
    <Section id="dernier-appel" large differee ton="encre" titre={titre} intro={intro}>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Lien href={href}>{libelle}</Lien>
        <FormulaireRappel depuis={depuis} variante="sur-encre" />
        {children}
      </div>
    </Section>
  );
}
