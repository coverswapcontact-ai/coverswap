import { auCatalogue, horsCatalogue, type ReferenceDuFichier } from "./catalogue";

/**
 * Ce que `GET /api/catalogue` sert au CRM (fonction pure, testée) :
 *  - `references` : les seules références proposées, avec tous leurs champs ; `total` les compte ;
 *  - `horsCatalogue` : les références arrêtées, marquées `horsCatalogue: true`, à part — un CRM qui ne connaît pas cette
 *    clé l'ignore (il ne les propose donc plus), un CRM à jour y retrouve une teinte déjà choisie.
 * Le CRM reconnaît la matière à des mots anglais lus dans le nom, `tags` et `categorie` : `categorie` garde ces mots, et le
 * nom d'avant est dans `tags` pour que sa recherche le trouve encore.
 */
const CATEGORIES: Readonly<Record<string, string>> = { bois: "Wood", couleur: "Color", pierre: "Stone", beton: "Concrete", metal: "Steel", textile: "Textile", "liege-vegetal": "Cork & nature", paillettes: "Glitter" };
/** Les sous-familles que le nom seul ne dit pas toujours (« Bianco Nebbia », « Cloud », « Mirror Gold »). */
const CATEGORIES_PAR_SOUS_FAMILLE: Readonly<Record<string, string>> = { Marbre: "Marble", Terrazzo: "Terrazzo", Cuir: "Leather", Lumineux: "Chrome" };

export type ReferenceServie = ReferenceDuFichier & { categorie: string };

const servir = (r: ReferenceDuFichier): ReferenceServie => ({
  ...r,
  categorie: CATEGORIES_PAR_SOUS_FAMILLE[r.sousFamille ?? ""] ?? r.categorie ?? CATEGORIES[r.famille] ?? "",
  tags: r.ancienNom ? [...r.tags, r.ancienNom] : r.tags,
});

export function catalogueServi(liste: readonly ReferenceDuFichier[]): { references: ReferenceServie[]; total: number; horsCatalogue: ReferenceServie[] } {
  const references = auCatalogue(liste).map(servir);
  return { references, total: references.length, horsCatalogue: horsCatalogue(liste).map(servir) };
}
