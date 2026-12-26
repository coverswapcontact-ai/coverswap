import { PAIRES_SERIE_2, type PaireAmbiance, type PieceAmbiance } from "@/data/ambiances";
import { DOSSIER_IMAGES, sourcesPhoto, type ManifesteImages, type SourcesPhoto } from "./images-preparees";
import { MANIFESTE_IMAGES } from "./images-manifeste";

/**
 * « Ou une cuisine qui ressemble à la vôtre » (site 4.0, lot 4) : les 18 pièces d'exemple du simulateur, les avants de la
 * série 2. Chacune a un nom court, écrit à la main : ce qui la distingue à l'œil (« Hêtre », « En U », « Avec îlot »).
 * Côté SERVEUR : `simulateur/page.tsx` les passe en propriétés, le manifeste ne part pas dans le navigateur.
 *
 * Seul l'AVANT part : les après de la bibliothèque ne sont plus envoyés au simulateur (personne ne voit un résultat avant
 * d'avoir laissé son contact, et celui-là ne serait pas le rendu de la teinte choisie). Une pièce d'exemple suit le chemin
 * d'une photo de visiteur (`useExemple`). Toutes ces images sont générées : « Ambiance », jamais « Simulation ».
 */

/** L'avant (sans « -avant ») et son nom, dans l'ordre d'affichage : les six premières cuisines sont celles des maquettes. */
const MODELES: readonly (readonly [string, string])[] = [
  ["cuisine-l-hetre", "Hêtre"],
  ["cuisine-grise-brillante", "Gris brillant"],
  ["cuisine-bordeaux-brillante", "Bordeaux"],
  ["cuisine-u-pavillon", "En U"],
  ["cuisine-ilot-maison", "Avec îlot"],
  ["cuisine-maison-de-village", "Ancienne"],
  ["cuisine-blanche-jaunie", "Blanc jauni"],
  ["cuisine-merisier", "Merisier"],
  ["cuisine-ouverte-bar", "Avec bar"],
  ["cuisine-couloir", "En couloir"],
  ["cuisine-kitchenette-studio", "Kitchenette"],
  ["sdb-petit-meuble-vasque", "Petit meuble"],
  ["sdb-double-vasque-wenge", "Double vasque"],
  ["sdb-baignoire-tablier", "Baignoire"],
  ["placard-coulissant-chambre", "Placard"],
  ["portes-couloir", "Portes"],
  ["buffet-salle-a-manger", "Buffet"],
  ["pro-comptoir-accueil", "Comptoir"],
];

export type ExempleSimulateur = {
  /** « cuisine-bordeaux-brillante » : la méta `exemple` de PHOTO_CHARGEE et la note du devis. */
  id: string;
  piece: PieceAmbiance;
  libelle: string;
  avant: SourcesPhoto;
  /** L'avant en pleine taille (JPEG, adresse versionnée), chargé seulement quand la pièce est retenue. */
  fichier: string;
};

/** L'avant en pleine taille : la plus grande largeur préparée au manifeste (jamais une largeur supposée), en JPEG. */
export function fichierPleineTaille(nom: string, manifeste: ManifesteImages = MANIFESTE_IMAGES): string | null {
  const entree = Object.prototype.hasOwnProperty.call(manifeste, nom) ? manifeste[nom] : undefined;
  if (!entree || entree.largeurs.length === 0) return null;
  const largeur = Math.max(...entree.largeurs);
  return `${DOSSIER_IMAGES}/${nom}-${largeur}.jpg${entree.empreinte ? `?v=${entree.empreinte}` : ""}`;
}

function exempleDe(id: string, libelle: string, paire: PaireAmbiance | undefined, manifeste: ManifesteImages): ExempleSimulateur {
  const avant = paire ? sourcesPhoto(paire.avant, manifeste) : null;
  const fichier = paire ? fichierPleineTaille(paire.avant, manifeste) : null;
  if (!paire || !avant || !fichier) throw new Error(`Exemple du simulateur ${id} : paire ou image manquante.`);
  return { id, piece: paire.piece, libelle, avant, fichier };
}

/**
 * Relecture des phases D, E, F : le nom d'une pièce d'exemple connue (« cuisine-bordeaux-brillante »), sinon null — ce
 * que `/api/simulation/prepare` et `/api/simulation/contact` acceptent avant de le dire au CRM (champ `exemple`).
 */
export function exempleConnu(valeur: unknown): string | null {
  return typeof valeur === "string" && MODELES.some(([id]) => id === valeur) ? valeur : null;
}

/** Les exemples, dans l'ordre ci-dessus ; `pieces` : seulement ceux des pièces que le simulateur publie. */
export function exemplesSimulateur({ pieces, manifeste = MANIFESTE_IMAGES }: { pieces?: readonly string[]; manifeste?: ManifesteImages } = {}): ExempleSimulateur[] {
  return MODELES.map(([id, libelle]) => exempleDe(id, libelle, PAIRES_SERIE_2.find((p) => p.avant === `${id}-avant`), manifeste)).filter((e) => !pieces || pieces.includes(e.piece));
}
