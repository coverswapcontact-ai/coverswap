"use client";

import { lazy, Suspense, useState } from "react";
import { classesBouton, type VarianteBouton } from "@/components/simulation/Bouton";
import { DES_QUE_POSSIBLE, creneauxProposes, joursProposes, type ChoixRappel, type JourRappel, type OptionRappel } from "@/lib/rappel";

/**
 * « Être rappelé » : le bouton de la barre du bas (`BarreDuBas`), des ouvertures et des derniers appels (`sur-encre`).
 * Il ouvre une feuille (`FeuilleRappel` : prénom, téléphone, un moment). `useFeuilleRappel` : la même feuille ouverte
 * par autre chose que ce bouton, avec un numéro et un moment déjà donnés (`RappelAccueil`).
 *
 * Lot F7 : la feuille, son formulaire et le captcha (`Turnstile`) sont chargés au premier geste vers le bouton (survol,
 * focus, toucher, au plus tard le clic), et non avec la page.
 */
export const FORMULAIRE_RAPPEL = "coverswap.fr/rappel";

const chargerFeuille = () => import("./FeuilleRappel");
const FeuilleRappel = lazy(() => chargerFeuille().then((m) => ({ default: m.FeuilleRappel })));

export function useFeuilleRappel(depuis: string) {
  const [ouverte, setOuverte] = useState(false);
  // Demandée une fois, la feuille reste montée (fermée) : ses réponses et sa confirmation restent.
  const [demandee, setDemandee] = useState(false);
  const [options, setOptions] = useState<OptionRappel[]>([]);
  const [jours, setJours] = useState<JourRappel[]>([]);
  const [creneau, setCreneau] = useState<ChoixRappel>(DES_QUE_POSSIBLE.code);
  const [telephone, setTelephone] = useState("");

  const actualiser = () => {
    setOptions(creneauxProposes(new Date()));
    setJours(joursProposes(new Date()));
  };

  const ouvrir = (donne?: { telephone: string; creneau: ChoixRappel }) => {
    // Les créneaux se calculent à l'ouverture (jamais au rendu serveur : « ce soir » dépend de l'heure).
    actualiser();
    if (donne) {
      setTelephone(donne.telephone);
      setCreneau(donne.creneau);
    }
    setDemandee(true);
    setOuverte(true);
  };

  const feuille = demandee ? (
    <Suspense fallback={null}>
      <FeuilleRappel depuis={depuis} ouverte={ouverte} onFermer={() => setOuverte(false)} options={options} jours={jours} creneau={creneau} onCreneau={setCreneau} onPerime={actualiser} telephone={telephone} />
    </Suspense>
  ) : null;
  return { ouvrir, preparer: () => void chargerFeuille(), feuille };
}

export function FormulaireRappel({ depuis, variante = "clair", className }: { depuis: string; variante?: Extract<VarianteBouton, "clair" | "sur-encre">; className?: string }) {
  const { ouvrir, preparer, feuille } = useFeuilleRappel(depuis);
  return (
    <>
      <button type="button" onClick={() => ouvrir()} onPointerEnter={preparer} onFocus={preparer} onTouchStart={preparer} className={`${classesBouton(variante)}${className ? ` ${className}` : ""}`}>
        Être rappelé
      </button>
      {feuille}
    </>
  );
}
