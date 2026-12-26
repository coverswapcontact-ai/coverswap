import revetements from "@/data/revetements.json";
import { DELAI_REPONSE } from "./offre-legere";

/**
 * L'offre CoverSwap : une seule source pour les chiffres que le site répète.
 * Tout texte qui cite un délai, une garantie, un prix ou le nombre de
 * références lit ici — jamais un nombre en dur dans une page.
 *
 * Les constantes sans le catalogue vivent dans `offre-legere.ts` (importable par un composant client sans
 * embarquer le catalogue) et sont réexportées ici.
 */

export * from "./offre-legere";

/** Nombre exact de références du catalogue Cover Styl' (compté dans les données). */
export const NB_REFERENCES = (revetements as unknown[]).length;

/** Remplace les marqueurs {NB} et {DELAI} d'un texte de données (zones) par les valeurs de l'offre. */
export function texteOffre(texte: string): string {
  return texte.replaceAll("{NB}", String(NB_REFERENCES)).replaceAll("{DELAI}", DELAI_REPONSE);
}
