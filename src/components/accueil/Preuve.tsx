import { imageObjetCas, resoudreCas, type CasAmbiance } from "@/components/ambiances/cas";
import { Bandeau } from "@/components/base/Bandeau";
import { altApres } from "@/components/CarteRealisation";
import { DonneesStructurees } from "@/components/ScriptJsonLd";
import { Etiquette } from "@/components/simulation/Etiquette";
import { ImagePreparee } from "@/components/simulation/ImagePreparee";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { lienInspiration } from "@/lib/ambiances";
import type { BlocAvis } from "@/lib/avis-google";
import { imageObjet } from "@/lib/donnees-images";
import { versEtudeReelle, type EtudeReelle } from "@/lib/etude-de-cas";
import { MANIFESTE_IMAGES } from "@/lib/images-manifeste";
import type { ManifesteImages, SourcesImage, SourcesPhoto } from "@/lib/images-preparees";
import { sourcesPhotoCrm, type Publication } from "@/lib/publications";
import { AvisGoogle } from "./AvisGoogle";

/**
 * La preuve (site 4.0) : un seul bandeau d'avant / après qu'on fait défiler. Les VRAIES réalisations publiées par le CRM
 * d'abord (trois au plus), puis six cuisines d'ambiance, chacune étiquetée sur l'image. Sans réalisation publiée, le
 * titre et la phrase le disent simplement : ce sont des images d'ambiance. Dessous, la note Google, si le CRM la lit.
 * L'avant et l'après sont les deux moitiés d'une même image, sans curseur : le doigt sert à faire défiler. Composant serveur.
 *
 * Chaque cuisine d'ambiance a deux après (série 2) : on montre celui dont le plus grand ΔE affiché est le plus petit (le
 * plus fidèle au catalogue, décision n° 9 du plan du site 3.0).
 */
export const CUISINES_ACCUEIL: readonly { nom: string; apres: string }[] = [
  // D'abord celles où le changement saute aux yeux.
  { nom: "Pin orangé", apres: "cuisine-maison-de-village-apres-couleur" },
  { nom: "Merisier", apres: "cuisine-merisier-apres-couleur" },
  { nom: "Gris brillant", apres: "cuisine-grise-brillante-apres-couleur" },
  { nom: "Chêne doré", apres: "cuisine-u-pavillon-apres-bois" },
  { nom: "Blanc qui a jauni", apres: "cuisine-blanche-jaunie-apres-bois" },
  // En dernier : c'est la photo de la tuile « Réalisations », juste au-dessus du bandeau.
  { nom: "Hêtre des années 2000", apres: "cuisine-l-hetre-apres-couleur" },
];
export const REALISATIONS_ACCUEIL_MAX = 3;
const TAILLES_VUE = "(min-width: 1024px) 480px, (min-width: 768px) 50vw, 86vw";

/** Une cuisine d'ambiance de l'accueil : toujours une paire (l'avant est là), nommée. */
export type CuisineAccueil = CasAmbiance & { preparees: { avant: SourcesPhoto; apres: SourcesPhoto } };
const estUnePaire = (c: CasAmbiance | null): c is CuisineAccueil => !!c?.preparees.avant;

/** Les six cuisines résolues ; une paire non préparée est sautée. */
export function cuisinesAccueil(manifeste: ManifesteImages = MANIFESTE_IMAGES): CuisineAccueil[] {
  return CUISINES_ACCUEIL.map(({ nom, apres }) => resoudreCas(apres, { nom, depuis: "accueil" }, manifeste)).filter(estUnePaire);
}

/** Les réalisations publiées qui ont une photo après, dans l'ordre du CRM, sans celle de l'ouverture (déjà montrée en grand). */
export function realisationsAccueil(realisations: readonly Publication[], idOuverture?: string | null): EtudeReelle[] {
  return realisations
    .filter((p) => p.type === "REALISATION" && !!p.photoApres && p.id !== idOuverture)
    .slice(0, REALISATIONS_ACCUEIL_MAX)
    .map((p) => versEtudeReelle(p));
}

type VueProps = { href: string; nom: string; texte: string | null; alt: string; altAvant: string; avant: SourcesImage | null; apres: SourcesImage; etiquette: "Réalisation" | "Ambiance" };

function Vue({ href, nom, texte, alt, altAvant, avant, apres, etiquette }: VueProps) {
  const image = { tailles: TAILLES_VUE, loading: "lazy", decoding: "async", className: "absolute inset-0 h-full w-full object-cover" } as const;
  return (
    // Un lien de page, pas `Link` : l'ancre (`:target`) montre l'ambiance même si elle est dans la suite de /inspirations.
    <a href={href} className="group block">
      <span className="relative block aspect-[3/2] overflow-hidden rounded-[var(--rayon-md)] bg-fond-2">
        <ImagePreparee sources={apres} alt={alt} {...image} />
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
      <span className="titre-3 mt-3 block text-encre group-hover:underline">{nom}</span>
      {texte ? <span className="texte-2 block">{texte}</span> : null}
    </a>
  );
}

export function Preuve({ reelles, ouvertureReelle = false, avis = null, cuisines = cuisinesAccueil() }: { reelles: EtudeReelle[]; /** L'ouverture montre déjà une réalisation (retirée de `reelles`). */ ouvertureReelle?: boolean; avis?: BlocAvis | null; cuisines?: CuisineAccueil[] }) {
  const publiees = reelles.length > 0 || ouvertureReelle;
  return (
    <Section
      id="preuve"
      large
      differee
      titre={reelles.length > 0 ? "Nos réalisations" : "La même cuisine, avant et après"}
      intro={reelles.length > 0 ? "Nos chantiers d'abord, puis des images d'ambiance aux teintes du catalogue." : "Des images d'ambiance, pas des chantiers. Les teintes sont celles du catalogue."}
    >
      <Bandeau nom="Avant et après">
        {[
          ...reelles.map((e) =>
            e.apres ? (
              <div key={e.id}>
                {e.avant ? <DonneesStructurees data={imageObjet({ src: e.apres, legende: e.legende ? `${e.titre} (${e.legende}).` : `${e.titre}.`, description: `Réalisation. ${altApres(e)}`, ambiance: false })} /> : null}
                <Vue href="/realisations" nom={e.titre} texte={e.legende} alt={altApres(e)} altAvant={`Avant la pose — ${e.titre}`} avant={e.avant ? sourcesPhotoCrm(e.avant) : null} apres={sourcesPhotoCrm(e.apres)} etiquette="Réalisation" />
              </div>
            ) : null
          ),
          ...cuisines.map((c) => (
            <div key={c.ambiance.id}>
              <DonneesStructurees data={imageObjetCas(c)} />
              <Vue href={lienInspiration(c.ambiance.id)} nom={c.nom} texte={`Refaite en ${c.matieres.map((m) => m.matiere.nom).join(" et ")}`} alt={c.ambiance.alt} altAvant={c.altAvant ?? ""} avant={c.preparees.avant} apres={c.preparees.apres} etiquette="Ambiance" />
            </div>
          )),
        ]}
      </Bandeau>
      <div className="mt-6">
        {publiees ? (
          <Lien href="/realisations" variante="clair">
            Voir les réalisations
          </Lien>
        ) : (
          <Lien href="/inspirations" variante="clair">
            Voir toutes les ambiances
          </Lien>
        )}
      </div>
      {avis ? <AvisGoogle avis={avis} /> : null}
    </Section>
  );
}
