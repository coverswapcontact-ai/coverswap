import { inspirations, type AmbianceResolue } from "./ambiances";
import { CATALOGUE } from "./catalogue";
import { FAMILLES, TIROIRS } from "./familles-matieres";
import type { Matiere } from "./matieres";
import { trierParTeinte } from "./teintes";

/**
 * Les pages de famille (`/matieres/<famille>`, site 3.0, lot D3 ; énoncé, phase D) en règles pures, lues côté serveur
 * (testées : `src/app/matieres/familles.test.ts`) :
 *  - `SLUGS_FAMILLES` : une adresse par famille, les identifiants de famille du catalogue (`bois`, `couleur`, `textile`,
 *    `pierre`, `metal`, `beton`, `liege-vegetal`, `paillettes`), stables : ce sont aussi ceux de `?famille=` et des fiches de D4
 *    (`/matieres/<famille>/<REF>`) ; rangées de la plus fournie à la moins fournie ;
 *  - `nuancierDeFamille` : toutes ses matières, rangées par teinte (`trierParTeinte`) ;
 *  - `ambiancesDeFamille` : trois ambiances de /inspirations où on la voit — celles où elle couvre la plus grande
 *    part des surfaces, une pièce différente d'abord ; aucune pour une famille jamais posée dans une ambiance.
 */

/** Les familles, de la plus fournie à la moins fournie. */
export const SLUGS_FAMILLES: readonly string[] = FAMILLES.map((f) => f.id).sort((a, b) => CATALOGUE.filter((m) => m.famille === b).length - CATALOGUE.filter((m) => m.famille === a).length);

export const estSlugFamille = (slug: string) => SLUGS_FAMILLES.includes(slug);

/** Le nom d'une famille sur sa page (« Bétons et stucs »). */
export const nomDeFamille = (id: string) => TIROIRS[id] ?? id;

/** Toutes les matières d'une famille, rangées par teinte. */
export function nuancierDeFamille<T extends Pick<Matiere, "famille" | "hex"> = Matiere>(famille: string, catalogue: readonly T[] = CATALOGUE as unknown as T[]): T[] {
  return trierParTeinte(catalogue.filter((m) => m.famille === famille));
}

/** La part des surfaces d'une ambiance couvertes par la famille (0 à 1), sans les références arrêtées. */
const part = (a: AmbianceResolue, famille: string) => (a.surfaces.length ? a.surfaces.filter((s) => s.famille === famille && !s.arretee).length / a.surfaces.length : 0);

/**
 * Trois ambiances (d'inspiration) où l'on voit la famille : la plus grande part de surfaces d'abord, puis l'ordre de
 * `data/ambiances` ; une pièce différente pour chacune tant que c'est possible. Liste vide : la page omet la section.
 */
export function ambiancesDeFamille(famille: string, nombre = 3, liste: readonly AmbianceResolue[] = inspirations()): AmbianceResolue[] {
  const candidates = liste
    .map((a, rang) => ({ a, rang, part: part(a, famille) }))
    .filter((c) => c.part > 0)
    .sort((x, y) => y.part - x.part || x.rang - y.rang)
    .map((c) => c.a);
  const retenues: AmbianceResolue[] = [];
  for (const a of candidates) if (retenues.length < nombre && !retenues.some((r) => r.piece === a.piece)) retenues.push(a);
  for (const a of candidates) if (retenues.length < nombre && !retenues.includes(a)) retenues.push(a);
  return retenues;
}

/** Le nombre de mots d'un texte (un mot = une suite de lettres ou de chiffres, l'apostrophe comprise). */
export const compterMots = (texte: string) => (texte.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? []).length;
