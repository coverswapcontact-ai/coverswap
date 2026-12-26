import { libelleFamille } from "./familles-matieres";

/**
 * Le nom d'une matière et ce qui le suit : « Sage Green », puis « Couleur · RM20 ». Fonctions pures, lues par
 * `components/base/Cartel` et l'échantillon ; testées par `components/base/base.test.ts`.
 *
 * Le catalogue Cover Styl' nomme ses matières et ses finitions en anglais : le nom reste celui du fabricant (c'est
 * lui qu'on retrouve sur l'échantillon), la famille et la finition sont dites en français.
 */
export type MatiereCartel = { id: string; nom: string; famille: string; finition?: string; hex?: string };

/** La famille au singulier, à côté d'une référence (« Couleur · RM20 ») ; les filtres gardent le pluriel (« Couleurs »). */
const FAMILLE_AU_SINGULIER: Readonly<Record<string, string>> = { couleur: "Couleur" };

/**
 * Les quatre finitions du catalogue, glosées en français. 474 matières sur 497 sont « Soft », la finition courante
 * du fabricant (mate ou laquée selon la matière) : « Standard ».
 */
export const FINITIONS: Readonly<Record<string, string>> = { Soft: "Standard", Structured: "Structurée", Rustic: "Rustique", Glitter: "Pailletée" };

/** La finition de 474 matières sur 497 : la dire partout n'apprend rien. */
const FINITION_COURANTE = "Soft";

export const libelleFinition = (finition: string) => FINITIONS[finition] ?? finition;

export const familleDuCartel = (famille: string) => FAMILLE_AU_SINGULIER[famille] ?? libelleFamille(famille);

/** Ce qui suit le nom : « Couleur · RM20 » ; la finition seulement quand elle sort de l'ordinaire (« Bois · AA13 · Structurée »). */
export function ligneCartel(m: MatiereCartel): string {
  const finition = m.finition && m.finition !== FINITION_COURANTE ? libelleFinition(m.finition) : null;
  return [familleDuCartel(m.famille), m.id, finition].filter(Boolean).join(" · ");
}

/** Le tout en une ligne : « Sage Green · Couleur · RM20 » (texte d'une image, aria-label). */
export function texteCartel(m: MatiereCartel): string {
  return `${m.nom} · ${ligneCartel(m)}`;
}
