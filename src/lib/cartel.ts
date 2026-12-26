import { libelleFamille } from "./familles-matieres";

/**
 * Le nom d'une matière et ce qui le suit : « Sage Green », puis « Uni · RM20 ». Fonctions pures, lues par
 * `components/base/Cartel` et l'échantillon ; testées par `components/base/base.test.ts`.
 *
 * Le catalogue Cover Styl' nomme ses matières et ses finitions en anglais : le nom reste celui du fabricant (c'est
 * lui qu'on retrouve sur l'échantillon), la famille et la finition sont dites en français.
 */
export type MatiereCartel = { id: string; nom: string; famille: string; finition?: string; hex?: string };

/** La famille au singulier, à côté d'une référence : le mot de la puce « Unis ». */
const FAMILLE_AU_SINGULIER: Readonly<Record<string, string>> = { couleur: "Uni" };

/**
 * Les quatre finitions du catalogue, glosées en français. 474 matières sur 497 sont « Soft », la finition courante
 * du fabricant (mate ou laquée selon la matière) : « Standard ».
 */
export const FINITIONS: Readonly<Record<string, string>> = { Soft: "Standard", Structured: "Structurée", Rustic: "Rustique", Glitter: "Pailletée" };

/** « Standard » (474 matières sur 497), et « Pailletée » à côté de « Paillettes » : les dire n'apprend rien. */
const FINITIONS_TUES = ["Soft", "Glitter"];

export const libelleFinition = (finition: string) => FINITIONS[finition] ?? finition;

export const familleDuCartel = (famille: string) => FAMILLE_AU_SINGULIER[famille] ?? libelleFamille(famille);

/** Ce qui suit le nom : « Uni · RM20 » ; la finition seulement quand elle sort de l'ordinaire (« Bois · AA01 · Structurée »). */
export function ligneCartel(m: MatiereCartel): string {
  const finition = m.finition && !FINITIONS_TUES.includes(m.finition) ? libelleFinition(m.finition) : null;
  return [familleDuCartel(m.famille), m.id, finition].filter(Boolean).join(" · ");
}

/** Le tout en une ligne : « Sage Green · Uni · RM20 » (texte d'une image, aria-label). */
export function texteCartel(m: MatiereCartel): string {
  return `${m.nom} · ${ligneCartel(m)}`;
}
