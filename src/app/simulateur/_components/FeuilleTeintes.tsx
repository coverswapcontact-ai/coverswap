"use client";

import { useDeferredValue, useEffect, useState } from "react";
import { Bouton } from "@/components/simulation/Bouton";
import { ChoixClarte, ListeTeintes, PucesFamilles, RechercheTeinte } from "@/components/simulation/ElementsCatalogue";
import { Feuille } from "@/components/simulation/Feuille";
import { filtrerMatieres, messageAucuneMatiere, type Matiere } from "@/lib/matieres";
import { familleDeLaRecherche, rangerTeintes, TEINTES_PAR_LOT, type Clarte } from "@/lib/simulateur/teintes-proposees";
import { useFavoris } from "./useFavoris";

/**
 * « Tout voir » (site 4.0, lot 4, écran 3 bis) : la recherche par mot, les familles, clair / moyen / foncé, et de grands
 * carrés, deux par ligne, nos choix d'abord (`ElementsCatalogue`, les mêmes pièces que les pages Matières). Un toucher
 * choisit, le bouton du bas confirme en répétant le nom : on peut comparer sans fermer la feuille. Les favoris de
 * /matieres y sont (le cœur), sur le même appareil.
 */
export function FeuilleTeintes({ titre, famille: familleDepart, catalogue, choisie, onChoisir, onFermer }: { titre: string; famille: string; catalogue: readonly Matiere[]; choisie: string | null; onChoisir: (matiere: Matiere) => void; onFermer: () => void }) {
  const [recherche, setRecherche] = useState("");
  const [famille, setFamille] = useState(familleDepart);
  const [clarte, setClarte] = useState<Clarte | null>(null);
  const [limite, setLimite] = useState(TEINTES_PAR_LOT);
  const [retenue, setRetenue] = useState(choisie);
  const { favoris, basculer, charger } = useFavoris();
  useEffect(() => charger(), [charger]);
  // La frappe reste fluide : la liste suit d'un temps.
  const cherche = useDeferredValue(recherche.trim());
  const filtrees = filtrerMatieres(catalogue, { filtre: famille, recherche: cherche, favoris, clarte });
  const { choisies, autres } = rangerTeintes(filtrees, famille === "tout" || famille === "favoris" ? null : famille);
  const visibles = autres.slice(0, Math.max(0, limite - choisies.length));
  const matiere = catalogue.find((m) => m.id === retenue) ?? null;
  const changer = (action: () => void) => {
    action();
    setLimite(TEINTES_PAR_LOT);
  };

  return (
    <Feuille
      ouverte
      pleine
      onFermer={onFermer}
      titre={titre}
      entete={
        <div className="space-y-2.5">
          <RechercheTeinte
            valeur={recherche}
            onSaisir={(valeur) =>
              changer(() => {
                setFamille(familleDeLaRecherche(famille, recherche, valeur));
                setRecherche(valeur);
              })
            }
          />
          <PucesFamilles ouverte={famille} favoris={favoris.length > 0} onOuvrir={(f) => changer(() => setFamille(f))} />
          <ChoixClarte clarte={clarte} onChoisir={(c) => changer(() => setClarte(c))} />
        </div>
      }
      pied={
        <Bouton plein raisonDesactive={matiere ? null : "Touchez une teinte"} onClick={() => matiere && onChoisir(matiere)}>
          {matiere ? `Choisir ${matiere.nom}` : "Choisir"}
        </Bouton>
      }
    >
      <p role="status" className="sr-only">
        {`${filtrees.length} teinte${filtrees.length > 1 ? "s" : ""}`}
      </p>
      {filtrees.length === 0 ? <p className="py-6 text-[16px] text-encre-2">{messageAucuneMatiere(famille, cherche, "échantillon", clarte)}</p> : null}
      <ListeTeintes choisies={choisies} autres={visibles} reste={autres.length - visibles.length} onVoirPlus={() => setLimite((l) => l + TEINTES_PAR_LOT)} onToucher={(m) => setRetenue(m.id)} retenue={retenue} favoris={favoris} onFavori={basculer} />
    </Feuille>
  );
}
