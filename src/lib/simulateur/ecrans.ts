/**
 * Les écrans du simulateur (site 4.0, lot 4) : 1 la pièce (la sienne ou une pièce d'exemple), 2 la teinte, 3 l'attente
 * (le contact, puis le rendu, ou l'échec), 4 le résultat. Fonctions PURES : l'écran de départ, le retour en arrière sans
 * perte, et la profondeur d'un écran dans l'historique du navigateur.
 */
import type { EtatSimulateur } from "./reprise";

export type Ecran = 1 | 2 | 3 | 4;

/** Les deux étapes que la personne compte (« Étape 1 sur 2 ») ; l'attente et le résultat n'en sont pas. */
export const NB_ETAPES = 2;

export type Progression = Pick<EtatSimulateur, "photo" | "rendus">;

const aUnRendu = (p: Progression) => p.rendus.some((r) => r.urlApres);

/** L'écran de départ au montage, d'après la décision de reprise (étape 1 → pièce, 2 → teinte, 3 → résultat). */
export function ecranDepuisEtape(etape: 1 | 2 | 3, p: Progression): Ecran {
  if (etape === 3 && aUnRendu(p)) return 4;
  return etape >= 2 && p.photo ? 2 : 1;
}

/** Le bouton retour (celui de l'écran comme celui du navigateur) : toujours une étape en arrière, sans rien effacer. */
export function ecranPrecedent(courant: Ecran, p: Progression): Ecran {
  // Depuis l'attente ou le résultat : la teinte ; sans photo sur cet appareil (rendu ouvert par le lien d'un mail), la pièce.
  return courant >= 3 && p.photo ? 2 : 1;
}

/** Combien de retours du navigateur ramènent à l'écran 1 : le résultat prend la place de l'attente, il ne s'y ajoute pas. */
export const profondeur = (ecran: Ecran): 0 | 1 | 2 => (ecran === 1 ? 0 : ecran === 2 ? 1 : 2);

/** Changer de pièce vide les teintes (elles valaient pour d'autres zones), jamais la photo ni les rendus. */
export const teintesAVider = (projet: string, precedent: string): boolean => projet !== precedent;
