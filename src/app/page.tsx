import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { Decouvrir } from "@/components/accueil/Decouvrir";
import { DernierAppel } from "@/components/accueil/DernierAppel";
import { choisirOuverture, imageObjetOuverture, prechargementsAccueil } from "@/components/accueil/etudes";
import { Ouverture } from "@/components/accueil/Ouverture";
import { Presentation } from "@/components/accueil/Presentation";
import { Preuve, realisationsAccueil } from "@/components/accueil/Preuve";
import { QuestionsAccueil } from "@/components/accueil/QuestionsAccueil";
import { RappelAccueil } from "@/components/accueil/RappelAccueil";
import { DESCRIPTION_META_ACCUEIL, LIGNE_SIMULER, SECTIONS_ACCUEIL, TITRE_META_ACCUEIL, TITRE_SIMULER, lienSimulerAccueil, type IdSectionAccueil } from "@/components/accueil/sections";
import { DonneesStructurees, ServiceSchema, refImage } from "@/components/JsonLd";
import { Prechargements } from "@/components/Prechargements";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { blocAvis, chargerAvisGoogle } from "@/lib/avis-google";
import { ENTREPRISE } from "@/lib/entreprise";
import { metadonneesPage } from "@/lib/metadonnees";
import { chargerPublications } from "@/lib/publications";

/**
 * L'accueil du site 4.0 : sept sections, dans l'ordre de `SECTIONS_ACCUEIL`, rien d'autre. Relu toutes les cinq minutes
 * (publications du CRM ; avis Google : une heure).
 */
export const revalidate = 300;

/** Mission 16 (partie 5) : les métadonnées de toutes les pages passent par `metadonneesPage` ; l'image de partage est celle dessinée pour l'accueil (`IMAGES_DEDIEES`, 07/10/2026). */
export const metadata: Metadata = metadonneesPage({ titre: TITRE_META_ACCUEIL, description: DESCRIPTION_META_ACCUEIL, chemin: "/" });

export default async function PageAccueil() {
  const [{ realisations }, avis] = await Promise.all([chargerPublications(), chargerAvisGoogle()]);
  const ouverture = choisirOuverture(realisations);
  const reelles = realisationsAccueil(realisations, ouverture?.idPublication);

  const sections: Record<IdSectionAccueil, ReactNode> = {
    ouverture: <Ouverture choix={ouverture} />,
    presentation: <Presentation />,
    rappel: (
      <Section id="rappel" large titre={TITRE_SIMULER} intro={LIGNE_SIMULER}>
        <Lien href={lienSimulerAccueil("accueil-simuler")} className="max-md:w-full">
          Simuler ma cuisine
        </Lien>
        <div className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2 md:items-center md:gap-12">
          <div>
            <h3 className="titre-3 text-encre">Pas votre cuisine sous les yeux&nbsp;?</h3>
            <p className="texte-2 mt-2">Laissez votre numéro. Lucas vous rappelle et s&apos;occupe de tout avec vous.</p>
          </div>
          <div>
            <RappelAccueil depuis="accueil-rappel" />
          </div>
        </div>
      </Section>
    ),
    decouvrir: <Decouvrir realisation={reelles[0]} />,
    preuve: <Preuve reelles={reelles} ouvertureReelle={ouverture?.type === "realisation"} avis={blocAvis(avis)} />,
    questions: <QuestionsAccueil />,
    "dernier-appel": <DernierAppel />,
  };

  const imageOuverture = imageObjetOuverture(ouverture);

  return (
    <>
      {/* La photo de l'ouverture (le LCP), préchargée sur l'accueil seulement ; par un composant client, pour que le
          préchargement de « / » depuis le logo des autres pages ne la télécharge pas (`Prechargements`). */}
      <Prechargements liste={prechargementsAccueil(ouverture)} />
      <ServiceSchema
        name="Covering adhésif : rénovation de cuisine sans travaux"
        description={DESCRIPTION_META_ACCUEIL}
        url={ENTREPRISE.site}
        urlOffre={`${ENTREPRISE.site}/simulateur`}
        image={refImage(imageOuverture)}
      />
      <DonneesStructurees data={imageOuverture} />
      {SECTIONS_ACCUEIL.map((s) => (
        <Fragment key={s.id}>{sections[s.id]}</Fragment>
      ))}
    </>
  );
}
