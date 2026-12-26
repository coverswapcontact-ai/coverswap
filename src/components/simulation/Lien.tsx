import Link from "@/components/LienSite";
import type { ComponentProps, ReactNode } from "react";
import { classesBouton, type VarianteBouton } from "./Bouton";

/**
 * Le bouton du site en lien (mission 16) : « Simuler ma cuisine » →
 * `/simulateur`, « Demander un devis » → `/contact`… Mêmes variantes, mêmes
 * classes que `Bouton` (`classesBouton`), cible de 56 px ; composant serveur
 * (aucun JavaScript de plus que le lien du site, `LienSite` : `next/link` au
 * préchargement différé, lot F7).
 * `doubleBarre` (site 4.0) : ce bouton mène au même endroit que la barre du bas ; il ne s'affiche qu'à partir de 768 px,
 * où la barre n'existe plus. `data-principal` dit à la barre qu'un bouton rouge est dans la page (`BarreDuBas`).
 */
export type ProprietesLien = Omit<ComponentProps<typeof Link>, "className" | "children"> & {
  variante?: VarianteBouton;
  /** Largeur pleine (mobile d'abord). */
  plein?: boolean;
  doubleBarre?: boolean;
  className?: string;
  children: ReactNode;
};

export function Lien({ variante = "principal", plein = false, doubleBarre = false, className, children, ...props }: ProprietesLien) {
  return (
    <Link {...props} data-principal={variante === "principal" && !doubleBarre ? "" : undefined} className={`${classesBouton(variante, plein)}${doubleBarre ? " max-md:hidden" : ""}${className ? ` ${className}` : ""}`}>
      {children}
    </Link>
  );
}
