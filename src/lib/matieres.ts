import { FINITIONS, VARIANTES } from "./cartel";
import { FAMILLES, estFamille } from "./familles-matieres";
import { correspondRecherche } from "./recherche-finitions";
import { CLARTES, clarteDe, FAMILLES_TEINTES, type Clarte } from "./simulateur/teintes-proposees";
import { teinteDe } from "./teintes";

/**
 * La page Matières (mission 16, partie 5) en règles pures, testées (`matieres.test.ts`) : le catalogue Cover Styl'
 * (`src/data/revetements.json`), ses familles et leurs comptes, le filtre (famille, favoris, recherche en français),
 * ce que l'adresse demande (`?famille=`, `?ref=`) et le lien « Essayer sur ma photo » (`/simulateur?ref=`, lu par
 * le simulateur depuis la partie 4).
 *
 * Le catalogue ENTIER n'est chargé par le navigateur qu'à la demande (`chargerCatalogue`, un fichier à part, gardé en
 * mémoire) : la page en rend le premier lot côté serveur (référencement), le reste suit. Le catalogue en
 * feuille de l'espace client (`FeuilleCatalogue`) lit la même copie.
 */

export type Matiere = {
  id: string;
  /** Le nom officiel ; cinq noms servent à deux références : on montre toujours `id` à côté. */
  nom: string;
  /** Le nom d'avant le relevé de décembre 2026 : la recherche le trouve encore. */
  ancienNom?: string;
  famille: string;
  /** Sa famille d'avant le même relevé : son ancienne adresse mène à la nouvelle. */
  ancienneFamille?: string;
  /** La sous-famille du fabricant (« Clair », « Marbre », « Cuir »). */
  sousFamille: string;
  finition: string;
  relief?: "Non texturé" | "Grain fin" | "Texturé";
  /** Les cinq champs qui suivent viennent du relevé officiel ; absents, la fiche n'en dit rien. */
  stock?: "disponible" | "sur-commande";
  largeurCm?: number;
  /** La garantie du film, donnée par le fabricant (10 ans, ou 5 pour quelques références). */
  garantieAns?: number;
  /** Une version d'une autre référence (`base`) : renforcée, sans PVC, grande largeur. */
  variante?: "HR" | "PF" | "XL";
  base?: string;
  contactEau?: "non" | "precaution";
  residusAuRetrait?: true;
  /** Un entretien à part (`ENTRETIENS_PARTICULIERS` des notes) ; sinon celui de la famille. */
  entretien?: "soie" | "miroir" | "aurora" | "raphia" | "liege";
  image: string;
  tags: string[];
  /** La couleur moyenne de l'échantillon (« #RRGGBB ») : le nuancier (`lib/teintes`), la place réservée d'une vignette. */
  hex: string;
};

/** Les matières rendues par lot dans la feuille de l'espace client (trois par ligne). */
export const MATIERES_PAR_PAGE = 30;

/** Mission 16 (partie 6) : le filtrage suit la frappe 150 ms après la dernière touche (INP), le champ tout de suite. */
export const DELAI_RECHERCHE_MS = 150;

export type FiltreMatieres = "tout" | "favoris" | string;

let catalogueEnMemoire: Matiere[] | null = null;

/** Le catalogue, chargé une fois (import dynamique : il ne pèse rien sur l'ouverture de la page). */
export async function chargerCatalogue(): Promise<Matiere[]> {
  if (!catalogueEnMemoire) catalogueEnMemoire = (await import("./catalogue")).CATALOGUE;
  return catalogueEnMemoire;
}

/** Le catalogue s'il est déjà en mémoire (une page déjà visitée l'a chargé), sinon `null`. */
export function catalogueEnMemoireSiCharge(): Matiere[] | null {
  return catalogueEnMemoire;
}

export type ChoixFamille = { id: string; libelle: string; nombre: number };

/** « Tout » puis les familles du simulateur, chacune avec son nombre de références (compté dans les données). */
export function choixFamilles(catalogue: readonly Pick<Matiere, "famille">[]): ChoixFamille[] {
  return [{ id: "tout", libelle: "Tout", nombre: catalogue.length }, ...FAMILLES.map((f) => ({ id: f.id, libelle: f.libelle, nombre: catalogue.filter((m) => m.famille === f.id).length }))];
}

