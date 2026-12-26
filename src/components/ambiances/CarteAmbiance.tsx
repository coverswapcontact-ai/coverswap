import Link from "@/components/LienSite";
import type { ReactNode } from "react";
import { DonneesStructurees } from "@/components/ScriptJsonLd";
import { AvantApres } from "@/components/simulation/AvantApres";
import { Photo } from "@/components/simulation/Photo";
import { imageObjetCas, type CasAmbiance } from "./cas";
import { LiensAmbiance } from "./LiensAmbiance";
import { MatieresPosees } from "./MatieresPosees";

/**
 * Le cas d'une ambiance (site 3.0, lots B6 et C1) : un titre, l'image — le curseur avant / après d'une paire calée
 * (« Ambiance · avant / après »), ou la photo seule (« Ambiance ») —, les cartels des matières posées (une même
 * référence sur deux surfaces ne fait qu'un cartel) et « Essayer cette composition chez moi » (le simulateur, la
 * composition posée zone par zone, avec `depuis`). Rendu par « Des cuisines comme la vôtre » (accueil) et par les cas
 * des pages de prestation. Toutes ces images sont générées : jamais « Réalisation », jamais « Simulation ».
 * `resoudreCas` est pur (testé) et vit dans `./cas` (lot F7 : un module de données qui n'importe aucun composant, lu
 * par `lib/partage.ts`) ; `CarteAmbiance` est un composant serveur (seul le curseur est client), rendu dans l'élément
 * de liste de la page.
 */
export { imageObjetCas, regrouperMatieres, resoudreCas, type CasAmbiance } from "./cas";

/**
 * La carte (titre, image, matières posées avec leur échantillon, lien), à poser dans un `<li>`. `cartelsColonnes` : la
 * grille des matières. `children` : une ligne
 * de plus sous les cartels (le prix habituel sur `/realisations`). `sansLien` : pas de lien vers le simulateur (`/pro`,
 * une page sans simulateur). Lot C4 (`/inspirations`) : `balise` (le titre en `h2` quand la carte est directement
 * sous le `h1`), `priorite` (la première image de la page, en `fetchPriority="high"` — une photo seule seulement :
 * une paire n'est jamais prioritaire, ses deux images passeraient devant tout), `liensMatieres` (chaque cartel mène à
 * sa matière).
 * Site 3.0 (lots F4 et F5) : un avant / après pose son `ImageObject` (`imageObjetCas`) ; chaque cartel mène à la fiche
 * de sa matière (`liensMatieres`, vrai par défaut) et la carte à sa prestation (`LiensAmbiance`), sauf sur la page de
 * cette prestation (`ici` : l'adresse de la page).
 */
export function CarteAmbiance({ cas, tailles, cartelsColonnes = "sm:grid-cols-2", sansLien = false, balise = "h3", priorite = false, liensMatieres = true, ici, children }: { cas: CasAmbiance; tailles: string; cartelsColonnes?: string; sansLien?: boolean; balise?: "h2" | "h3"; priorite?: boolean; liensMatieres?: boolean; ici?: string; children?: ReactNode }) {
  const { preparees } = cas;
  const Titre = balise;
  return (
    <>
      <Titre data-ambiance={cas.ambiance.id} className="titre-3 text-encre">
        {cas.nom}
      </Titre>
      <DonneesStructurees data={imageObjetCas(cas)} />
      {preparees.avant ? (
        <AvantApres
          className="mt-3"
          avant={preparees.avant.src}
          apres={preparees.apres.src}
          alt={cas.ambiance.alt}
          altAvant={cas.altAvant}
          ratio={cas.ratio}
          preparees={{ avant: preparees.avant, apres: preparees.apres, tailles }}
          sansOutils
          etiquette="Ambiance · avant / après"
        />
      ) : (
        <Photo nom={cas.ambiance.image} alt={cas.ambiance.alt} ratio={cas.ratio} tailles={tailles} priorite={priorite} etiquette="Ambiance" className="mt-3 rounded-[var(--rayon-md)]" />
      )}
      <MatieresPosees matieres={cas.matieres} nom={`Matières posées : ${cas.nom}`} colonnes={cartelsColonnes} sansLiens={!liensMatieres} className="mt-4" />
      <LiensAmbiance piece={cas.ambiance.piece} ici={ici} />
      {children}
      {sansLien ? null : (
        <Link href={cas.lien} className="mt-2 inline-flex min-h-[44px] self-start items-center text-[16px] font-semibold text-encre underline underline-offset-4 hover:text-encre-2">
          Essayer cette composition chez moi
        </Link>
      )}
    </>
  );
}
