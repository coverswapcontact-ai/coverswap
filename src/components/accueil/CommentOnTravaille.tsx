import { Photo } from "@/components/simulation/Photo";
import { Section } from "@/components/simulation/Section";
import { DELAI_RENDU, DUREE_POSE_TEXTE } from "@/lib/offre-legere";

/**
 * Les quatre étapes de `/comment-ca-marche`, numérotées, chacune avec sa photo étiquetée : votre photo (« Ambiance »), la
 * simulation (la capture de l'écran Résultat du simulateur : « Simulation »), les échantillons chez vous (« Ambiance »),
 * la pose en une journée (« Ambiance ») ; puis la finition de près (`detail-chant`, « Ambiance »). Elles défilent au doigt
 * sur téléphone et tiennent sur une ligne dès 768 px. `note` : une ligne sous les étapes. Sans rendu différé, première
 * photo tout de suite : la section suit l'ouverture. L'accueil en compte les étapes (`Decouvrir`). Composant serveur,
 * sans JavaScript.
 */
export type EtapeTravail = { titre: string; texte: string; image: string; etiquette: "Ambiance" | "Simulation" };

export const ETAPES_TRAVAIL: readonly EtapeTravail[] = [
  { titre: "Votre photo", texte: "Vous photographiez la pièce avec votre téléphone, de face, lumière allumée.", image: "etape-photo", etiquette: "Ambiance" },
  { titre: "La simulation", texte: `Vous choisissez vos matières : le rendu arrive sur votre photo en ${DELAI_RENDU}, avec une estimation du prix.`, image: "etape-simulation", etiquette: "Simulation" },
  { titre: "Les échantillons chez vous", texte: "On vient avec les vrais échantillons : vous voyez les teintes à la lumière de votre pièce, et on mesure.", image: "echantillons-table", etiquette: "Ambiance" },
  { titre: `La pose en ${DUREE_POSE_TEXTE}`, texte: "On pose le film sur vos meubles tels qu'ils sont : le soir même, vous retrouvez votre pièce.", image: "pose-mains", etiquette: "Ambiance" },
];

export const PREUVE_FINITION = { image: "detail-chant", titre: "La finition, de près", texte: "Le film est replié sur les chants et posé à chaud : pas de bord qui se soulève, pas de bulle, des angles nets." } as const;
export const INTERLOCUTEUR = { titre: "Un seul interlocuteur", texte: "La même personne de la simulation à la pose, et après." } as const;

const TAILLES_ETAPE = "(min-width: 1024px) 270px, (min-width: 768px) 45vw, 78vw";

export function CommentOnTravaille({ id, titre, note }: { id: string; titre: string; note?: string }) {
  return (
    <Section id={id} large titre={titre}>
      <ol className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overscroll-x-contain px-5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-10 md:overflow-visible md:px-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
        {ETAPES_TRAVAIL.map((etape, i) => (
          <li key={etape.image} className="w-[78%] shrink-0 snap-start md:w-auto">
            <Photo nom={etape.image} alt="" ratio="3 / 2" tailles={TAILLES_ETAPE} immediat={i === 0} etiquette={etape.etiquette} className="rounded-[var(--rayon-md)]" />
            <h3 className="titre-3 mt-3 text-encre">
              {i + 1}. {etape.titre}
            </h3>
            <p className="texte-2 mt-1">{etape.texte}</p>
          </li>
        ))}
      </ol>
      {note ? <p className="texte-2 mt-6 max-w-2xl md:mt-10">{note}</p> : null}
      <div className="mt-10 grid gap-5 md:mt-16 md:grid-cols-2 md:items-center md:gap-12">
        <Photo nom={PREUVE_FINITION.image} alt="" ratio="3 / 2" tailles="(min-width: 1152px) 552px, (min-width: 768px) 50vw, calc(100vw - 40px)" etiquette="Ambiance" className="rounded-[var(--rayon-md)]" />
        <div className="space-y-5">
          {[PREUVE_FINITION, INTERLOCUTEUR].map((g) => (
            <div key={g.titre}>
              <h3 className="titre-3 text-encre">{g.titre}</h3>
              <p className="texte-2 mt-1">{g.texte}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