const LIBELLES = new Map(FAMILLES_TEINTES.map((f) => [f.id, f.libelle]));

/**
 * Les mots qu'on tape et que le nom officiel n'a pas (il est en anglais) : le nom d'avant, le mot de la puce (« unis »), la
 * finition (« brillante »), le relief (« texturée »), la version (« renforcée ») et, pour un bois, « clair » ou « foncé » d'après sa teinte mesurée.
 */
function motsEnFrancais(m: Matiere): string[] {
  const teinte = teinteDe(m.famille, m.hex);
  return [m.ancienNom ?? "", LIBELLES.get(m.famille) ?? "", m.variante ? VARIANTES[m.variante] : "", FINITIONS[m.finition] ?? "", m.relief === "Texturé" ? "texturée structurée" : "", teinte.startsWith("Bois") ? teinte : ""];
}

/**
 * Les matières qui répondent au filtre (famille ou favoris), à la recherche et à la clarté (clair, moyen, foncé), dans
 * l'ordre du catalogue. Le simulateur et les pages Matières les rangent ensuite (`rangerTeintes`) ; la feuille de
 * l'espace garde l'ordre du catalogue.
 */
export function filtrerMatieres<T extends Matiere>(catalogue: readonly T[], { filtre, recherche = "", favoris = [], clarte = null }: { filtre: FiltreMatieres; recherche?: string; favoris?: readonly string[]; clarte?: Clarte | null }): T[] {
  const q = recherche.trim();
  return catalogue.filter((m) => {
    if (filtre === "favoris" && !favoris.includes(m.id)) return false;
    if (filtre !== "tout" && filtre !== "favoris" && m.famille !== filtre) return false;
    if (clarte && clarteDe(m.hex) !== clarte) return false;
    return !q || correspondRecherche({ ...m, categorie: m.sousFamille, tags: [...m.tags, ...motsEnFrancais(m)] }, q);
  });
}

/** Un mot entre guillemets, sans que la ligne se coupe entre le guillemet et lui. */
const cite = (mot: string) => `«\u00a0${mot}\u00a0»`;

/**
 * Le message d'une liste vide, le même sur les pages Matières et dans les feuilles : pas encore de favori (le
 * geste pour en garder un), rien dans la famille ouverte, sinon aucune correspondance (des recherches qui marchent). `chose` : ce que l'écran
 * appelle une tuile (« matière » sur la page, « échantillon » dans la feuille).
 */
export function messageAucuneMatiere(filtre: FiltreMatieres, recherche: string, chose: "matière" | "échantillon" = "matière", clarte: Clarte | null = null): string {
  if (clarte) return "Aucune teinte pour ce choix : enlevez un filtre.";
  if (filtre === "favoris" && !recherche) return chose === "matière" ? "Pas encore de favori : touchez le cœur d'une matière pour la garder ici." : "Pas encore de favori : touchez le cœur d'un échantillon pour le garder ici.";
  if (filtre !== "tout" && filtre !== "favoris") return `Rien dans cette famille pour ${cite(recherche.trim())}.`;
  return `Aucune matière ne correspond. Essayez ${cite("bois clair")}, ${cite("blanc")} ou ${cite("marbre")}.`;
}

/**
 * La référence demandée par l'adresse de la page Matières (`?ref=K1`, matières d'une réalisation) : celle du catalogue,
 * ou `null` (absente, inconnue, arrêtée).
 */
export function referenceDeLAdresse<T extends { id: string }>(ref: string | null | undefined, catalogue: readonly T[]): T | null {
  const id = ref?.trim();
  if (!id) return null;
  return catalogue.find((r) => r.id === id) ?? null;
}

export type EtatListeMatieres<T> = { visibles: T[]; attend: boolean; reste: number; echec: boolean; message: string };

