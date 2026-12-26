import { Etiquette } from "@/components/simulation/Etiquette";
import { ImagePreparee } from "@/components/simulation/ImagePreparee";
import { Lien } from "@/components/simulation/Lien";
import { FormulaireRappel } from "./FormulaireRappel";
import { TAILLES_ACCUEIL, cadrageTelephone, type ChoixOuverture } from "./etudes";
import { LIGNE_ACCUEIL, REPERES_ACCUEIL, TITRE_ACCUEIL, lienSimulerAccueil } from "./sections";

/**
 * L'ouverture de l'accueil (site 4.0) : une cuisine refaite, bord à bord, un titre, une phrase, trois repères sans prix.
 *  - Au téléphone, la photo est en haut, l'en-tête posé dessus (`data-photo-en-tete`, globals.css), le titre dessous ;
 *    les deux actions sont dans la barre du bas. Elle prend la hauteur que le texte et la barre laissent :
 *    les repères se voient sur le premier écran, Safari et ses barres compris (390 × 660), et rien d'autre ne dépasse.
 *  - Dès 768 px, la photo remplit l'écran sous l'en-tête et le texte est sur une feuille blanche posée dessus, avec les
 *    deux boutons.
 * La photo est le LCP : seule image prioritaire de la page, préchargée (`prechargementsAccueil`), avec un cadrage en
 * hauteur au téléphone. Dans le document, le titre et les boutons viennent avant elle (clavier, lecteur d'écran).
 */
export function Ouverture({ choix }: { choix: ChoixOuverture | null }) {
  return (
    <section aria-labelledby="titre-accueil" data-photo-en-tete={choix ? "" : undefined} className={`relative flex flex-col${choix ? " max-md:min-h-[calc(100svh-108px)]" : ""}`}>
      <div className={`px-5 pt-[22px] md:px-6${choix ? " md:absolute md:inset-x-0 md:bottom-6 md:z-10" : " md:py-16"}`}>
        <div className="mx-auto max-w-6xl">
          <div className={choix ? "md:w-[584px] md:rounded-[var(--rayon-lg)] md:bg-fond md:p-8" : "max-w-2xl"}>
            <h1 id="titre-accueil" className="titre-1 text-encre">
              {TITRE_ACCUEIL}
            </h1>
            <p className="texte-2 mt-3 md:mt-4">{LIGNE_ACCUEIL}</p>
            <div className="mt-6 flex gap-3 max-md:hidden">
              <Lien href={lienSimulerAccueil("accueil-ouverture")} doubleBarre>
                Simuler ma cuisine
              </Lien>
              <FormulaireRappel depuis="accueil-ouverture" />
            </div>
            <ul className="mt-4 flex gap-2 md:mt-6">
              {REPERES_ACCUEIL.map((r) => (
                <li key={r.valeur} className="flex-1 rounded-[var(--rayon-sm)] bg-fond-2 px-2.5 py-3 md:px-4">
                  <strong className="block text-[17px] leading-snug font-bold text-encre">{r.valeur}</strong>
                  <span className="block text-[12.5px] leading-snug text-encre-2 md:text-[15px]">{r.texte}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      {choix ? (
        <figure className="relative m-0 overflow-hidden bg-fond-2 max-md:order-first max-md:min-h-[240px] max-md:flex-1 md:h-[calc(100svh-61px)] md:max-h-[900px] md:min-h-[580px]">
          <ImagePreparee
            sources={choix.preparees.apres}
            telephone={cadrageTelephone(choix)}
            tailles={TAILLES_ACCUEIL}
            alt={choix.alt}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Sous l'en-tête du téléphone : le logo blanc reste lisible sur un plafond clair. */}
          <span aria-hidden className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-encre/75 to-transparent md:hidden" />
          <figcaption className="absolute bottom-3.5 left-5 flex md:right-6 md:bottom-6 md:left-auto">
            <Etiquette>{choix.type === "ambiance" ? "Ambiance" : choix.etiquette}</Etiquette>
          </figcaption>
        </figure>
      ) : null}
    </section>
  );
}
