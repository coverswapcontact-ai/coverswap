import type { ButtonHTMLAttributes, ReactNode } from "react";
import { IconeRetour } from "@/components/espace/Illustrations";
import Link from "@/components/LienSite";
import { NB_ETAPES } from "@/lib/simulateur/ecrans";

/**
 * Le cadre commun des étapes du simulateur (site 4.0, lot 4) : le bouton rond (retour, partage), la pastille « Étape 1 sur
 * 2 », la barre d'action du bas, et la mise en page photo + panneau des étapes 2 à 4. Au téléphone, la photo touche les
 * bords et le panneau suit dessous ; dès 1 024 px, la photo est à gauche (elle reste visible) et le panneau à droite.
 */

/** Blanc sur une photo, gris sur la page. */
const classesRond = (surPhoto: boolean) => `flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-encre transition-colors duration-[var(--duree-courte)] hover:bg-trait ${surPhoto ? "bg-fond" : "bg-fond-2"}`;

export function BoutonRond({ libelle, children, ...props }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "className"> & { libelle: string; children: ReactNode }) {
  return (
    <button {...props} type="button" aria-label={libelle} className={classesRond(true)}>
      {children}
    </button>
  );
}

export function PastilleEtape({ etape, surPhoto = false }: { etape: number; surPhoto?: boolean }) {
  return <p className={`flex min-h-9 items-center rounded-full px-3.5 text-[14px] font-semibold whitespace-nowrap text-encre ${surPhoto ? "bg-fond" : "bg-fond-2"}`}>{`Étape ${etape} sur ${NB_ETAPES}`}</p>;
}

/** L'en-tête des écrans sans photo en haut : le retour vers l'accueil, le nom, et où on en est. */
export function EnteteEtape({ etape }: { etape: number }) {
  return (
    <div className="flex items-center justify-between gap-3 pt-[calc(1rem+env(safe-area-inset-top))]">
      <Link href="/" aria-label="Revenir à l'accueil" className={classesRond(false)}>
        <IconeRetour />
      </Link>
      <span className="text-[17px] font-bold tracking-tight text-encre">CoverSwap</span>
      <PastilleEtape etape={etape} />
    </div>
  );
}

/** Collante plutôt que fixe : elle reste sous le pouce tant que son étape défile, et ne recouvre rien à la fin. */
export function BarreAction({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 z-30 -mx-5 bg-fond px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:mx-0 lg:px-0">{children}</div>;
}

type Props = {
  titre: string;
  idTitre: string;
  /** Le retour vers l'étape précédente, posé sur la photo. */
  onRetour: () => void;
  /** À droite du retour : la pastille de l'étape, ou les boutons du résultat. */
  coin?: ReactNode;
  image: ReactNode;
  /** L'étape « Teinte » : la photo prend la hauteur libre et le panneau monte dessus comme une feuille. */
  pleinEcran?: boolean;
  children: ReactNode;
};

export function CadreEtape({ titre, idTitre, onRetour, coin, image, pleinEcran = false, children }: Props) {
  return (
    <section aria-labelledby={idTitre} className={`${pleinEcran ? "flex min-h-[100dvh] flex-col" : ""} lg:mx-auto lg:grid lg:min-h-0 lg:w-full lg:max-w-7xl lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-10 lg:px-6 lg:py-8`}>
      <div className={`relative ${pleinEcran ? "flex min-h-[30dvh] flex-1 flex-col lg:min-h-0" : ""} lg:sticky lg:top-8`}>
        {image}
        <div className="pointer-events-none absolute inset-x-5 top-[calc(1rem+env(safe-area-inset-top))] flex items-center justify-between gap-3 *:pointer-events-auto lg:inset-x-4 lg:top-4">
          <BoutonRond libelle="Revenir à l'étape précédente" onClick={onRetour}>
            <IconeRetour />
          </BoutonRond>
          {coin}
        </div>
      </div>
      <div className={`relative px-5 pt-6 lg:px-0 lg:pt-0 ${pleinEcran ? "-mt-[var(--rayon-lg)] rounded-t-[var(--rayon-lg)] bg-fond lg:mt-0 lg:rounded-none" : ""}`}>
        {/* Reçoit le focus quand l'étape s'ouvre (`Simulateur`) : le lecteur d'écran lit où l'on est. */}
        <h2 id={idTitre} tabIndex={-1} data-titre-etape="" className="titre-2 outline-none">
          {titre}
        </h2>
        {children}
      </div>
    </section>
  );
}
