import { lienSimuler } from "@/lib/liens-simulateur";
import { DELAI_RENDU, DUREE_POSE_TEXTE, GARANTIE } from "@/lib/offre-legere";

/**
 * L'accueil du site 4.0 : sept sections, dans cet ordre et rien d'autre. `page.tsx` rend EXACTEMENT cette liste : une
 * section ajoutée ailleurs ne compile pas (`Record<IdSectionAccueil, …>`). Module pur (testé sans React).
 */
export type IdSectionAccueil = "ouverture" | "presentation" | "rappel" | "decouvrir" | "preuve" | "questions" | "dernier-appel";

export const SECTIONS_ACCUEIL: readonly { id: IdSectionAccueil; nom: string }[] = [
  { id: "ouverture", nom: "Ouverture" },
  { id: "presentation", nom: "Qui nous sommes, ce que nous posons, où" },
  { id: "rappel", nom: "Simuler, ou être rappelé" },
  { id: "decouvrir", nom: "Découvrir" },
  { id: "preuve", nom: "La preuve" },
  { id: "questions", nom: "Trois questions" },
  { id: "dernier-appel", nom: "Le dernier appel" },
];

/** L'ouverture dit d'abord le métier, la marque et l'endroit ; l'invitation à simuler vient plus bas (`TITRE_SIMULER`). */
export const TITRE_ACCUEIL = "Nouvelle cuisine, mêmes meubles.";
export const LIGNE_ACCUEIL = "Un revêtement adhésif Cover Styl', posé chez vous à Montpellier et dans tout l'Hérault.";
export const TITRE_SIMULER = "Voyez votre cuisine refaite avant de décider.";
/** Le délai ne se coupe pas en fin de ligne (« 1 / min 30 »). */
export const LIGNE_SIMULER = `Une photo suffit. Le résultat arrive en ${DELAI_RENDU.replace("1 min 30", "1\u00a0min\u00a030")}, avec une estimation.`;
/** Trois repères courts, sans prix. */
export const REPERES_ACCUEIL: readonly { valeur: string; texte: string }[] = [
  { valeur: "1 jour", texte: "de pose" },
  { valeur: "0 travaux", texte: "meubles gardés" },
  { valeur: GARANTIE, texte: "de garantie" },
];
export const TITRE_DERNIER_APPEL = `Votre cuisine, transformée en ${DUREE_POSE_TEXTE}.`;

/** Métadonnées de l'accueil (titre : 60 caractères au plus ; description : 155 ; testé ; `docs/SEO.md`). */
export const TITRE_META_ACCUEIL = `Rénover sa cuisine sans travaux, en ${DUREE_POSE_TEXTE} | CoverSwap`;
export const DESCRIPTION_META_ACCUEIL = `Covering adhésif à Montpellier : votre cuisine rénovée en ${DUREE_POSE_TEXTE}, sans travaux. Simulation gratuite sur votre photo, devis gratuit, garantie ${GARANTIE}.`;

/**
 * D'où vient un clic vers le simulateur depuis l'accueil (la barre du bas du téléphone dit `barre`, `BarreDuBas`).
 * Porté par `?depuis=` et repris par le simulateur dans le meta de PIECE_CHOISIE (docs/SUIVI.md).
 */
export type DepuisAccueil = "accueil-ouverture" | "accueil-simuler" | "accueil-final";

/** « Simuler ma cuisine » : le simulateur, la cuisine présélectionnée, comme la barre du bas. */
export function lienSimulerAccueil(depuis: DepuisAccueil): string {
  return lienSimuler({ projet: "cuisine", depuis });
}
