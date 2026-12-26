import { Puce } from "@/components/base/Puce";
import type { CreneauRappel, OptionRappel } from "@/lib/rappel";

/**
 * Le moment du rappel, en trois puces à la largeur de leur texte : elles passent à la ligne plutôt que de déborder. Au
 * téléphone, la place de deux lignes est gardée tant que les créneaux ne sont pas calculés.
 */
export function ChoixCreneau({ options, choisi, onChoisir }: { options: readonly Pick<OptionRappel, "code" | "libelle">[]; choisi: CreneauRappel; onChoisir: (creneau: CreneauRappel) => void }) {
  return (
    <div role="group" aria-label="Quand vous appeler ?" className="flex min-h-[96px] flex-wrap content-start gap-2 sm:min-h-[44px]">
      {options.map((o) => (
        <Puce key={o.code} choisie={choisi === o.code} onClick={() => onChoisir(o.code)}>
          {o.libelle}
        </Puce>
      ))}
    </div>
  );
}
