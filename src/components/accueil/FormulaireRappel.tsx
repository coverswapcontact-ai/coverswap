"use client";

import { lazy, Suspense, useState } from "react";
import { classesBouton, type VarianteBouton } from "@/components/simulation/Bouton";
import { creneauxRappel, type OptionRappel } from "@/lib/rappel";

/**
 * « Être rappelé » : le bouton de la barre du bas (`BarreDuBas`), des ouvertures et des derniers appels (`sur-encre`).
 * Il ouvre une feuille (`FeuilleRappel` : prénom, téléphone, un moment).
 *
 * Lot F7 : ce composant n'est que le bouton. La feuille, son formulaire et le captcha (`Turnstile`) sont chargés au
 * premier geste vers lui — survol, focus, toucher, au plus tard le clic — et non avec la page.
 */
export const FORMULAIRE_RAPPEL = "coverswap.fr/rappel";

const chargerFeuille = () => import("./FeuilleRappel");
const FeuilleRappel = lazy(() => chargerFeuille().then((m) => ({ default: m.FeuilleRappel })));

export function FormulaireRappel({ depuis, variante = "clair", className }: { depuis: string; variante?: Extract<VarianteBouton, "clair" | "sur-encre">; className?: string }) {
  const [ouverte, setOuverte] = useState(false);
  // Demandée une fois, la feuille reste montée (fermée) : ses réponses et sa confirmation restent.
  const [demandee, setDemandee] = useState(false);
  const [options, setOptions] = useState<OptionRappel[]>([]);

  const ouvrir = () => {
    // Les créneaux se calculent à l'ouverture (jamais au rendu serveur : « ce soir » dépend de l'heure).
    setOptions(creneauxRappel(new Date()));
    setDemandee(true);
    setOuverte(true);
  };

  return (
    <>
      <button type="button" onClick={ouvrir} onPointerEnter={chargerFeuille} onFocus={chargerFeuille} onTouchStart={chargerFeuille} className={`${classesBouton(variante)}${className ? ` ${className}` : ""}`}>
        Être rappelé
      </button>
      {demandee ? (
        <Suspense fallback={null}>
          <FeuilleRappel depuis={depuis} ouverte={ouverte} onFermer={() => setOuverte(false)} options={options} />
        </Suspense>
      ) : null}
    </>
  );
}
