import type { Metadata } from "next";
import Link from "@/components/LienSite";
import { AppelFinal } from "@/components/AppelFinal";
import { CarteAmbiance } from "@/components/ambiances/CarteAmbiance";
import { Bandeau } from "@/components/base/Bandeau";
import { CLASSES_CARTE } from "@/components/base/Carte";
import { CarteRealisation } from "@/components/CarteRealisation";
import { OuverturePage } from "@/components/OuverturePage";
import { CartesPieces } from "@/components/simulation/CartesPieces";
import { Section } from "@/components/simulation/Section";
import { lienPiece } from "@/data/prestations";
import { lienSimuler } from "@/lib/liens-simulateur";
import { ENTREPRISE } from "@/lib/entreprise";
import { versEtudeReelle } from "@/lib/etude-de-cas";
import { PHOTOS_PIECES } from "@/lib/images-pieces";
import { metadonneesPage } from "@/lib/metadonnees";
import { photosDesCartes } from "@/lib/photos-cartes";
import { imagePartage, realisationPartagee } from "@/lib/partage";
import { DELAI_REPONSE } from "@/lib/offre";
import { chargerPublications, libelleProjet, type Publication } from "@/lib/publications";
import { chargerZonesSimulateur } from "@/lib/simulateur/zones";
import { pairesRealisations } from "./paires";

/**
 * « Réalisations » (mission 16, partie 5 ; site 4.0) : se projeter, puis simuler. Les vraies d'abord :
 *  - Les réalisations publiées par le CRM (`chargerPublications`, accord écrit du client) : une carte par
 *    réalisation (`CarteRealisation` : avant / après, matières → leur fiche, prix et durée publiés sinon
 *    habituels libellés comme tels, ville). Sans réalisation, la page s'ouvre sur les ambiances et le dit en une
 *    phrase : ni section vide, ni promesse.
 *  - Puis, SÉPARÉE et étiquetée, la section « Avant / après en ambiance » : le bandeau de quatre paires de la série 2
 *    (cuisine, salle de bain, meubles, pro ; `./paires`), chacune « Ambiance », avec ses matières et « Essayer cette
 *    composition chez moi » (`depuis=realisations`). Jamais présentées comme des chantiers, jamais « Simulation ».
 *  - Les avis publiés (`PublicationSite` ne relie pas un avis à une réalisation : ils ont leur section).
 *  - En bas : les cinq pièces (`CartesPieces`, photos d'ambiance) → les pages par pièce (/prestations/cuisine,
 *    /salle-de-bain, /meubles, /pro ; murs et plafond → le simulateur), avec les textes de l'ancien index
 *    /prestations (301 ici) : présentation, tarif, « Un doute sur ce qui est possible chez vous ? », vitrages.
 *  - Le dernier appel (`AppelFinal`).
 */
export const revalidate = 300;

const CHEMIN = "/realisations";
/** « Simuler ma pièce » de la page (relecture des lots B et C : il partait sans `depuis`). */
const LIEN_SIMULER = lienSimuler({ depuis: "realisations" });

/** Site 3.0 (lot F2) : « avis » au titre seulement quand le CRM en publie (on ne promet pas ce que la page ne montre pas). */
const TITRE_AVEC_AVIS = "Réalisations et avis : covering à Montpellier | CoverSwap";
const TITRE_SANS_AVIS = "Réalisations de covering à Montpellier | CoverSwap";
const SUJET = "Cuisines, salles de bain, meubles et locaux recouverts d'un film Cover Styl'";

