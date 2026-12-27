import type { Metadata } from "next";
import Link from "@/components/LienSite";
import { notFound } from "next/navigation";
import { AppelFinal } from "@/components/AppelFinal";
import { Bandeau } from "@/components/base/Bandeau";
import Breadcrumb from "@/components/Breadcrumb";
import { BandeauMatieres, CartesAtouts, CartesSurfaces, EtapesPrestation, PhrasePrix, QuestionsPrestation } from "@/components/BlocsPrestation";
import { CarteRealisation } from "@/components/CarteRealisation";
import { TAILLES_OUVERTURE_PRESTATION } from "@/components/ContenuPrestation";
import { MatieresPosees } from "@/components/ambiances/MatieresPosees";
import { CarteAmbiance, regrouperMatieres } from "@/components/ambiances/CarteAmbiance";
import { FormulaireRappel } from "@/components/accueil/FormulaireRappel";
import { imageObjetOuverture, partageOuverture, prechargementsOuverture } from "@/components/accueil/etudes";
import { Prechargements } from "@/components/Prechargements";
import { DonneesStructurees, FAQSchema, HowToSchema, ServiceSchema, refImage } from "@/components/JsonLd";
import { VillesIntervention } from "@/components/VillesIntervention";
import { AvantApres } from "@/components/simulation/AvantApres";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { getPrestation } from "@/data/prestations";
import { ENTREPRISE } from "@/lib/entreprise";
import { metadonneesPage } from "@/lib/metadonnees";
import { DELAI_REPONSE, NB_REFERENCES } from "@/lib/offre";
import { chargerPublications } from "@/lib/publications";
import { FormulairePro } from "./_components/FormulairePro";
import { ANCRE_DEVIS_PRO, ARGUMENTS_PRO, LIGNE_PRO, TITRE_PRO } from "./contenu";
import { vueDuPro } from "./vue";

/**
 * « Pro » (mission 16, partie 4 ; site 3.0, lot C2) : une page, un but — le devis pro :
 *  1. Ouverture : l'avant / après — la première réalisation PRO publiée par le CRM, sinon le comptoir d'accueil
 *     (`vueDuPro`, « Ambiance · avant / après », sans lien vers le simulateur) —, le titre, une ligne, UN bouton rouge
 *     vers le formulaire, « Être rappelé » en clair. L'« avant » est le LCP : préchargé ici, comme sur l'accueil et les prestations.
 *  2. Les autres réalisations PRO publiées (« Nos chantiers »), puis le bandeau des lieux de la série 1 en images
 *     d'ambiance étiquetées : le bar du restaurant (avant / après), l'hôtel, la boutique, les bureaux, avec leurs
 *     matières.
 *  3. Trois arguments ; 4. le formulaire, INCHANGÉ (photos + surface, source `SITE_PRO`) ; 5. les textes de l'ancienne
 *     `/prestations/professionnel` (301 vers ici) repris EN ENTIER sous « En détail » : accroche, présentation,
 *     surfaces, atouts, déroulement, prix, FAQ (et leur balisage), avec les blocs des pages de prestation
 *     (`BlocsPrestation` : un seul dessin) ; 6. le dernier appel, en encre (le formulaire, « Être rappelé »).
 * Pas de simulateur ici.
 */
export const revalidate = 300;

const PRO = getPrestation("professionnel");
const URL_PRO = `${ENTREPRISE.site}/pro`;
/** Site 3.0 (lot F2) : l'image de partage suit l'ouverture (une réalisation PRO publiée, sinon le comptoir, étiqueté). */
export async function generateMetadata(): Promise<Metadata> {
  if (!PRO) return {};
  const { realisations } = await chargerPublications();
  return metadonneesPage({ titre: `${PRO.titreSeo} | CoverSwap`, description: PRO.descriptionSeo, chemin: "/pro", image: partageOuverture(vueDuPro(realisations).ouverture, "/pro") });
}

const TAILLES_REALISATION = "(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw";

