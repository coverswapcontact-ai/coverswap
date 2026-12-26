import Link from "@/components/LienSite";
import { Cartel } from "@/components/base/Cartel";
import { VignetteEchantillon } from "@/components/base/Echantillon";
import { lienMatiere } from "@/lib/matieres-vedettes";
import type { CasAmbiance } from "./cas";

/**
 * Les matières posées sur une image, sous elle : l'échantillon, le nom, puis où il est posé et sa référence. Chacune
 * mène à sa fiche, sauf `sansLiens`. `colonnes` : la grille. Composant serveur.
 */
export function MatieresPosees({ matieres, nom, colonnes = "sm:grid-cols-2", sansLiens = false, className }: { matieres: CasAmbiance["matieres"]; /** Pour les lecteurs d'écran. */ nom: string; colonnes?: string; sansLiens?: boolean; className?: string }) {
  return (
    <ul aria-label={nom} className={["grid gap-x-4 gap-y-3", colonnes, className].filter(Boolean).join(" ")}>
      {matieres.map(({ matiere, surfaces }) => {
        const contenu = (
          <>
            <VignetteEchantillon matiere={matiere} className="w-12 shrink-0" />
            <Cartel matiere={matiere} surface={surfaces} balise="span" className="min-w-0" />
          </>
        );
        return (
          <li key={matiere.id}>
            {sansLiens ? (
              <span className="flex items-center gap-3">{contenu}</span>
            ) : (
              <Link href={lienMatiere(matiere.id)} className="flex items-center gap-3 underline-offset-4 hover:underline">
                {contenu}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