/**
 * La description (et donc l'Open Graph et la carte de partage) dit ce que la page montre VRAIMENT : des photos de
 * chantier seulement si le CRM en a publié, sinon des exemples en ambiance étiquetés ; « leurs avis » seulement s'il y
 * en a.
 * Même lecture que la page (`chargerPublications`, en cache 300 s) : aucune requête de plus.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { realisations, avis } = await chargerPublications();
  const description =
    realisations.length > 0
      ? `${SUJET} : photos après chantier publiées avec l'accord des clients${avis.length > 0 ? ", et leurs avis" : ""}.`
      : `${SUJET} : des exemples en ambiance, étiquetés comme tels.`;
  // L'image de partage : la première réalisation publiée qui a sa photo « après », sinon l'avant / après de la page.
  const image = imagePartage(CHEMIN, realisationPartagee(realisations.find((p) => p.photoApres)));
  return metadonneesPage({ titre: avis.length > 0 ? TITRE_AVEC_AVIS : TITRE_SANS_AVIS, description, chemin: CHEMIN, image });
}

const TITRE_AMBIANCE = "Avant / après en ambiance";
const TAILLES_CARTE = "(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw";

function CarteAvis({ p }: { p: Publication }) {
  return (
    <blockquote className={`${CLASSES_CARTE} p-5 md:p-6`}>
      <p className="texte text-encre">« {p.texte} »</p>
      <footer className="mt-3 text-[14px] text-encre-2">{[p.note ? `${p.note} sur 5` : null, p.auteur, p.ville, libelleProjet(p.typeProjet)].filter(Boolean).join(" · ")}</footer>
    </blockquote>
  );
}

export default async function PageRealisations() {
  const [{ realisations, avis }, zones] = await Promise.all([chargerPublications(), chargerZonesSimulateur()]);
  const paires = pairesRealisations();
  const pieces = zones.pieces.map((piece) => ({ id: piece.id, libelle: piece.libelle, description: piece.zones.map((z) => z.libelle).join(", ") }));
  const liens = Object.fromEntries(pieces.map((piece) => [piece.id, lienPiece(piece.id)]));
  const lienTexte = "text-encre underline underline-offset-4";
  const reelles = realisations.length > 0;

  return (
    <div className="bg-fond">
      <OuverturePage
        fil={[{ label: "Accueil", href: "/" }, { label: "Réalisations", href: CHEMIN }]}
        titre="Ce que ça donne"
        intro={
          reelles ? (
            "Photos prises à la fin des chantiers, publiées avec l'accord des personnes. Pas d'image de catalogue présentée comme une pose."
          ) : (
            <>
              Des images d&apos;ambiance, pas des chantiers : les teintes sont celles du catalogue. Nos poses, elles, sont sur{" "}
              <a href={ENTREPRISE.reseaux.instagram} target="_blank" rel="noopener noreferrer" className={lienTexte}>
                Instagram
              </a>
              .
            </>
          )
        }
        action={{ href: LIEN_SIMULER, libelle: "Simuler ma pièce", depuis: "realisations" }}
      />

      {reelles ? (
        <Section large>
          {/* Le h2 des cartes (leurs titres sont des h3) : lu par les lecteurs d'écran, le h1 dit déjà la même chose à l'œil. */}
          <h2 className="sr-only">Nos chantiers</h2>
          <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {realisations.map((p) => (
              <CarteRealisation key={p.id} etude={versEtudeReelle(p)} avecTexte tailles={TAILLES_CARTE} />
            ))}
          </div>
        </Section>
      ) : null}

      {/* ── Les avant / après en ambiance : une section à part, toujours après les vrais chantiers ── */}
      {paires.length > 0 ? (
        <Section id="en-ambiance" large differee={reelles} {...(reelles ? { titre: TITRE_AMBIANCE, intro: "Des images d'ambiance, pas des chantiers. Les teintes sont celles du catalogue." } : {})}>
          {reelles ? null : <h2 className="sr-only">{TITRE_AMBIANCE}</h2>}
          <Bandeau nom={TITRE_AMBIANCE}>
            {paires.map(({ cas, duree }, rang) => (
              <article key={cas.ambiance.id}>
                <CarteAmbiance cas={cas} bandeau immediat={!reelles && rang === 0}>
                  {duree ? <p className="mt-2 text-[15px] font-semibold text-encre">{duree}</p> : null}
                </CarteAmbiance>
              </article>
            ))}
          </Bandeau>
          <Link href="/inspirations" className="mt-4 inline-flex min-h-[44px] items-center text-[16px] font-semibold text-encre underline underline-offset-4">
            Voir toutes les ambiances
          </Link>
        </Section>
      ) : null}

      {avis.length > 0 ? (
        <Section large differee titre="Avis clients">
          <div className="grid gap-5 md:grid-cols-3">
            {avis.map((p) => (
              <CarteAvis key={p.id} p={p} />
            ))}
          </div>
        </Section>
      ) : null}

      {/* Les cinq pièces → les pages par pièce ; les textes de l'ancien index /prestations. */}
      <Section large differee titre="Ce que nous recouvrons" intro="Un film adhésif Cover Styl' posé à chaud sur vos surfaces existantes : la pièce change de style en une journée, sans démontage ni gravats, et le film se retire sans trace.">
        <CartesPieces pieces={pieces} liens={liens} photos={photosDesCartes(PHOTOS_PIECES)} nom="Les pièces que nous recouvrons" />
        <div className="texte-2 mt-8 max-w-2xl space-y-3">
          <p>
            Le prix se lit sur votre devis, gratuit, {DELAI_REPONSE}. Aussi : les{" "}
            <Link href="/prestations/vitrages" className={lienTexte}>
              films pour vitrages
            </Link>
            .
          </p>
          <p>
            Un doute sur ce qui est possible chez vous ? Envoyez des photos : nous vous disons ce qui se recouvre, ce qui ne se recouvre pas, et à quel prix, {DELAI_REPONSE}.{" "}
            <Link href="/contact" className={lienTexte}>
              Envoyer mes photos
            </Link>
          </p>
        </div>
      </Section>

      <AppelFinal titre="Et chez vous, ça donne quoi&nbsp;?" intro="Prenez votre pièce en photo : vous voyez le résultat avant de décider. C'est gratuit." href={LIEN_SIMULER} libelle="Simuler ma pièce" depuis="realisations" />
    </div>
  );
}
