"use client";

import { useDeferredValue, useEffect, useState } from "react";
import { VignetteEchantillon } from "@/components/base/Echantillon";
import { classesPuce, Puce } from "@/components/base/Puce";
import { IconeLoupe } from "@/components/espace/Illustrations";
import { Bouton } from "@/components/simulation/Bouton";
import { BoutonFavori, CHAMP_RECHERCHE } from "@/components/simulation/ElementsCatalogue";
import { Feuille } from "@/components/simulation/Feuille";
import { filtrerMatieres, MATIERES_PAR_PAGE, messageAucuneMatiere, type Matiere } from "@/lib/matieres";
import { CLARTES, clarteDe, FAMILLES_TEINTES, rangerTeintes, type Clarte } from "@/lib/simulateur/teintes-proposees";
import { useFavoris } from "./useFavoris";

const TOUT = "tout";
const FAVORIS = "favoris";
const nomFamille = new Map(FAMILLES_TEINTES.map((f) => [f.id, f.singulier]));

/**
 * « Tout voir » (site 4.0, lot 4, écran 3 bis) : la recherche par mot, les familles, clair / moyen / foncé, et de grands
 * carrés, deux par ligne, « Les plus choisies » d'abord. Un toucher choisit, le bouton du bas confirme en répétant le nom :
 * on peut comparer sans fermer la feuille. Les favoris de /matieres y sont (le cœur), sur le même appareil.
 */
export function FeuilleTeintes({ titre, famille: familleDepart, catalogue, choisie, onChoisir, onFermer }: { titre: string; famille: string; catalogue: readonly Matiere[]; choisie: string | null; onChoisir: (matiere: Matiere) => void; onFermer: () => void }) {
  const [recherche, setRecherche] = useState("");
  const [famille, setFamille] = useState(familleDepart);
  const [clarte, setClarte] = useState<Clarte | null>(null);
  const [limite, setLimite] = useState(MATIERES_PAR_PAGE);
  const [retenue, setRetenue] = useState(choisie);
  const { favoris, basculer, charger } = useFavoris();
  useEffect(() => charger(), [charger]);
  // La frappe reste fluide : la liste suit d'un temps.
  const cherche = useDeferredValue(recherche.trim());
  const filtrees = filtrerMatieres(catalogue, { filtre: famille, recherche: cherche, favoris }).filter((m) => !clarte || clarteDe(m.hex) === clarte);
  const { choisies, autres } = rangerTeintes(filtrees, famille === TOUT || famille === FAVORIS ? null : famille);
  const visibles = autres.slice(0, Math.max(0, limite - choisies.length));
  const matiere = catalogue.find((m) => m.id === retenue) ?? null;
  const changer = (action: () => void) => {
    action();
    setLimite(MATIERES_PAR_PAGE);
  };

  const grille = (liste: readonly Matiere[], etiquette: string, priorite = false) => (
    <ul aria-label={etiquette} className="grid grid-cols-2 gap-x-3 gap-y-5">
      {liste.map((m) => {
        const active = m.id === retenue;
        return (
          <li key={m.id} className="relative">
            <button type="button" aria-pressed={active} onClick={() => setRetenue(m.id)} className="block w-full rounded-[var(--rayon-md)] text-left">
              <VignetteEchantillon matiere={m} priorite={priorite} choisie={active} className="aspect-[11/10] [--rayon-sm:var(--rayon-md)]" />
              <span className="mt-2.5 block text-[16px] leading-tight font-semibold text-encre">{m.nom}</span>
              <span className="mt-0.5 block text-[14px] text-encre-2">{`${nomFamille.get(m.famille) ?? ""} · ${m.id}`}</span>
            </button>
            <BoutonFavori nom={m.nom} favori={favoris.includes(m.id)} onBasculer={() => basculer(m.id)} />
          </li>
        );
      })}
    </ul>
  );

  return (
    <Feuille
      ouverte
      pleine
      onFermer={onFermer}
      titre={titre}
      entete={
        <div className="space-y-2.5">
          <div className="relative">
            <span aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-encre-2">
              <IconeLoupe />
            </span>
            <input type="search" value={recherche} onChange={(e) => changer(() => setRecherche(e.target.value))} aria-label="Chercher une teinte" placeholder="Chercher : chêne, marbre, vert…" autoComplete="off" enterKeyHint="search" className={CHAMP_RECHERCHE} />
          </div>
          <div role="group" aria-label="Familles de teintes" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] md:-mx-6 md:px-6">
            {[{ id: TOUT, libelle: "Tout" }, ...(favoris.length > 0 ? [{ id: FAVORIS, libelle: "Favoris" }] : []), ...FAMILLES_TEINTES].map((f) => (
              <Puce key={f.id} choisie={f.id === famille} onClick={() => changer(() => setFamille(f.id))}>
                {f.libelle}
              </Puce>
            ))}
          </div>
          <div role="group" aria-label="Clair, moyen ou foncé" className="flex gap-2">
            {CLARTES.map((c) => (
              <button key={c.id} type="button" aria-pressed={c.id === clarte} onClick={() => changer(() => setClarte(c.id === clarte ? null : c.id))} className={`${classesPuce()} flex-1 border-2 bg-fond ${c.id === clarte ? "border-encre" : "border-trait"}`}>
                {c.libelle}
              </button>
            ))}
          </div>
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
      {filtrees.length === 0 ? <p className="py-6 text-[16px] text-encre-2">{clarte ? "Aucune teinte pour ce choix : enlevez un filtre." : messageAucuneMatiere(famille, cherche, "échantillon")}</p> : null}
      {choisies.length > 0 ? (
        <>
          <h3 className="intertitre mb-3">Les plus choisies</h3>
          {grille(choisies, "Les plus choisies", true)}
        </>
      ) : null}
      {visibles.length > 0 ? (
        <>
          {choisies.length > 0 ? <h3 className="intertitre mt-7 mb-3">Toutes les autres</h3> : null}
          {grille(visibles, "Les autres teintes")}
        </>
      ) : null}
      {autres.length > visibles.length ? (
        <div className="mt-6">
          <Bouton plein variante="clair" onClick={() => setLimite((l) => l + MATIERES_PAR_PAGE)}>
            {`Voir plus de teintes (${autres.length - visibles.length})`}
          </Bouton>
        </div>
      ) : null}
    </Feuille>
  );
}
