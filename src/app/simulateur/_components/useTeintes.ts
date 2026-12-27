"use client";

import { useEffect, useState } from "react";
import { chargerCatalogue, type Matiere } from "@/lib/matieres";
import type { EtatSimulateur, Selection } from "@/lib/simulateur/reprise";
import type { PieceSimulateur } from "@/lib/simulateur/zones";

/** Une matière du catalogue, telle que le parcours la retient. */
export const enSelection = (m: Matiere): Selection => ({ ref: m.id, nom: m.nom, famille: m.famille, finition: m.finition, categorie: m.sousFamille, tags: m.tags, image: m.image });

/**
 * Les teintes de l'étape 2 (site 4.0, lot 4) : le catalogue (chargé seulement quand l'étape s'ouvre), la zone montrée, le
 * choix et le retrait d'une teinte. « Façades » et « Meubles hauts / bas » couvrent les mêmes meubles (`exclut`) : le
 * dernier choix l'emporte.
 */
export function useTeintes(actif: boolean, piece: PieceSimulateur, selections: EtatSimulateur["selections"], mettreAJour: (maj: Partial<EtatSimulateur>) => void) {
  const [catalogue, setCatalogue] = useState<Matiere[] | null>(null);
  const [probleme, setProbleme] = useState(false);
  const [zoneVoulue, ouvrirZone] = useState<string | null>(null);

  useEffect(() => {
    if (!actif || catalogue) return;
    let annule = false;
    chargerCatalogue()
      .then((c) => !annule && setCatalogue(c))
      .catch(() => !annule && setProbleme(true));
    return () => {
      annule = true;
    };
  }, [actif, catalogue]);

  // La zone touchée, sinon la première qui a une teinte (reprise, `?ref=`), sinon la première de la pièce.
  const zone = piece.zones.find((z) => z.id === zoneVoulue) ?? piece.zones.find((z) => selections[z.id]) ?? piece.zones[0];

  const choisir = (zoneId: string, matiere: Matiere) => {
    const suivantes: EtatSimulateur["selections"] = { ...selections, [zoneId]: enSelection(matiere) };
    for (const autre of piece.zones.find((z) => z.id === zoneId)?.exclut ?? []) suivantes[autre] = null;
    // La zone reste ouverte : sans cela, retirer sa teinte ferait sauter l'onglet sur une autre.
    ouvrirZone(zoneId);
    mettreAJour({ selections: suivantes });
  };
  const retirer = (zoneId: string) => {
    ouvrirZone(zoneId);
    mettreAJour({ selections: { ...selections, [zoneId]: null } });
  };

  return { catalogue, probleme, zone, ouvrirZone, choisir, retirer };
}
