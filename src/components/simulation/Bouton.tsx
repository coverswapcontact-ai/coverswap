import { useId, type ReactNode } from "react";

/**
 * Le bouton du site, du simulateur et de l'espace. Sans « use client » : `classesBouton` doit rester appelable par les
 * composants serveur (`Lien`). 56 px de haut, coins de 16 px, un libellé qui dit ce qui se passe. Trois états : actif,
 * occupé (le libellé le dit, rien ne tourne), désactivé AVEC la raison lisible dessous (jamais un bouton gris muet).
 *
 *  - `principal` : le rouge CoverSwap, UN par écran, pour l'action principale ;
 *  - `fort` : le noir, pour une action forte qui n'est pas la principale (« Rappelez-moi ») ;
 *  - `clair` : la surface grise (le blanc sur une carte), pour tout le reste ;
 *  - `sur-encre` : le clair, posé sur un bloc noir ;
 *  - `discret` : le lien souligné.
 * Ce fichier est, avec le logo, le seul endroit où le rouge s'écrit (theme.test.ts). `data-principal` : la barre du bas
 * s'efface quand un bouton rouge de la page est à l'écran (`BarreDuBas`).
 */
export type ProprietesBouton = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variante?: VarianteBouton;
  occupe?: boolean;
  /** Libellé pendant l'occupation (« Lancement… »). */
  libelleOccupe?: string;
  /** Une raison : le bouton est désactivé et la raison s'affiche dessous. */
  raisonDesactive?: string | null;
  children: ReactNode;
  /** Largeur pleine (mobile d'abord). */
  plein?: boolean;
};

/** Un champ de fichier invisible (`sr-only`) dans un libellé-bouton : c'est le libellé qui montre le focus clavier (`:has(:focus-visible)`). */
export const FOCUS_FICHIER = "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-encre";

const BASE = "inline-flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-[var(--rayon-md)] text-center text-[17px] leading-tight font-semibold transition-colors duration-[var(--duree-courte)] ease-[var(--ease)] disabled:cursor-not-allowed";
/** Les teintes du bouton principal, sans la forme : pour un libellé-bouton de fichier (`EcranPiece`) qui a sa propre forme. */
export const TEINTE_PRINCIPALE = "bg-accent text-blanc hover:bg-accent-survol active:bg-accent-survol";
/** Pareil pour le bouton clair. */
export const TEINTE_CLAIRE = "bg-pose text-encre hover:bg-trait active:bg-trait";
/** La marge intérieure d'un bouton plein ; le lien souligné (`discret`) n'en a pas : il s'aligne sur le texte. */
const MARGE = "px-5";
const VARIANTES = {
  principal: `${MARGE} ${TEINTE_PRINCIPALE} disabled:bg-trait disabled:text-encre-2`,
  fort: `${MARGE} bg-encre text-blanc hover:bg-encre-survol active:bg-encre-survol disabled:bg-trait disabled:text-encre-2`,
  clair: `${MARGE} ${TEINTE_CLAIRE} disabled:bg-pose disabled:text-encre-2`,
  "sur-encre": `${MARGE} bg-fond/12 text-fond hover:bg-fond/20 active:bg-fond/20 focus-visible:outline-fond disabled:text-sur-encre-2 disabled:hover:bg-fond/12`,
  discret: "text-encre underline underline-offset-4 hover:text-encre-2 disabled:text-encre-2",
};

export type VarianteBouton = keyof typeof VARIANTES;

/** Les classes du bouton : partagées par `Bouton` (un `<button>`) et `Lien` (un `<a>`), pour n'avoir qu'un bouton. */
export function classesBouton(variante: VarianteBouton = "principal", plein = false): string {
  return `${BASE} ${VARIANTES[variante]}${plein ? " w-full" : ""}`;
}

export function Bouton({ variante = "principal", occupe = false, libelleOccupe, raisonDesactive, children, plein = false, className, type = "button", ...props }: ProprietesBouton) {
  const idRaison = useId();
  const desactive = occupe || !!raisonDesactive;
  return (
    <div className={plein ? "w-full" : "inline-flex flex-col"}>
      <button type={type} {...props} data-principal={variante === "principal" ? "" : undefined} disabled={desactive} aria-busy={occupe || undefined} aria-describedby={raisonDesactive ? idRaison : props["aria-describedby"]} className={`${classesBouton(variante, plein)} ${className ?? ""}`}>
        {occupe ? (libelleOccupe ?? "Un instant…") : children}
      </button>
      {raisonDesactive ? (
        <p id={idRaison} role="status" className="mt-1.5 min-h-[20px] text-[14px] leading-snug text-encre-2">
          {raisonDesactive}
        </p>
      ) : null}
    </div>
  );
}
