import { Etiquette } from "@/components/simulation/Etiquette";
import { ImagePreparee } from "@/components/simulation/ImagePreparee";
import type { SourcesImage } from "@/lib/images-preparees";

/** L'attribut `sizes` d'une vue de `Bandeau`, à sa largeur par défaut. */
export const TAILLES_VUE = "(min-width: 1024px) 480px, (min-width: 768px) 50vw, 86vw";

type MoitiesProps = { alt: string; altAvant: string; avant: SourcesImage | null; apres: SourcesImage; etiquette: "Réalisation" | "Ambiance"; /** La première vue d'une page qui s'ouvre sur un bandeau. */ immediat?: boolean };

/**
 * L'avant et l'après, les deux moitiés d'une même image, l'étiquette d'honnêteté posée dessus. Dans un bandeau, jamais
 * de curseur : le doigt sert à faire défiler.
 */
export function Moities({ alt, altAvant, avant, apres, etiquette, immediat = false }: MoitiesProps) {
  const image = { tailles: TAILLES_VUE, loading: immediat ? "eager" : "lazy", decoding: "async", className: "absolute inset-0 h-full w-full object-cover" } as const;
  return (
    <span className="relative block aspect-[3/2] overflow-hidden rounded-[var(--rayon-md)] bg-fond-2">
      {/* L'après seul passe devant : la plus grande image de l'écran, une seule prioritaire par page. */}
      <ImagePreparee sources={apres} alt={alt} {...image} fetchPriority={immediat ? "high" : undefined} />
      {avant ? (
        <>
          <span className="absolute inset-0 [clip-path:inset(0_50%_0_0)]">
            <ImagePreparee sources={avant} alt={altAvant} {...image} />
          </span>
          <span aria-hidden className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-fond" />
          <Etiquette muette className="absolute bottom-3 left-3">
            Avant
          </Etiquette>
          <Etiquette muette className="absolute right-3 bottom-3">
            Après
          </Etiquette>
        </>
      ) : null}
      <Etiquette className="absolute top-3 left-3">{etiquette}</Etiquette>
    </span>
  );
}

/** Une vue du bandeau de l'accueil et des pages de ville : l'image, le nom, une ligne ; le tout mène à la page du cas. */
export function VueBandeau({ href, nom, texte, ...image }: MoitiesProps & { href: string; nom: string; texte: string | null }) {
  return (
    // Un lien de page, pas `Link` : l'ancre (`:target`) montre l'ambiance même si elle est dans la suite de /inspirations.
    <a href={href} className="group block">
      <Moities {...image} />
      <span className="titre-3 mt-3 block text-encre group-hover:underline">{nom}</span>
      {texte ? <span className="texte-2 block">{texte}</span> : null}
    </a>
  );
}
