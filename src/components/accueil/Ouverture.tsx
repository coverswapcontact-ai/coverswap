import { Etiquette } from "@/components/simulation/Etiquette";
import { ImagePreparee } from "@/components/simulation/ImagePreparee";
import { Lien } from "@/components/simulation/Lien";
import { CurseurOuverture } from "./CurseurOuverture";
import { FormulaireRappel } from "./FormulaireRappel";
import { TAILLES_ACCUEIL, cadrageTelephone, type ChoixOuverture } from "./etudes";
import { LIGNE_ACCUEIL, PHRASE_MEUBLES, REPERES_ACCUEIL, TITRE_ACCUEIL, lienSimulerAccueil } from "./sections";

const PRIORITAIRE = { tailles: TAILLES_ACCUEIL, loading: "eager", fetchPriority: "high", decoding: "async", draggable: false, className: "pointer-events-none absolute inset-0 h-full w-full object-cover" } as const;

/**
 * L'ouverture de l'accueil : l'avant / après d'une cuisine, bord à bord, qu'on parcourt au pouce (`CurseurOuverture`), ce
 * que fait CoverSwap et où, trois repères sans prix.
 *  - Au téléphone, la photo est en haut, l'en-tête posé dessus (`data-photo-en-tete`, globals.css), au rapport de l'image :
 *    la cuisine se voit en entier. Le titre est dessous ; les deux actions sont dans la barre du bas.
 *  - Dès 768 px, la photo remplit l'écran sous l'en-tête et le texte est sur une feuille blanche posée dessus, avec les
 *    deux boutons.
 * Les deux photos sont le LCP : seules images prioritaires de la page, préchargées (`prechargementsAccueil`). Dans le
 * document, le titre et les boutons viennent avant elles (clavier, lecteur d'écran).
 */
export function Ouverture({ choix }: { choix: ChoixOuverture | null }) {
  return (
    <section aria-labelledby="titre-accueil" data-photo-en-tete={choix ? "" : undefined} className="relative flex flex-col">
      <div className={`px-5 pt-[22px] md:px-6${choix ? " md:absolute md:inset-x-0 md:bottom-6 md:z-10" : " md:py-16"}`}>
        <div className="mx-auto max-w-6xl">
          <div className={choix ? "md:w-[656px] md:rounded-[var(--rayon-lg)] md:bg-fond md:p-8" : "max-w-2xl"}>
            <h1 id="titre-accueil" className="titre-1 text-encre">
              {TITRE_ACCUEIL}
            </h1>
            <p className="texte-2 mt-3 md:mt-4">{LIGNE_ACCUEIL}</p>
            <div className="mt-6 flex flex-wrap gap-3 max-md:hidden">
              <Lien href={lienSimulerAccueil("accueil-ouverture")} doubleBarre>
                Simuler ma cuisine
              </Lien>
              <Lien href="/matieres" variante="clair">
                Voir les matières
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
            <p className="mt-3 text-[13.5px] leading-snug text-encre-2 md:text-[15px]">{PHRASE_MEUBLES}</p>
          </div>
        </div>
      </div>
      {choix ? (
        <figure className="relative m-0 overflow-hidden bg-fond-2 max-md:order-first max-md:aspect-[960/736] md:h-[calc(100svh-61px)] md:max-h-[900px] md:min-h-[580px]">
          <CurseurOuverture
            avant={<ImagePreparee sources={choix.preparees.avant} telephone={cadrageTelephone(choix, "avant")} alt={choix.altAvant} {...PRIORITAIRE} />}
            apres={<ImagePreparee sources={choix.preparees.apres} telephone={cadrageTelephone(choix)} alt={choix.alt} {...PRIORITAIRE} />}
          />
          {/* Sous l'en-tête du téléphone : le logo blanc reste lisible sur un plafond clair. */}
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-encre/75 to-transparent md:hidden" />
          <figcaption className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 md:inset-x-6 md:top-6 md:bottom-auto">
            <Etiquette>Avant</Etiquette>
            <Etiquette>{choix.type === "ambiance" ? "Ambiance" : choix.etiquette}</Etiquette>
            <Etiquette>Après</Etiquette>
          </figcaption>
        </figure>
      ) : null}
    </section>
  );
}
