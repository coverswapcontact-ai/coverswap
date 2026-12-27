import Link from "@/components/LienSite";
import { imageObjetCas, resoudreCas, type CasAmbiance } from "@/components/ambiances/cas";
import { VueBandeau } from "@/components/ambiances/VueBandeau";
import { Bandeau } from "@/components/base/Bandeau";
import { altApres } from "@/components/CarteRealisation";
import { DonneesStructurees } from "@/components/ScriptJsonLd";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { lienInspiration } from "@/lib/ambiances";
import type { BlocAvis } from "@/lib/avis-google";
import { imageObjet } from "@/lib/donnees-images";
import { versEtudeReelle, type EtudeReelle } from "@/lib/etude-de-cas";
import { MANIFESTE_IMAGES } from "@/lib/images-manifeste";
import type { ManifesteImages, SourcesPhoto } from "@/lib/images-preparees";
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

export function Preuve({ reelles, ouvertureReelle = false, avis = null, cuisines = cuisinesAccueil() }: { reelles: EtudeReelle[]; /** L'ouverture montre déjà une réalisation (retirée de `reelles`). */ ouvertureReelle?: boolean; avis?: BlocAvis | null; cuisines?: CuisineAccueil[] }) {
  const publiees = reelles.length > 0 || ouvertureReelle;
  return (
    <Section
      id="preuve"
      large
      differee
      titre={reelles.length > 0 ? "Nos réalisations" : "La même cuisine, avant et après"}
      intro={reelles.length > 0 ? "Nos chantiers d'abord, puis des images d'ambiance aux teintes Cover Styl'." : "Des images d'ambiance, pas des chantiers. Les teintes sont celles de Cover Styl'."}
    >
      <Bandeau nom="Avant et après">
        {[
          ...reelles.map((e) =>
            e.apres ? (
              <div key={e.id}>
                {e.avant ? <DonneesStructurees data={imageObjet({ src: e.apres, legende: e.legende ? `${e.titre} (${e.legende}).` : `${e.titre}.`, description: `Réalisation. ${altApres(e)}`, ambiance: false })} /> : null}
                <VueBandeau href="/realisations" nom={e.titre} texte={e.legende} alt={altApres(e)} altAvant={`Avant la pose — ${e.titre}`} avant={e.avant ? sourcesPhotoCrm(e.avant) : null} apres={sourcesPhotoCrm(e.apres)} etiquette="Réalisation" />
              </div>
            ) : null
          ),
          ...cuisines.map((c) => (
            <div key={c.ambiance.id}>
              <DonneesStructurees data={imageObjetCas(c)} />
              <VueBandeau href={lienInspiration(c.ambiance.id)} nom={c.nom} texte={`Refaite en ${c.matieres.map((m) => m.matiere.nom).join(" et ")}`} alt={c.ambiance.alt} altAvant={c.altAvant ?? ""} avant={c.preparees.avant} apres={c.preparees.apres} etiquette="Ambiance" />
            </div>
          )),
        ]}
      </Bandeau>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        {publiees ? (
          <Lien href="/realisations" variante="clair">
            Voir les réalisations
          </Lien>
        ) : (
          <Lien href="/inspirations" variante="clair">
            Voir toutes les ambiances
          </Lien>
        )}
        <Link href="/prestations/cuisine" className="inline-flex min-h-[44px] items-center text-[16px] font-semibold text-encre underline underline-offset-4">
          La rénovation de cuisine
        </Link>
      </div>
      {avis ? <AvisGoogle avis={avis} /> : null}
    </Section>
  );
}
