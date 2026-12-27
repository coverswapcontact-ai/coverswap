"use client";

import { useState, useSyncExternalStore } from "react";
import { Champ } from "@/components/base/Champ";
import { Bouton } from "@/components/simulation/Bouton";
import { ENTREPRISE } from "@/lib/entreprise";
import { DES_QUE_POSSIBLE, creneauxProposes, joursProposes, type ChoixRappel } from "@/lib/rappel";
import { telephonePlausible } from "@/lib/telephone";
import { ChoixCreneau } from "./ChoixCreneau";
import { useFeuilleRappel } from "./FormulaireRappel";

/**
 * « Pas votre cuisine sous les yeux ? » (site 4.0) : un moment déjà choisi, un numéro, « Rappelez-moi ». Le numéro ne
 * part pas d'ici : la feuille « Être rappelé » s'ouvre avec lui et demande le prénom, que le CRM exige (jamais un nom
 * inventé). Le champ n'a pas de `name` : sans JavaScript, le numéro ne se retrouverait pas dans l'adresse de la page.
 */
const QUART_D_HEURE_MS = 15 * 60_000;
/** Le quart d'heure en cours : les créneaux ne changent qu'à cette cadence ; rien au rendu serveur, qui ignore l'heure du visiteur. */
const quartEnCours = () => Math.floor(Date.now() / QUART_D_HEURE_MS);
const sansEcoute = () => () => {};

export function RappelAccueil({ depuis }: { depuis: string }) {
  const quart = useSyncExternalStore(sansEcoute, quartEnCours, () => null);
  const [creneau, setCreneau] = useState<ChoixRappel>(DES_QUE_POSSIBLE.code);
  const [erreur, setErreur] = useState<string>();
  const { ouvrir, preparer, feuille } = useFeuilleRappel(depuis);

  const maintenant = quart === null ? null : new Date(quart * QUART_D_HEURE_MS);

  const envoyer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const champ = e.currentTarget.querySelector<HTMLInputElement>("input[type=tel]");
    const numero = champ?.value.trim() ?? "";
    if (!telephonePlausible(numero)) {
      setErreur(numero ? "Ce numéro semble incomplet." : "Écrivez votre numéro.");
      champ?.focus();
      return;
    }
    ouvrir({ telephone: numero, creneau });
  };

  return (
    <>
      <form noValidate onSubmit={envoyer} onFocusCapture={preparer} onPointerEnter={preparer}>
        <ChoixCreneau options={maintenant ? creneauxProposes(maintenant) : [DES_QUE_POSSIBLE]} jours={maintenant ? joursProposes(maintenant) : []} choisi={creneau} onChoisir={setCreneau} />
        <div className="mt-2.5 flex items-start gap-2">
          <Champ etiquette="Votre téléphone" type="tel" inputMode="tel" autoComplete="tel" erreur={erreur} onChange={() => setErreur(undefined)} className="min-w-0 flex-1" />
          <Bouton type="submit" variante="fort" className="px-4! whitespace-nowrap">
            Rappelez-moi
          </Bouton>
        </div>
      </form>
      <p className="texte-2 mt-1">
        Ou appelez directement&nbsp;:{" "}
        <a href={`tel:${ENTREPRISE.telephoneInternational}`} className="inline-flex min-h-[44px] items-center font-semibold whitespace-nowrap text-encre underline-offset-4 hover:underline">
          {ENTREPRISE.telephone}
        </a>
      </p>
      {feuille}
    </>
  );
}
