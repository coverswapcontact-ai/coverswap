import revetements from "@/data/revetements.json";
import type { Matiere } from "./matieres";

/**
 * Le catalogue Cover Styl' du site, LA porte de `src/data/revetements.json` : tout ce qui liste, compte, cherche ou
 * propose des matières lit `CATALOGUE` ; `TOUTES_LES_REFERENCES` garde en plus les références arrêtées par le fabricant
 * (`horsCatalogue: true`), pour nommer une matière sur une image qui la montre encore et pour rediriger sa fiche.
 *
 * Rien ne s'efface : retirer la ligne `"horsCatalogue": true` d'une référence la remet partout (listes, recherche, fiche,
 * plan du site, simulateur) et lève sa redirection, car tout se calcule d'ici (docs/SUIVI.md, « Le catalogue »).
 * Module lourd (le catalogue entier) : côté serveur, ou par l'import dynamique de `chargerCatalogue`.
 */
export type ReferenceDuFichier = Omit<Matiere, "sousFamille"> & {
  sousFamille?: string;
  /** L'ancienne catégorie, gardée sur les seules références arrêtées. */
  categorie?: string;
  horsCatalogue?: true;
};

export const TOUTES_LES_REFERENCES = revetements as ReferenceDuFichier[];

/** Les références qu'on propose : celles du fabricant aujourd'hui. */
export const auCatalogue = (liste: readonly ReferenceDuFichier[]): Matiere[] => liste.filter((r) => !r.horsCatalogue).map((r) => (r.sousFamille ? (r as Matiere) : { ...r, sousFamille: "" }));
export const CATALOGUE: Matiere[] = auCatalogue(TOUTES_LES_REFERENCES);

/** Les références arrêtées : nommées et redirigées, jamais proposées. */
export const horsCatalogue = (liste: readonly ReferenceDuFichier[] = TOUTES_LES_REFERENCES) => liste.filter((r) => r.horsCatalogue);
