import type { MatiereCartel } from "./cartel";
import { CATALOGUE, TOUTES_LES_REFERENCES } from "./catalogue";
import { cheminMatiere } from "./familles-matieres";

/**
 * Les huit matières montrées sur l'accueil (mission 16, partie 3) : huit
 * références RÉELLES du catalogue Cover Styl' (`src/data/revetements.json`),
 * une par famille d'usage — bois clair, bois foncé, noir mat, blanc mat,
 * marbre, béton, métal, couleur. Chaque tuile mène à la fiche de sa matière (`lienMatiere`, site 3.0, lot D4).
 * `familleCatalogue` est la famille de la référence dans le catalogue (le test
 * vérifie qu'elle n'a pas changé) ; `libelle`, le mot montré sur la tuile.
 */
export type FamilleVedette = "bois-clair" | "bois-fonce" | "noir-mat" | "blanc-mat" | "marbre" | "beton" | "metal" | "couleur";

export type Vedette = { ref: string; famille: FamilleVedette; libelle: string; familleCatalogue: string };

export const MATIERES_VEDETTES: readonly Vedette[] = [
  { ref: "NF27", famille: "bois-clair", libelle: "Bois clair", familleCatalogue: "bois" },
  { ref: "D1", famille: "bois-fonce", libelle: "Bois foncé", familleCatalogue: "bois" },
  { ref: "K1", famille: "noir-mat", libelle: "Noir mat", familleCatalogue: "couleur" },
  { ref: "J3", famille: "blanc-mat", libelle: "Blanc mat", familleCatalogue: "couleur" },
  { ref: "NE31", famille: "marbre", libelle: "Marbre", familleCatalogue: "pierre" },
  { ref: "NE24", famille: "beton", libelle: "Béton", familleCatalogue: "beton" },
  { ref: "Q1", famille: "metal", libelle: "Métal", familleCatalogue: "metal" },
  { ref: "RM20", famille: "couleur", libelle: "Vert sauge", familleCatalogue: "couleur" },
];

export { referenceDeLAdresse } from "./matieres";

type Reference = { id: string; nom: string; famille: string; finition?: string; hex?: string; variante?: MatiereCartel["variante"]; horsCatalogue?: true };

/** Les vedettes avec leur nom lu dans le catalogue ; une référence disparue du catalogue n'est pas montrée. */
export function matieresVedettes(catalogue: readonly Reference[] = CATALOGUE): (Vedette & { nom: string })[] {
  const parId = new Map(catalogue.map((r) => [r.id, r]));
  return MATIERES_VEDETTES.flatMap((v) => {
    const r = parId.get(v.ref);
    return r ? [{ ...v, nom: r.nom }] : [];
  });
}

/**
 * L'adresse d'une matière, la seule source des liens vers une matière (site 3.0, lot D4) : sa fiche,
 * `/matieres/<famille>/<REF>` (`cheminMatiere`, la famille lue dans le catalogue) ; une référence absente du catalogue
 * garde l'ancienne adresse, le présentoir ouvert sur elle (`/matieres?ref=`, toujours servie : `referenceDeLAdresse`) ; une
 * référence arrêtée mène à sa famille.
 * Côté serveur : le catalogue entier ne part pas dans le navigateur (le calque des ambiances appelle `cheminMatiere`
 * avec la famille qu'il connaît).
 */
export function lienMatiere(ref: string, catalogue: readonly Reference[] = TOUTES_LES_REFERENCES): string {
  const r = catalogue.find((x) => x.id === ref);
  return cheminMatiere(ref, r?.famille, r?.horsCatalogue);
}

/**
 * Site 3.0 (lot B6) : le cartel d'une référence lu dans le catalogue (nom, famille, finition, couleur), pour un
 * échantillon ou la légende d'une ambiance (`arretee` si le fabricant ne la fait plus) ; `null` si elle est inconnue. Côté serveur : le
 * catalogue entier ne part pas dans le navigateur.
 */
export function matiereCartel(ref: string, catalogue: readonly Reference[] = TOUTES_LES_REFERENCES): MatiereCartel | null {
  const r = catalogue.find((x) => x.id === ref);
  return r ? { id: r.id, nom: r.nom, famille: r.famille, ...(r.finition ? { finition: r.finition } : {}), ...(r.variante ? { variante: r.variante } : {}), ...(r.horsCatalogue ? { arretee: true as const } : {}), ...(r.hex ? { hex: r.hex.toUpperCase() } : {}) } : null;
}
