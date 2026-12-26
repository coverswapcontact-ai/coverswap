import type { ReactNode } from "react";
import { FormulaireRappel } from "@/components/accueil/FormulaireRappel";
import Breadcrumb, { type BreadcrumbItem } from "@/components/Breadcrumb";
import { Lien } from "@/components/simulation/Lien";

/**
 * L'ouverture d'une page intérieure (site 4.0) : le fil d'Ariane, le titre, une phrase, puis les deux actions du site.
 * `action` : « Simuler… » en rouge et « Être rappelé », dès 768 px seulement (au téléphone, la barre du bas les porte
 * déjà). `media` : une image ou un film, à droite du titre dès 1 024 px, sous la phrase avant. Composant serveur.
 */
/** L'attribut `sizes` d'un `media` : 7/12 de 1 152 px dès 1 024 px, toute la largeur avant. */
export const TAILLES_MEDIA = "(min-width: 1152px) 644px, (min-width: 1024px) 56vw, (min-width: 768px) calc(100vw - 48px), calc(100vw - 40px)";

export type ActionOuverture = { href: string; libelle: string; depuis: string };

export function OuverturePage({ fil, titre, intro, action, media, children }: { fil: BreadcrumbItem[]; titre: ReactNode; intro?: ReactNode; action?: ActionOuverture; media?: ReactNode; children?: ReactNode }) {
  const texte = (
    <div>
      <h1 className="titre-1 max-w-3xl text-encre">{titre}</h1>
      {intro ? <p className="texte mt-3 max-w-2xl text-encre-2 md:mt-4">{intro}</p> : null}
      {action ? (
        <div className="mt-6 flex flex-wrap gap-3 max-md:hidden">
          <Lien href={action.href} doubleBarre>
            {action.libelle}
          </Lien>
          <FormulaireRappel depuis={action.depuis} />
        </div>
      ) : null}
      {children}
    </div>
  );
  return (
    <section className="px-5 pt-3 md:px-6 md:pt-8">
      <div className="mx-auto max-w-6xl">
        <Breadcrumb items={fil} />
        {media ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-12">
            {texte}
            {media}
          </div>
        ) : (
          texte
        )}
      </div>
    </section>
  );
}
