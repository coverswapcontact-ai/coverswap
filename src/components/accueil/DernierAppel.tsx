import Link from "@/components/LienSite";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { LIEN_ZONES } from "@/lib/navigation";
import { BoutonWhatsApp } from "./BoutonWhatsApp";
import { FormulaireRappel } from "./FormulaireRappel";
import { TITRE_DERNIER_APPEL, lienSimulerAccueil } from "./sections";

/**
 * Le dernier appel, en bloc encre : « Simuler ma cuisine » en rouge (`depuis=accueil-final`), puis « Être rappelé » (la
 * feuille) et « Écrire sur WhatsApp » en `sur-encre`. La phrase dit où nous posons, avec le lien vers les zones.
 * Composant serveur (le rappel et le clic WhatsApp sont clients).
 */
export function DernierAppel() {
  return (
    <Section
      id="dernier-appel"
      large
      differee
      ton="encre"
      titre={TITRE_DERNIER_APPEL}
      intro={
        <>
          Une photo suffit pour commencer, et c&apos;est gratuit. Nous posons à{" "}
          <Link href={LIEN_ZONES.href} className="text-fond underline underline-offset-4">
            Montpellier, dans l&apos;Hérault et à Nancy
          </Link>
          , et partout en France sur devis.
        </>
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Lien href={lienSimulerAccueil("accueil-final")}>Simuler ma cuisine</Lien>
        <FormulaireRappel depuis="accueil-final" variante="sur-encre" />
        <BoutonWhatsApp depuis="accueil-final" variante="sur-encre" />
      </div>
    </Section>
  );
}
