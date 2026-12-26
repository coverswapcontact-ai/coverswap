/**
 * Squelettes de chargement du simulateur (mission 15, partie 4) : des blocs
 * de la taille finale, dans le gris du fond, avec une pulsation lente (coupée
 * par prefers-reduced-motion). Ils réservent la place : rien ne saute quand
 * le contenu arrive.
 */
export function Squelette({ className, ratio }: { className?: string; ratio?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-[var(--rayon-sm)] bg-fond-2 motion-reduce:animate-none ${className ?? ""}`} style={ratio ? { aspectRatio: ratio } : undefined} />;
}

/** Les grands carrés d'une teinte : deux par ligne au téléphone. La vraie liste et son squelette lisent la même grille. */
export const GRILLE_TEINTES = "grid grid-cols-2 gap-x-3 gap-y-5";
/** Sur les pages Matières, quatre par ligne dès 768 px (une feuille, elle, reste à deux). */
export const COLONNES_TEINTES = "md:grid-cols-4 md:gap-x-5 md:gap-y-8";

/** Les grands carrés des pages Matières, le temps que le catalogue arrive : la vignette, le nom en 16 px, « Uni · RM20 » en 14 px. */
export function SqueletteTeintes({ nombre = 8 }: { nombre?: number }) {
  return (
    <ul className={`${GRILLE_TEINTES} ${COLONNES_TEINTES}`} aria-hidden>
      {Array.from({ length: nombre }, (_, i) => (
        <li key={i}>
          <Squelette ratio="1 / 1" />
          <div className="mt-2.5 flex h-[20px] items-center">
            <Squelette className="h-3.5 w-2/3" />
          </div>
          <div className="mt-0.5 flex h-[21px] items-center">
            <Squelette className="h-3 w-1/2" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Une grille de tuiles carrées, trois par ligne (la feuille de l'espace client, catalogue en chargement). */
export function SqueletteTuiles({ nombre = 9 }: { nombre?: number }) {
  return (
    <ul className="grid grid-cols-3 gap-x-2.5 gap-y-3" aria-hidden>
      {Array.from({ length: nombre }, (_, i) => (
        <li key={i}>
          <Squelette ratio="1 / 1" />
          <Squelette className="mt-1.5 h-3.5 w-3/4" />
        </li>
      ))}
    </ul>
  );
}
