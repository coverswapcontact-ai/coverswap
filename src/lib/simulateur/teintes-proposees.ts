import type { Matiere } from "@/lib/matieres";
import { lchDeHex, trierParTeinte } from "@/lib/teintes";

/**
 * Les teintes que le simulateur met en avant (site 4.0, lot 4). Module pur, testé contre le catalogue.
 *
 * `TEINTES_PROPOSEES` : quatre références par famille, montrées à l'étape « Teinte » puis en tête de « Tout voir » sous
 * « Les plus choisies ». C'est NOTRE sélection, écrite ici : elle ne vient d'aucune statistique (Lucas la confirme ou la
 * change ici même). Celle des unis est celle des maquettes.
 */
export type FamilleTeinte = { id: string; /** La puce. */ libelle: string; /** « Tous les unis ». */ tous: string; /** Sous une teinte : « Pierre · NE31 ». */ singulier: string };

/** L'ordre des puces. « Unis » plutôt que « Couleurs » (le mot des pages Matières) : « Quelle teinte ? », « Couleurs » se répéterait. */
export const FAMILLES_TEINTES: readonly FamilleTeinte[] = [
  { id: "couleur", libelle: "Unis", tous: "Tous les unis", singulier: "Uni" },
  { id: "bois", libelle: "Bois", tous: "Tous les bois", singulier: "Bois" },
  { id: "pierre", libelle: "Pierre", tous: "Toutes les pierres", singulier: "Pierre" },
  { id: "beton", libelle: "Béton", tous: "Tous les bétons", singulier: "Béton" },
  { id: "metal", libelle: "Métal", tous: "Tous les métaux", singulier: "Métal" },
  { id: "textile", libelle: "Textile", tous: "Tous les textiles", singulier: "Textile" },
  { id: "paillettes", libelle: "Paillettes", tous: "Toutes les paillettes", singulier: "Paillettes" },
];

/** La puce d'une zone sans teinte : les unis, sauf si la teinte choisie est d'une autre famille. */
export const FAMILLE_DE_DEPART = "couleur";

export const TEINTES_PROPOSEES: Readonly<Record<string, readonly string[]>> = {
  couleur: ["NF13", "RM20", "NF04", "NF03"],
  bois: ["NF27", "AG14", "D1", "CT58"],
  pierre: ["NE31", "NE32", "MK15", "U50"],
  beton: ["NE24", "NH51", "NE25", "U20"],
  metal: ["Q1", "NE47", "NH60", "NE49"],
  textile: ["NH18", "NG07", "LP03", "X51"],
  paillettes: ["J7", "R19", "R7", "R9"],
};

export type Clarte = "clair" | "moyen" | "fonce";
export const CLARTES: readonly { id: Clarte; libelle: string }[] = [
  { id: "clair", libelle: "Clair" },
  { id: "moyen", libelle: "Moyen" },
  { id: "fonce", libelle: "Foncé" },
];

/**
 * Clair, moyen ou foncé : la clarté L* (0 = noir, 100 = blanc) de la couleur moyenne de l'échantillon, donnée du catalogue
 * (`hex`). Les seuils laissent du choix dans chaque case : 186 clairs, 193 moyens, 118 foncés sur les 497 références.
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

/** « Les plus choisies » d'abord (celles de la famille, ou les deux premières de chaque famille), puis les autres rangées par teinte. */
export function rangerTeintes<T extends Pick<Matiere, "id" | "famille" | "hex">>(filtrees: readonly T[], famille: string | null): { choisies: T[]; autres: T[] } {
  const refs = famille ? (TEINTES_PROPOSEES[famille] ?? []) : FAMILLES_TEINTES.slice(0, 5).flatMap((f) => TEINTES_PROPOSEES[f.id].slice(0, 2));
  const parId = new Map(filtrees.map((m) => [m.id, m]));
  const choisies = refs.flatMap((r) => parId.get(r) ?? []);
  const devant = new Set(choisies.map((m) => m.id));
  return { choisies, autres: trierParTeinte(filtrees.filter((m) => !devant.has(m.id))) };
}