export default async function PagePro() {
  if (!PRO) notFound();
  const { realisations } = await chargerPublications();
  const { ouverture, reelles, lieux, vedettes } = vueDuPro(realisations);
  const lienDevis = `#${ANCRE_DEVIS_PRO}`;
  // Site 3.0 (lot F4) : l'ImageObject de l'avant / après de l'ouverture, auquel le Service renvoie.
  const imageOuverture = imageObjetOuverture(ouverture);

  return (
    <div>
      {/* L'« avant » de l'ouverture préchargé (lot C2), par un composant client depuis le lot F6 (`Prechargements`). */}
      <Prechargements liste={prechargementsOuverture(ouverture, TAILLES_OUVERTURE_PRESTATION)} />
      <ServiceSchema name={PRO.nom} description={PRO.descriptionSeo} url={URL_PRO} typeProjet={PRO.court} urlOffre={`${URL_PRO}${lienDevis}`} image={refImage(imageOuverture)} />
      <DonneesStructurees data={imageOuverture} />
      <FAQSchema faqs={PRO.faq} />
      <HowToSchema name={`${PRO.nom} : comment ça se passe`} description={PRO.accroche} etapes={PRO.deroulement} />

      {/* ── 1. Ouverture : l'avant / après (téléphone : l'image d'abord), le titre, une ligne, un bouton ── */}
      <section aria-labelledby="titre-pro" className="px-5 pt-4 pb-[var(--espace-5)] md:px-6 md:pt-8">
        <div className="mx-auto max-w-6xl">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Pro", href: "/pro" }]} />
          <div className="flex flex-col gap-5 md:gap-6 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-x-12 lg:gap-y-6">
            <div className="flex flex-col lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <h1 id="titre-pro" className="titre-1 max-w-3xl text-balance text-encre">
                {TITRE_PRO}
              </h1>
              {/* Téléphone : la ligne passe sous le bouton, pour que le principal tienne au premier écran (390 × 660). */}
              <p className="texte mt-5 max-w-2xl text-encre-2 max-sm:order-1 sm:mt-4">{LIGNE_PRO}</p>
              <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row sm:flex-wrap md:mt-8">
                <Lien href={lienDevis}>Demander un devis pro</Lien>
                <FormulaireRappel depuis="pro" />
              </div>
              <p className="mt-6 text-[14px] text-encre-2 max-sm:order-2">
                Devis gratuit {DELAI_REPONSE} · {ENTREPRISE.zone.principale}, France entière sur devis
              </p>
            </div>
            {ouverture ? (
              <figure className="m-0 max-lg:order-first lg:col-start-2 lg:row-start-1">
                <AvantApres
                  avant={ouverture.avant}
                  apres={ouverture.apres}
                  alt={ouverture.alt}
                  altAvant={ouverture.altAvant}
                  ratio={ouverture.ratio}
                  preparees={{ ...ouverture.preparees, tailles: TAILLES_OUVERTURE_PRESTATION }}
                  priorite
                  outilsMobile="aucun"
                  etiquette={ouverture.etiquette}
                />
                <figcaption className="mt-2 text-[14px] leading-snug text-encre-2 md:mt-3 md:text-[15px]">{ouverture.legende}</figcaption>
              </figure>
            ) : null}
            {ouverture?.matieres?.length ? <MatieresPosees matieres={regrouperMatieres(ouverture.matieres)} nom="Matières posées" className="lg:col-start-2 lg:row-start-2" /> : null}
          </div>
        </div>
      </section>

      {/* ── 2. Les vrais chantiers d'abord, puis les lieux en ambiance (images générées, jamais présentées comme des chantiers) ── */}
      {reelles.length > 0 || lieux.length > 0 ? (
        <Section id="lieux" large differee titre="Des lieux comme le vôtre" intro={lieux.length > 0 ? "Images d'ambiance, pas des chantiers : les matières sont celles de Cover Styl', sur un bar, une chambre d'hôtel, une boutique et des bureaux." : undefined}>
          {reelles.length > 0 ? (
            <>
              <h3 className="titre-3 text-encre">Nos chantiers</h3>
              <div className="mt-4 mb-12 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
                {reelles.map((e) => (
                  <CarteRealisation key={e.id} etude={e} avecTexte tailles={TAILLES_REALISATION} />
                ))}
              </div>
            </>
          ) : null}
          {lieux.length > 0 ? (
            <Bandeau nom="Des lieux en ambiance">
              {lieux.map(({ cas, ligne }) => (
                <div key={cas.ambiance.id}>
                  <CarteAmbiance cas={cas} bandeau sansLien ici="/pro">
                    {ligne ? <p className="texte-2 mt-3">{ligne}</p> : null}
                  </CarteAmbiance>
                </div>
              ))}
            </Bandeau>
          ) : null}
        </Section>
      ) : null}

      {/* ── 3. Trois arguments ── */}
      <section aria-label="Pourquoi le covering pour un lieu ouvert au public" className="px-5 py-[var(--espace-5)] md:px-6">
        <dl className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3 sm:gap-6">
          {ARGUMENTS_PRO.map((a) => (
            <div key={a.titre}>
              <dt className="titre-3 text-encre">{a.titre}</dt>
              <dd className="texte-2 mt-1">{a.texte}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── 4. Le formulaire ── */}
      <Section id={ANCRE_DEVIS_PRO} titre="Demander un devis pro" intro={`Quelques photos et une surface approximative suffisent. Réponse ${DELAI_REPONSE}.`} className="scroll-mt-16">
        <FormulairePro />
      </Section>

      {/* ── 5. En détail : les textes de l'ancienne page « Covering pour professionnels », repris tels quels ── */}
      <Section large differee titre="Le covering pour les professionnels, en détail">
        <div className="texte max-w-3xl space-y-5 text-encre-2">
          {[PRO.accroche, ...PRO.intro].map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>

        <h3 className="titre-3 mt-10 mb-4 text-encre">Ce que nous recouvrons</h3>
        <CartesSurfaces surfaces={PRO.surfaces} titre="h4" />
        <CartesAtouts atouts={PRO.atouts} className="mt-8" />

        <h3 className="titre-3 mt-10 mb-4 text-encre">Comment ça se passe</h3>
        <EtapesPrestation etapes={PRO.deroulement} titre="h4" />

        <h3 className="titre-3 mt-10 mb-3 text-encre">Combien ça coûte</h3>
        <p className="texte max-w-3xl text-encre-2">{PRO.prix.texte}</p>
        <PhrasePrix className="mt-3" />

        <h3 className="titre-3 mt-10 mb-4 text-encre">Questions fréquentes</h3>
        <div className="max-w-3xl">
          <QuestionsPrestation faq={PRO.faq} />
        </div>

        <p className="texte-2 mt-10">
          Des vitrages de bureau ou une vitrine à habiller ?{" "}
          <Link href="/prestations/vitrages" className="text-encre underline underline-offset-4">
            Les films pour vitrages
          </Link>
          .
        </p>
      </Section>

      {/* ── Site 3.0 (lot F5, maillage) : les matières de ces lieux, vers leur fiche ; puis les villes ── */}
      {vedettes.length > 0 ? (
        <Section id="matieres" large differee titre="Les matières de ces lieux" intro={`Les références posées sur ces comptoirs, ce bar, cet hôtel, cette boutique et ces bureaux, parmi les ${NB_REFERENCES} du catalogue. On apporte les échantillons sur place.`}>
          <BandeauMatieres matieres={vedettes} />
        </Section>
      ) : null}
      <VillesIntervention />

      {/* ── 6. Dernier appel, en encre : le formulaire en principal, « Être rappelé » en clair ── */}
      <AppelFinal titre="Un devis pour votre lieu" intro={`Quelques photos et une surface approximative, ou un appel : réponse ${DELAI_REPONSE}.`} href={lienDevis} libelle="Demander un devis pro" depuis="pro" />
    </div>
  );
}
