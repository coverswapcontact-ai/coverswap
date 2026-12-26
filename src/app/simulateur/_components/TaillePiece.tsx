import { DessinFamille, PlanCuisine } from "@/components/espace/Illustrations";
import type { FormatPiece, IdFamilleTarifs } from "@/lib/tarifs-site";

/**
 * Les formes de cuisine qui ont leur plan (picto vu de dessus) : `parallele` (cuisine en couloir) ne s'affiche que si le
 * CRM publie un format de ce nom. Un format sans plan prend le picto de la famille.
 */
const FORMES_CUISINE = ["une-rangee", "en-l", "en-u", "ilot", "parallele"] as const;
type FormeCuisine = (typeof FORMES_CUISINE)[number];
const estForme = (id: string): id is FormeCuisine => (FORMES_CUISINE as readonly string[]).includes(id);

/**
 * « Quelle taille ? » (mission 16, partie 4 ; site 4.0 : dans la demande de devis, facultatif) : les formats du CRM, une
 * colonne chacun, en un geste. Un second toucher retire le choix. Le calcul est ailleurs (`lib/estimation`).
 */
export function TaillePiece({ famille, formats, format, onFormat }: { famille: IdFamilleTarifs; formats: readonly FormatPiece[]; format: string | null; onFormat: (id: string | null) => void }) {
  return (
    // Autant de colonnes que de formats (la salle de bain n'en a que deux) : pas de case vide à droite.
    <div role="group" aria-label="Taille de la pièce (facultatif)" className="grid gap-2" style={{ gridTemplateColumns: `repeat(${formats.length}, minmax(0, 1fr))` }}>
      {formats.map((f) => {
        const choisi = f.id === format;
        return (
          <button key={f.id} type="button" aria-pressed={choisi} onClick={() => onFormat(choisi ? null : f.id)} className={`flex min-h-[44px] flex-col items-center gap-1 rounded-[var(--rayon-sm)] border-2 bg-fond-2 px-2 py-3 text-center transition-colors duration-[var(--duree-courte)] ${choisi ? "border-encre" : "border-transparent hover:border-trait"}`}>
            {famille === "CUISINE" && estForme(f.id) ? <PlanCuisine forme={f.id} className="h-16 w-16" enSvg /> : <DessinFamille famille={famille} className="h-16 w-16" enSvg />}
            <span className="text-[15px] leading-tight font-medium text-encre">{f.libelle}</span>
            <span className="text-[13px] leading-snug text-encre-2">{f.aide}</span>
          </button>
        );
      })}
    </div>
  );
}
