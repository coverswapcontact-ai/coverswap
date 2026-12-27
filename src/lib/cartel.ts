import { libelleFamille } from "./familles-matieres";

/**
 * Le nom d'une matière et ce qui le suit : « Sage », puis « Uni · RM20 ». Fonctions pures, lues par
 * `components/base/Cartel` et l'échantillon ; testées par `components/base/base.test.ts`.
 *
 * Le catalogue Cover Styl' nomme ses matières et ses finitions en anglais : le nom reste celui du fabricant (c'est
 * lui qu'on retrouve sur l'échantillon), la famille et la finition sont dites en français.
 */
export type MatiereCartel = { id: string; nom: string; famille: string; finition?: string; hex?: string; variante?: keyof typeof VARIANTES; /** Arrêtée par le fabricant : nommée sur une image qui la montre, jamais proposée. */ arretee?: true };

/** Les versions d'une référence, d'un mot. */
export const VARIANTES = { HR: "Renforcée", PF: "Sans PVC", XL: "Grande largeur" } as const;

/** La famille au singulier, à côté d'une référence : le mot de la puce « Unis ». */
const FAMILLE_AU_SINGULIER: Readonly<Record<string, string>> = { couleur: "Uni" };

/**
 * Les cinq finitions du fabricant, accordées à « finition ». Les références arrêtées gardent les mots d'avant (« Soft »),
 * que personne ne lit.
 */
export const FINITIONS: Readonly<Record<string, string>> = { Mat: "Mate", Brillant: "Brillante", Soie: "Soie", Métallisé: "Métallisée", Pailleté: "Pailletée" };

/** « Mate » (huit matières sur dix), « Métallisée » à côté de « Métal », « Pailletée » à côté de « Paillettes » : les dire n'apprend rien. */
const FINITIONS_DITES = ["Brillant", "Soie"];

/** Ce qu'on écrit à côté d'une matière que le fabricant ne fait plus. */
export const REFERENCE_ARRETEE = "référence arrêtée";

export const libelleFinition = (finition: string) => FINITIONS[finition] ?? finition;

export const familleDuCartel = (famille: string) => FAMILLE_AU_SINGULIER[famille] ?? libelleFamille(famille);

/** Ce qui suit le nom : « Uni · RM20 » ; la finition seulement quand elle sort de l'ordinaire (« Uni · J4 · Brillante »). */
export function ligneCartel(m: MatiereCartel): string {
  if (m.arretee) return [familleDuCartel(m.famille), m.id, REFERENCE_ARRETEE].join(" · ");
  const finition = m.finition && FINITIONS_DITES.includes(m.finition) ? libelleFinition(m.finition) : null;
  return [familleDuCartel(m.famille), m.id, m.variante ? VARIANTES[m.variante] : null, finition].filter(Boolean).join(" · ");
}

/** Le tout en une ligne : « Sage · Uni · RM20 » (texte d'une image, aria-label). */
export function texteCartel(m: MatiereCartel): string {
  return `${m.nom} · ${ligneCartel(m)}`;
}
