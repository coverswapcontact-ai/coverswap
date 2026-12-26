import type { ReactNode } from "react";

/**
 * L'étiquette d'honnêteté posée sur une image : « Simulation » (un rendu du simulateur, rien d'autre), « Ambiance » (une
 * image générée, jamais un chantier), « Ambiance · avant / après », « Réalisation » (un vrai chantier, toujours montré en
 * premier), « Démonstration » (mission 22 : l'affiche de la démo du simulateur) ; et les deux bouts du curseur, « Avant »
 * et « Après ». UN seul dessin partout : une pilule d'encre à 72 %, le texte en blanc (7,3:1 au pire, sur une photo blanche).
 */
export type TexteEtiquette = "Simulation" | "Ambiance" | "Ambiance · avant / après" | "Réalisation" | "Démonstration" | "Avant" | "Après";

/** Les textes permis, dans l'ordre de docs/DESIGN.md (« L'étiquette d'honnêteté »). */
export const TEXTES_ETIQUETTE: readonly TexteEtiquette[] = ["Réalisation", "Simulation", "Ambiance", "Ambiance · avant / après", "Démonstration", "Avant", "Après"];

/** `muette` : posée sur une image décorative (`alt=""`), l'étiquette est cachée aux lecteurs d'écran (`aria-hidden`). */
export function Etiquette({ children, className, muette = false }: { children: TexteEtiquette | ReactNode; className?: string; muette?: boolean }) {
  return (
    <span aria-hidden={muette || undefined} className={`inline-flex items-center rounded-full bg-encre/72 px-3 py-1.5 text-[12.5px] leading-none font-semibold text-blanc${className ? ` ${className}` : ""}`}>
      {children}
    </span>
  );
}
