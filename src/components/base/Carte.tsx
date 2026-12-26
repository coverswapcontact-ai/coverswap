import Link from "@/components/LienSite";
import type { ReactNode } from "react";

/**
 * La carte de surface : un bloc gris clair aux coins de 16 px, sans bordure ni ombre, pour ce qui va ensemble (un
 * formulaire, un avis, une porte d'entrée). Pas pour habiller chaque paragraphe : une liste reste une liste. Dedans,
 * boutons clairs, puces et champs passent au blanc (`sur-surface`, globals.css). `href` : toute la carte est le lien.
 */
export const CLASSES_CARTE = "sur-surface rounded-[var(--rayon-md)] bg-fond-2";
/** La même, quand elle est un lien. */
export const CLASSES_CARTE_LIEN = `${CLASSES_CARTE} block transition-colors duration-[var(--duree-courte)] hover:bg-trait`;

export function Carte({ href, className = "p-5 md:p-6", children }: { href?: string; className?: string; children: ReactNode }) {
  if (href) {
    return (
      <Link href={href} className={`${CLASSES_CARTE_LIEN} ${className}`}>
        {children}
      </Link>
    );
  }
  return <div className={`${CLASSES_CARTE} ${className}`}>{children}</div>;
}
