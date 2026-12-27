import type { ReactNode } from "react";
import Link from "@/components/LienSite";
import { CLASSES_CARTE_LIEN } from "@/components/base/Carte";
import { Etiquette } from "@/components/simulation/Etiquette";
import { ImagePreparee } from "@/components/simulation/ImagePreparee";
import { Section } from "@/components/simulation/Section";
import type { EtudeReelle } from "@/lib/etude-de-cas";
import { sourcesPhoto, type SourcesImage } from "@/lib/images-preparees";
import { matiereCartel } from "@/lib/matieres-vedettes";
import { DUREE_POSE, NB_REFERENCES } from "@/lib/offre";
import { NOTE_REPERE_PRIX, REPERE_PRIX } from "@/lib/offre-legere";
import { sourcesPhotoCrm } from "@/lib/publications";
import { urlVignette } from "@/lib/simulateur/adresses-crm";
import { ETAPES_TRAVAIL } from "./CommentOnTravaille";
import { PHRASE_ECHANTILLONS } from "./sections";

/**
 * « Découvrir » (site 4.0) : quatre portes d'entrée. Deux images (les réalisations ; les matières, en vrais échantillons
 * du catalogue, jamais un aplat qui « représente » un bois ou un marbre) et deux cartes grises. C'est le seul endroit du
 * site qui dit un prix au mètre, avec son astérisque et sa note. « Quel budget ? » mène au prix de /comment-ca-marche en
 * attendant l'estimateur. Composant serveur.
 */
/** Un uni, un bois, une pierre. */
export const ECHANTILLONS_DECOUVRIR = ["NF13", "NF27", "NE31"] as const;
const IMAGE_REALISATIONS = "cuisine-l-hetre-apres-couleur";

/** Une image, son nom en blanc dessous, sur un voile d'encre (4,5:1 même sur une photo blanche). */
function TuileImage({ href, nom, className, children }: { href: string; nom: string; className: string; children: ReactNode }) {
  return (
    <Link href={href} className={`group relative block h-32 overflow-hidden rounded-[var(--rayon-md)] bg-fond-2 md:h-full md:min-h-[320px] ${className}`}>
      {children}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-encre/85 from-30% to-transparent md:h-28" />
      <span className="absolute bottom-3 left-3.5 text-[16px] font-bold text-blanc group-hover:underline md:bottom-5 md:left-5 md:text-[21px]">{nom}</span>
    </Link>
  );
}

function TuileTexte({ href, nom, texte }: { href: string; nom: string; texte: string }) {
  return (
    <Link href={href} className={`${CLASSES_CARTE_LIEN} min-h-[92px] p-3.5 md:p-6`}>
      <span className="block text-[16px] leading-tight font-bold text-encre md:text-[21px]">{nom}</span>
      <span className="mt-1 block text-[14px] text-encre-2 md:mt-2 md:text-[16px]">{texte}</span>
    </Link>
  );
}

export function Decouvrir({ realisation }: { /** La première réalisation publiée : sa photo passe avant l'image d'ambiance. */ realisation?: EtudeReelle }) {
  const photo: SourcesImage | null = realisation?.apres ? sourcesPhotoCrm(realisation.apres) : sourcesPhoto(IMAGE_REALISATIONS);
  return (
    <Section id="decouvrir" large differee titre="Découvrir" intro={PHRASE_ECHANTILLONS}>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)] md:gap-4">
        <TuileImage href="/realisations" nom="Réalisations" className="md:row-span-2">
          {photo ? <ImagePreparee sources={photo} tailles="(min-width: 768px) 560px, 50vw" alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" /> : null}
          <Etiquette muette className="absolute top-3 left-3">
            {realisation?.apres ? "Réalisation" : "Ambiance"}
          </Etiquette>
        </TuileImage>
        <TuileImage href="/matieres" nom={`${NB_REFERENCES} matières`} className="md:row-span-2">
          <span className="absolute inset-0 flex">
            {ECHANTILLONS_DECOUVRIR.map((ref) => (
              <span key={ref} className="relative flex-1 overflow-hidden" style={{ backgroundColor: matiereCartel(ref)?.hex }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- vignette servie et mise en cache par le CRM */}
                <img src={urlVignette(ref)} alt="" width={320} height={320} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
              </span>
            ))}
          </span>
        </TuileImage>
        <TuileTexte href="/comment-ca-marche#prix" nom="Quel budget&nbsp;?" texte={REPERE_PRIX} />
        <TuileTexte href="/comment-ca-marche" nom="Comment ça marche" texte={`${ETAPES_TRAVAIL.length} étapes, ${DUREE_POSE}`} />
      </div>
      <p className="mt-3.5 text-[13.5px] leading-snug text-encre-2">{NOTE_REPERE_PRIX}</p>
    </Section>
  );
}
