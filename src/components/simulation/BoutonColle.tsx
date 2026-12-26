import type { ReactNode } from "react";

/** La place que l'écran garde sous son contenu quand il porte un `BoutonColle`. */
export const RESERVE_BOUTON_COLLE = "pb-28";

/**
 * Le bouton principal du simulateur, collé en bas de l'écran (« Voir le résultat », écran des matières) : `fixed`,
 * au-dessus de la zone de sécurité de l'iPhone. L'écran réserve la place (`RESERVE_BOUTON_COLLE`) pour que rien ne
 * reste caché dessous. Le reste du site a sa barre (`BarreDuBas`).
 */
export function BoutonColle({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-fond">
      <div className="mx-auto w-full max-w-3xl px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">{children}</div>
    </div>
  );
}
