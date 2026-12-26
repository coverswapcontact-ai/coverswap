import { Lien } from "@/components/simulation/Lien";
import { Photo } from "@/components/simulation/Photo";
import { Section } from "@/components/simulation/Section";
import { lienSimuler } from "@/lib/liens-simulateur";
import { DELAI_RENDU, DELAI_REPONSE, DUREE_POSE_TEXTE } from "@/lib/offre-legere";

/**
 * Les quatre étapes de `/comment-ca-marche`, numérotées, chacune avec sa photo étiquetée : votre photo (« Ambiance »), la
 * simulation (la capture de l'écran Résultat du simulateur : « Simulation »), les échantillons chez vous (« Ambiance »),
 * la pose en une journée (« Ambiance ») ; puis la preuve de finition (`detail-chant`, « Ambiance »), les garanties
 * concrètes et le bouton principal. `note` : une ligne sous les étapes. La section est au premier écran (sans rendu
 * différé, première photo tout de suite) : le film de la page, posé au-dessus, est l'image prioritaire. Site 4.0 :
 * l'accueil ne la reprend plus, il en compte les étapes (`Decouvrir`). Composant serveur, sans JavaScript.
 */
export type EtapeTravail = { titre: string; texte: string; image: string; etiquette: "Ambiance" | "Simulation" };

export const ETAPES_TRAVAIL: readonly EtapeTravail[] = [
  { titre: "Votre photo", texte: "Vous photographiez la pièce avec votre téléphone, de face, lumière allumée.", image: "etape-photo", etiquette: "Ambiance" },
  { titre: "La simulation", texte: `Vous choisissez vos matières : le rendu arrive sur votre photo en ${DELAI_RENDU}, avec une estimation du prix.`, image: "etape-simulation", etiquette: "Simulation" },
  { titre: "Les échantillons chez vous", texte: "On vient avec les vrais échantillons : vous voyez les teintes à la lumière de votre pièce, et on mesure.", image: "echantillons-table", etiquette: "Ambiance" },
  { titre: `La pose en ${DUREE_POSE_TEXTE}`, texte: "On pose le film sur vos meubles tels qu'ils sont : le soir même, vous retrouvez votre pièce.", image: "pose-mains", etiquette: "Ambiance" },
];

export const PREUVE_FINITION = { image: "detail-chant", titre: "La finition, de près", texte: "Le film est replié sur les chants et posé à chaud : pas de bord qui se soulève, pas de bulle, des angles nets." } as const;

export const GARANTIES: readonly { titre: string; texte: string }[] = [
  { titre: "Sans démontage", texte: "On ne dépose ni portes ni meubles : le film se pose en place." },
  { titre: "Sans poussière", texte: "Ni ponçage, ni peinture, ni gravats : on repart avec nos chutes." },
  { titre: "Devis gratuit", texte: `Une réponse ${DELAI_REPONSE}, un prix écrit avant de commencer.` },
  { titre: "Un seul interlocuteur", texte: "La même personne de la simulation à la pose, et après." },
];

const TAILLES_ETAPE = "(min-width: 1024px) 330px, (min-width: 640px) 45vw, calc(100vw - 40px)";
/** L'affiche du film : toute la largeur de la section (1 152 px au plus), comme l'ouverture. */
export const TAILLES_VIDEO_LARGE = "(min-width: 1200px) 1152px, (min-width: 768px) calc(100vw - 48px), calc(100vw - 40px)";

export function CommentOnTravaille({ id, titre, depuis, note }: { id: string; titre: string; /** D'où vient le clic vers le simulateur. */ depuis: string; note?: string }) {
  return (
    <Section id={id} large titre={titre}>
      <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {ETAPES_TRAVAIL.map((etape, i) => (
          <li key={etape.image} className="flex flex-col">
            <Photo nom={etape.image} alt="" ratio="3 / 2" tailles={TAILLES_ETAPE} immediat={i === 0} etiquette={etape.etiquette} className="rounded-[var(--rayon-md)]" />
            <h3 className="titre-3 mt-4 text-encre">
              {i + 1}. {etape.titre}
            </h3>
            <p className="texte-2 mt-1">{etape.texte}</p>
          </li>
        ))}
      </ol>
      {note ? <p className="texte-2 mt-10 max-w-2xl">{note}</p> : null}
      <div className="mt-14 grid gap-8 md:mt-16 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:items-center md:gap-12">
        <figure className="m-0">
          <Photo nom={PREUVE_FINITION.image} alt="" ratio="3 / 2" tailles="(min-width: 768px) 55vw, calc(100vw - 40px)" etiquette="Ambiance" className="rounded-[var(--rayon-md)]" />
          <figcaption className="mt-3">
            <span className="titre-3 block text-encre">{PREUVE_FINITION.titre}</span>
            <span className="texte-2 mt-1 block">{PREUVE_FINITION.texte}</span>
          </figcaption>
        </figure>
        <div>
          <dl className="grid gap-x-8 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
            {GARANTIES.map((g) => (
              <div key={g.titre} className="border-t border-trait py-4">
                <dt className="text-[17px] font-semibold text-encre">{g.titre}</dt>
                <dd className="texte-2 mt-1">{g.texte}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6">
            <Lien href={lienSimuler({ depuis })}>Simuler ma pièce</Lien>
          </div>
        </div>
      </div>
    </Section>
  );
}