/**
 * Ce que la liste d'une page Matières montre, selon ce qui est arrivé (`filtrees` : le catalogue filtré et rangé, `null`
 * tant qu'il n'est pas là). `depart` : la liste rendue par le serveur, « tout » ou la famille de la page.
 *  - avant le catalogue : le premier lot du serveur, compté au nombre de sa famille (« Voir plus » l'annonce déjà) ; tout
 *    autre filtre attend (`attend` : le squelette) ;
 *  - catalogue en ÉCHEC : seulement ce qui est là — le compte des matières affichées (jamais le total du
 *    catalogue), le message d'échec même quand le premier lot est visible, et pas de « Voir plus » ;
 *  - catalogue arrivé : le compte filtré, ou le message d'une liste vide.
 */
export function etatListeMatieres<T>({ filtrees, probleme, depart = "tout", filtre, recherche, clarte = null, premieres, familles, limite }: { filtrees: readonly T[] | null; probleme: boolean; depart?: string; filtre: FiltreMatieres; recherche: string; clarte?: Clarte | null; premieres: readonly T[]; familles: readonly ChoixFamille[]; limite: number }): EtatListeMatieres<T> {
  const q = recherche.trim();
  const echec = probleme && !filtrees;
  const brut = filtre === depart && !q && !clarte;
  const attend = !filtrees && !probleme && (!brut || limite > premieres.length);
  const liste = filtrees ?? (brut ? premieres : []);
  const total = filtrees ? filtrees.length : echec ? liste.length : (familles.find((f) => f.id === filtre)?.nombre ?? liste.length);
  const reste = echec ? 0 : Math.max(0, total - Math.min(limite, total));
  const ou = filtre === "favoris" ? " dans vos favoris" : filtre === "tout" || filtre === depart ? "" : ` dans ${cite(LIBELLES.get(filtre) ?? filtre)}`;
  const ton = clarte ? `, en ${CLARTES.find((c) => c.id === clarte)?.libelle.toLowerCase()}` : "";
  const message = echec
    ? liste.length === 0
      ? "Le catalogue ne s'est pas chargé. Vérifiez votre réseau, puis rechargez la page."
      : `Le reste du catalogue ne s'est pas chargé (${total} matières affichées). Vérifiez votre réseau, puis rechargez la page.`
    : filtrees && filtrees.length === 0
      ? messageAucuneMatiere(filtre, recherche, "matière", clarte)
      : `${total} matière${total > 1 ? "s" : ""}${ou}${q ? ` pour ${cite(q)}` : ""}${ton}`;
  return { visibles: liste.slice(0, limite), attend, reste, echec, message };
}

/**
 * Ce que l'adresse demande (`?famille=bois`, `?ref=K1`, tuiles de l'accueil, matières d'une réalisation) :
 *  - `ouverte` : la matière de `?ref=` si elle est au catalogue, sinon rien (une référence inconnue n'ouvre rien) ;
 *  - `famille` : `?famille=` si c'est une famille du catalogue, sinon celle de la matière demandée, sinon « tout »
 *    (une famille inconnue ne filtre rien).
 * Sans catalogue (pas encore chargé), `ouverte` est `null` : la page relit l'adresse quand il arrive.
 */
export function lireAdresseMatieres<T extends Pick<Matiere, "id" | "famille">>(recherche: string, catalogue: readonly T[] | null): { famille: string; ouverte: T | null } {
  const parametres = new URLSearchParams(recherche);
  const ouverte = catalogue ? referenceDeLAdresse(parametres.get("ref"), catalogue) : null;
  const demandee = parametres.get("famille");
  const famille = estFamille(demandee) ? demandee : ouverte && estFamille(ouverte.famille) ? ouverte.famille : "tout";
  return { famille, ouverte };
}

/**
 * « Essayer sur ma photo » : le simulateur, la matière présélectionnée (posée sur la première zone de la pièce). Site
 * 3.0 : `depuis` dit d'où vient le lien (`matieres`, puis `matiere-fiche` ; repris dans `PIECE_CHOISIE`,
 * `docs/SUIVI.md`). Sans `depuis`, l'adresse ne change pas.
 */
export function lienEssayer(ref: string, depuis?: string): string {
  return `/simulateur?ref=${encodeURIComponent(ref)}${depuis ? `&depuis=${encodeURIComponent(depuis)}` : ""}`;
}
