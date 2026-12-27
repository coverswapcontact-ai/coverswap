import type { Matiere } from "@/lib/matieres";
import { lchDeHex, trierParTeinte } from "@/lib/teintes";

/**
 * Le choix d'une teinte par famille, le même dans le simulateur (lot 4) et sur les pages Matières (lot 5). Module pur,
 * testé contre le catalogue.
 *
 * `TEINTES_PROPOSEES` : quatre références par famille, montrées à l'étape « Teinte », puis en tête des listes sous
 * `TITRE_CHOISIES`. C'est NOTRE sélection, écrite ici : elle ne vient d'aucune statistique (Lucas la confirme ou la
 * change ici même). Celle des unis est celle des maquettes.
 */
export type FamilleTeinte = { id: string; /** La puce. */ libelle: string; /** « Tous les unis ». */ tous: string };

/** L'ordre des puces. « Unis » plutôt que « Couleurs » : une pierre ou un bois ont aussi une couleur. */
export const FAMILLES_TEINTES: readonly FamilleTeinte[] = [
  { id: "couleur", libelle: "Unis", tous: "Tous les unis" },
  { id: "bois", libelle: "Bois", tous: "Tous les bois" },
  { id: "pierre", libelle: "Pierre", tous: "Toutes les pierres" },
  { id: "beton", libelle: "Béton", tous: "Tous les bétons" },
  { id: "metal", libelle: "Métal", tous: "Tous les métaux" },
  { id: "textile", libelle: "Textile", tous: "Tous les textiles" },
  { id: "liege-vegetal", libelle: "Liège et végétal", tous: "Tout le liège et le végétal" },
  { id: "paillettes", libelle: "Paillettes", tous: "Toutes les paillettes" },
];

/** La puce d'une zone sans teinte : les unis, sauf si la teinte choisie est d'une autre famille. */
export const FAMILLE_DE_DEPART = "couleur";

/** Le titre de nos choix, écrit ici une seule fois (à confirmer par Lucas, comme la sélection). */
export const TITRE_CHOISIES = "Les plus choisies";

export const TEINTES_PROPOSEES: Readonly<Record<string, readonly string[]>> = {
  couleur: ["NF13", "RM20", "NF04", "NF03"],
  bois: ["NF27", "AG14", "D1", "CT58"],
  pierre: ["NE31", "NE70", "MK15", "U50"],
  beton: ["NE24", "NH33", "U21", "U20"],
  metal: ["Q1", "NE47", "NH60", "NE49"],
  textile: ["NH18", "NG07", "LP03", "X51"],
  "liege-vegetal": ["WI01", "NL36", "NL38", "NL34"],
  paillettes: ["R20", "R19", "R7", "R9"],
};

export type Clarte = "clair" | "moyen" | "fonce";
export const CLARTES: readonly { id: Clarte; libelle: string }[] = [
  { id: "clair", libelle: "Clair" },
  { id: "moyen", libelle: "Moyen" },
  { id: "fonce", libelle: "Foncé" },
];

/**
 * Clair, moyen ou foncé : la clarté L* (0 = noir, 100 = blanc) de la couleur moyenne de l'échantillon, donnée du catalogue
 * (`hex`). Les seuils laissent du choix dans chaque case : 172 clairs, 159 moyens, 123 foncés au relevé de décembre 2026.
 */
export function clarteDe(hex: string): Clarte {
  const { L } = lchDeHex(hex);
  return L >= 70 ? "clair" : L < 45 ? "fonce" : "moyen";
}

/** Les teintes proposées d'une famille ; la teinte déjà choisie dans cette famille passe devant si elle n'en est pas. */
export function teintesProposees<T extends Pick<Matiere, "id" | "famille">>(catalogue: readonly T[], famille: string, choisie: string | null): T[] {
  const refs = TEINTES_PROPOSEES[famille] ?? [];
  const parId = new Map(catalogue.map((m) => [m.id, m]));
  const proposees = refs.flatMap((r) => parId.get(r) ?? []);
  const active = choisie && !refs.includes(choisie) ? parId.get(choisie) : null;
  return active && active.famille === famille ? [active, ...proposees.slice(0, 3)] : proposees;
}

/** Les teintes montrées par lot (« Voir plus de teintes ») : des lignes entières à deux comme à quatre par ligne. */
export const TEINTES_PAR_LOT = 32;

/** Nos choix d'abord (ceux de la famille, ou les deux premiers des quatre premières familles), puis les autres rangées par teinte. */
export function rangerTeintes<T extends Pick<Matiere, "id" | "famille" | "hex">>(filtrees: readonly T[], famille: string | null): { choisies: T[]; autres: T[] } {
  const refs = famille ? (TEINTES_PROPOSEES[famille] ?? []) : FAMILLES_TEINTES.slice(0, 4).flatMap((f) => TEINTES_PROPOSEES[f.id].slice(0, 2));
  const parId = new Map(filtrees.map((m) => [m.id, m]));
  const choisies = refs.flatMap((r) => parId.get(r) ?? []);
  const devant = new Set(choisies.map((m) => m.id));
  return { choisies, autres: trierParTeinte(filtrees.filter((m) => !devant.has(m.id))) };
}

/** Le premier lot d'une page Matières, plus court qu'un lot : la suite de la page reste à portée de pouce. */
export const PREMIER_LOT = 20;

/** Ce premier lot (toutes les teintes, ou une famille), rendu par le serveur : nos choix, puis le nuancier. */
export function premieresTeintes<T extends Pick<Matiere, "id" | "famille" | "hex">>(catalogue: readonly T[], famille: string | null): T[] {
  const { choisies, autres } = rangerTeintes(famille ? catalogue.filter((m) => m.famille === famille) : catalogue, famille);
  return [...choisies, ...autres].slice(0, PREMIER_LOT);
}

/**
 * La famille ouverte quand la saisie change : une recherche qui commence regarde partout (« chêne » tapé sous « Unis » ne
 * trouverait rien) ; la famille touchée ensuite la resserre. Les favoris restent les favoris.
 */
export function familleDeLaRecherche(famille: string, avant: string, apres: string): string {
  return !avant.trim() && apres.trim() && famille !== "favoris" ? "tout" : famille;
}
