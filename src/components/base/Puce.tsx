import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * La puce : un choix en un geste (une famille, un créneau, une zone) ou un petit lien de liste. Une pilule de 44 px,
 * grise ; choisie, elle passe au noir (jamais au rouge, réservé à l'action principale). `classesPuce` sert aux liens et
 * aux libellés de case à cocher ; `Puce` est le bouton, qui dit son état (`aria-pressed`). Composant partagé.
 */
export function classesPuce(choisie = false): string {
  return `inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap transition-colors duration-[var(--duree-courte)] ${choisie ? "bg-encre text-blanc" : "bg-pose text-encre hover:bg-trait"}`;
}

export function Puce({ choisie, className, children, ...props }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "aria-pressed"> & { choisie: boolean; children: ReactNode }) {
  return (
    <button {...props} type="button" aria-pressed={choisie} className={`${classesPuce(choisie)}${className ? ` ${className}` : ""}`}>
      {children}
    </button>
  );
}
