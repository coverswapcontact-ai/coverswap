import releve from "@/data/air-et-feu.json";
import { FABRICANT_EN_PETIT } from "@/data/faits-fabricant";

/**
 * L'air de la maison et le feu, référence par référence, lus sur la fiche officielle de chacune
 * (`https://coverstyl.com/fr/collection/<famille>/<code>/`, onglet « Certifications » ; relevé vérifié le 27/12/2026).
 * Une référence absente de `airAPlus` n'a pas de mesure publiée : la fiche le dit, elle n'affirme rien.
 * Module serveur : il n'alourdit ni le catalogue du navigateur, ni `/api/catalogue`.
 */
const AIR_MESURE: ReadonlySet<string> = new Set(releve.airAPlus);
const CLASSES_DE_FEU: ReadonlyMap<string, string> = new Map(Object.entries(releve.feu).flatMap(([classe, refs]) => refs.map((ref) => [ref, classe] as const)));

/** Le classement, avec les mots du client : la part prise au feu (B, C, D), la fumée (s1, s2), les gouttes (d0). */
const FEU_EN_MOTS: Readonly<Record<string, string>> = {
  "B-s1,d0": "Il alimente très peu le feu et fume peu. Il ne fait pas de gouttes enflammées.",
  "C-s1,d0": "Il alimente peu le feu et fume peu. Il ne fait pas de gouttes enflammées.",
  "C-s2,d0": "Il alimente peu le feu, avec une fumée modérée. Il ne fait pas de gouttes enflammées.",
  "D-s1,d0": "Il peut brûler, comme un panneau de bois, et fume peu. Il ne fait pas de gouttes enflammées.",
  "D-s2,d0": "Il peut brûler, comme un panneau de bois, avec une fumée modérée. Il ne fait pas de gouttes enflammées.",
  M1: "Il s'enflamme difficilement.",
};

export const airMesure = (ref: string) => AIR_MESURE.has(ref);
export const classeDeFeu = (ref: string) => CLASSES_DE_FEU.get(ref);

export const airDeLaFiche = (ref: string) =>
  airMesure(ref)
    ? "Le fabricant a fait mesurer ce que ce film dégage dans l'air d'une pièce : très peu, c'est la meilleure note. Et rien ne sèche après la pose."
    : "Le fabricant n'a pas publié de mesure pour cette référence. Si c'est important pour vous, demandez-nous une matière mesurée : la plupart le sont.";

export const feuDeLaFiche = (ref: string) => {
  const mots = FEU_EN_MOTS[classeDeFeu(ref) ?? ""];
  return mots ? `${mots} C'est ce que dit le classement officiel du fabricant.` : null;
};

/** Les mentions officielles, en petit, tout en bas de la fiche. */
export function mentionsDeLaFiche(ref: string): string {
  const classe = classeDeFeu(ref);
  const essais = [airMesure(ref) ? "émissions dans l'air intérieur A+" : null, classe ? `réaction au feu ${classe} (${classe === "M1" ? "NF P 92-507" : "EN 13501-1"})` : null, "marquage CE"].filter(Boolean).join(", ");
  return `Mentions du fabricant pour ${ref} : ${essais}. ${FABRICANT_EN_PETIT}`;
}
