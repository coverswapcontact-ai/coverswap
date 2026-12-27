import Link from "@/components/LienSite";
import { MENTION_PARTENAIRE } from "@/lib/consentement";
import { ENTREPRISE } from "@/lib/entreprise";

/** L'information légale là où les coordonnées sont demandées : une ligne visible, le détail replié (site 4.0, lot 4). */
export function MentionDonnees() {
  return (
    <div className="text-encre-2">
      <p className="text-[14.5px] leading-snug">Lucas peut vous appeler ou vous écrire à ce sujet. Aucune publicité, et vos photos ne sont jamais revendues.</p>
      <details className="text-[14px] leading-relaxed">
        <summary className="flex min-h-[44px] w-fit cursor-pointer items-center underline underline-offset-4">Ce que nous faisons de vos données</summary>
        <p>
          Elles servent à préparer votre simulation, votre rappel et votre devis. Elles sont conservées 3 ans et ne sont jamais vendues. Vous pouvez les consulter, les corriger, les effacer ou vous opposer à leur usage en écrivant à {ENTREPRISE.email}. {MENTION_PARTENAIRE}{" "}
          <Link href="/politique-confidentialite" target="_blank" className="underline hover:text-encre">
            Politique de confidentialité
            <span className="sr-only"> (nouvel onglet)</span>
          </Link>
          .
        </p>
      </details>
    </div>
  );
}
