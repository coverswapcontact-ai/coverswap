import Link from "@/components/LienSite";
import Breadcrumb, { type BreadcrumbItem } from "@/components/Breadcrumb";
import { BandeauMatieres, CartesAtouts, CartesSurfaces, EtapesPrestation, PhrasePrix, QuestionsPrestation } from "@/components/BlocsPrestation";
import { CarteRealisation } from "@/components/CarteRealisation";
import { MatieresPosees } from "@/components/ambiances/MatieresPosees";
import { Bandeau } from "@/components/base/Bandeau";
import { classesPuce } from "@/components/base/Puce";
import { CarteAmbiance, regrouperMatieres, resoudreCas, type CasAmbiance } from "@/components/ambiances/CarteAmbiance";
import { AppelFinal } from "@/components/AppelFinal";
import { FormulaireRappel } from "@/components/accueil/FormulaireRappel";
import { choisirOuverture, imageObjetOuverture, type ChoixOuverture } from "@/components/accueil/etudes";
import { DonneesStructurees, FAQSchema, HowToSchema, ServiceSchema, refImage } from "@/components/JsonLd";
import { AvantApres } from "@/components/simulation/AvantApres";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { VillesIntervention } from "@/components/VillesIntervention";
import { casDeLaPrestation } from "@/data/cas-prestations";
import { PRESTATIONS, lienPrestation, type Prestation } from "@/data/prestations";
import type { MatiereCartel } from "@/lib/cartel";
import { ENTREPRISE } from "@/lib/entreprise";
import { versEtudeReelle, type EtudeReelle } from "@/lib/etude-de-cas";
import type { ManifesteImages } from "@/lib/images-preparees";
import { MANIFESTE_IMAGES } from "@/lib/images-manifeste";
import { lienSimuler } from "@/lib/liens-simulateur";
import { matiereCartel } from "@/lib/matieres-vedettes";
import { DELAI_REPONSE, GARANTIE, NB_REFERENCES } from "@/lib/offre";
import type { Publication } from "@/lib/publications";

/**
 * Une page par pièce (`/prestations/[slug]`) : mission 16 (partie 5), refaite au site 3.0 (lot C1 ; énoncé, § C.2) :
 *  1. Ouverture : l'avant / après de la pièce — sa première réalisation publiée qui a ses deux photos (« Réalisation,
 *     <ville> »), sinon sa paire d'ambiance (`data/cas-prestations`, « Ambiance · avant / après ») —, le curseur, la
 *     légende et les matières posées ; le titre court, l'accroche, UNE action principale (le simulateur de
 *     la pièce, `depuis=prestation-<slug>`) et « Être rappelé » en clair. L'« avant » est le LCP (préchargé
 *     par la page) : c'est le seul couple prioritaire.
 *  2. Ce que ça donne : les autres réalisations publiées de la pièce d'abord, puis le bandeau des cas d'ambiance
 *     (`CarteAmbiance`, étiquetés), chacun avec « Essayer cette composition chez moi ».
 *  3. Les matières vedettes, en vrais échantillons, vers leur fiche : un bandeau aussi.
 *  4. La présentation (l'ancien titre de la page quand il est plus long que le titre court, et ses paragraphes), les
 *     surfaces et les atouts ; 5. le déroulement ; 6. le prix (ce qui le fait varier, une estimation ou « Sur devis »,
 *     « Demander un devis ») ; 7. les villes ; 8. la FAQ ; 9. les autres prestations ; 10. le dernier
 *     appel, en encre (le même principal, « Être rappelé » et le devis en `sur-encre`).
 * Textes et balisage (`Service`, `FAQPage`, `HowTo`, fil d'Ariane) : ceux de `data/prestations.ts`, rien de réécrit.
 * Sans simulateur (vitrages, page inchangée) : ni image, ni cas, ni vedettes ; « Demander un devis » est le
 * bouton principal, et l'offre du `Service` le suit.
 *  - `lienDevis` : où mène « Demander un devis » (`/contact`) ;
 *  - `devisPrincipal` : le devis est le bouton principal même avec un simulateur.
 * Composant serveur, synchrone : la page charge les publications et les passe.
 */
export type ProprietesContenuPrestation = {
  p: Prestation;
  url: string;
  /** Le fil d'Ariane, visible et balisé (`Breadcrumb` pose aussi le `BreadcrumbList`). */
  fil: BreadcrumbItem[];
  lienDevis?: string;
  devisPrincipal?: boolean;
  /** Les réalisations publiées par le CRM (toutes pièces : la page garde les siennes). */
  realisations?: readonly Publication[];
};

/** L'attribut `sizes` de l'image de l'ouverture : 7/12 de 1 152 px dès 1 024 px, toute la largeur avant. */
export const TAILLES_OUVERTURE_PRESTATION = "(min-width: 1152px) 644px, (min-width: 1024px) 56vw, (min-width: 768px) calc(100vw - 48px), calc(100vw - 40px)";
const INTRO_AMBIANCES = "Des images d'ambiance, pas des chantiers. Les teintes sont celles de Cover Styl'.";
const TAILLES_REALISATION = "(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw";

/** Les réalisations publiées montrées sous l'ouverture, au plus (hors celle de l'ouverture). */
export const REALISATIONS_PRESTATION_MAX = 3;

/** La valeur `depuis` des liens vers le simulateur d'une page de prestation (docs/SUIVI.md). */
export const depuisPrestation = (slug: string) => `prestation-${slug}`;

export type VuePrestation = {
  ouverture: ChoixOuverture | null;
  /** Les autres réalisations publiées de la pièce (avec leur photo après), dans l'ordre du CRM. */
  reelles: EtudeReelle[];
  cas: CasAmbiance[];
  vedettes: MatiereCartel[];
};

/**
 * Ce que montre la page d'une prestation, en règles pures : l'ouverture (`choisirOuverture` : une réalisation publiée
 * de la pièce d'abord, sinon sa paire d'ambiance), les autres réalisations de la pièce, les cas d'ambiance préparés et
 * les vedettes encore au catalogue. Vitrages (type « AUTRE » au CRM, qui range aussi d'autres chantiers) : rien.
 */
export function vueDeLaPrestation(p: Prestation, realisations: readonly Publication[] = [], manifeste: ManifesteImages = MANIFESTE_IMAGES): VuePrestation {
  const donnees = p.simulateur ? casDeLaPrestation(p.slug) : null;
  if (!donnees) return { ouverture: null, reelles: [], cas: [], vedettes: [] };
  const ouverture = choisirOuverture(realisations, manifeste, { typeProjet: p.crmTypeProjet, paire: donnees.ouverture });
  const reelles = realisations
    .filter((r): r is Publication & { photoApres: string } => r.type === "REALISATION" && r.typeProjet === p.crmTypeProjet && !!r.photoApres && r.id !== ouverture?.idPublication)
    .slice(0, REALISATIONS_PRESTATION_MAX)
    .map(versEtudeReelle);
  const depuis = depuisPrestation(p.slug);
  const cas = donnees.cas.flatMap((image) => {
    const c = resoudreCas(image, { depuis }, manifeste);
    return c ? [c] : [];
  });
  const vedettes = donnees.vedettes.flatMap((ref) => {
    const m = matiereCartel(ref);
    return m ? [m] : [];
  });
  return { ouverture, reelles, cas, vedettes };
}

export default function ContenuPrestation({ p, url, fil, lienDevis = "/contact", devisPrincipal = false, realisations = [] }: ProprietesContenuPrestation) {
  const autres = PRESTATIONS.filter((a) => a.slug !== p.slug);
  const depuis = depuisPrestation(p.slug);
  const lienSimulation = p.simulateur ? lienSimuler({ projet: p.simulateur, depuis }) : null;
  const devisEnPremier = devisPrincipal || !lienSimulation;
  const libelleSimuler = p.libelleSimuler ?? "Simuler sur ma photo";
  const { ouverture, reelles, cas, vedettes } = vueDeLaPrestation(p, realisations);
  const donnees = p.simulateur ? casDeLaPrestation(p.slug) : null;
  // Site 3.0 (lot F4) : l'ImageObject de l'avant / après de l'ouverture, auquel le Service renvoie.
  const imageOuverture = imageObjetOuverture(ouverture);

  const action = devisEnPremier ? { href: lienDevis, libelle: "Demander un devis" } : { href: lienSimulation!, libelle: libelleSimuler };
  const seconde = devisEnPremier ? (lienSimulation ? { href: lienSimulation, libelle: libelleSimuler } : null) : { href: lienDevis, libelle: "Demander un devis" };

  return (
    <div>
      <ServiceSchema name={p.nom} description={p.descriptionSeo} url={url} typeProjet={p.court} urlOffre={`${ENTREPRISE.site}${devisEnPremier || !p.simulateur ? lienDevis : `/simulateur?projet=${p.simulateur}`}`} image={refImage(imageOuverture)} />
      <FAQSchema faqs={p.faq} />
      <HowToSchema name={`${p.nom} : comment ça se passe`} description={p.accroche} etapes={p.deroulement} />
      <DonneesStructurees data={imageOuverture} />

      {/* ── 1. Ouverture : l'avant / après de la pièce (téléphone : l'image d'abord), le titre, l'action ── */}
      <section aria-labelledby="titre-prestation" className="px-5 pt-4 pb-[var(--espace-5)] md:px-6 md:pt-8">
        <div className="mx-auto max-w-6xl">
          <Breadcrumb items={fil} />
          <div className="flex flex-col gap-5 md:gap-6 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-x-12 lg:gap-y-6">
            {/* Téléphone : l'accroche passe sous les boutons, pour que le principal tienne au premier écran (390 × 660). */}
            <div className="flex flex-col lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <h1 id="titre-prestation" className="titre-1 max-w-3xl text-balance text-encre">
                {p.titreCourt}
              </h1>
              <p className="texte mt-5 max-w-2xl text-encre-2 max-sm:order-1 sm:mt-4">{p.accroche}</p>
              <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row sm:flex-wrap md:mt-8">
                <Lien href={action.href}>{action.libelle}</Lien>
                <FormulaireRappel depuis={depuis} />
              </div>
              <p className="mt-6 text-[14px] text-encre-2 max-sm:order-2">
                {/* La garantie connue est celle des revêtements : rien n'en est dit pour les films de vitrage. */}
                Devis gratuit {DELAI_REPONSE}{p.slug === "vitrages" ? null : ` · revêtement garanti ${GARANTIE} par Cover Styl'`} · {ENTREPRISE.zone.principale}, France entière sur devis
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

      {/* ── 2. Ce que ça donne : les réalisations de la pièce d'abord, puis les cas d'ambiance ── */}
      {reelles.length > 0 || cas.length > 0 ? (
        <Section id="cas" large differee titre={donnees?.titreCas} intro={reelles.length > 0 ? undefined : INTRO_AMBIANCES}>
          {reelles.length > 0 ? (
            <>
              <h3 className="titre-3 text-encre">Nos chantiers</h3>
              <div className="mt-4 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
                {reelles.map((e) => (
                  <CarteRealisation key={e.id} etude={e} avecTexte tailles={TAILLES_REALISATION} />
                ))}
              </div>
            </>
          ) : null}
          {cas.length > 0 ? (
            <div className={reelles.length > 0 ? "mt-12" : undefined}>
              {reelles.length > 0 ? <p className="texte-2 mb-4 max-w-2xl">{INTRO_AMBIANCES}</p> : null}
              <Bandeau nom={donnees?.titreCas ?? "Ambiances"}>
                {cas.map((c) => (
                  <div key={c.ambiance.id}>
                    <CarteAmbiance cas={c} bandeau ici={lienPrestation(p.slug)} />
                  </div>
                ))}
              </Bandeau>
            </div>
          ) : null}
        </Section>
      ) : null}

      {/* ── 3. Les matières vedettes, en vrais échantillons ── */}
      {vedettes.length > 0 ? (
        <Section id="matieres" large differee titre={`Des matières pour ${donnees?.pourVotre ?? "votre pièce"}`} intro={`Huit références parmi les ${NB_REFERENCES} du catalogue, à voir en vrai : on apporte les échantillons chez vous.`}>
          <BandeauMatieres matieres={vedettes} />
          <div className="mt-6">
            <Lien href="/matieres" variante="clair">
              Voir toutes les matières
            </Lien>
          </div>
        </Section>
      ) : null}

      {/* ── 4. Présentation (l'ancien titre de la page, s'il diffère du titre court), surfaces et atouts ── */}
      <Section large titre={p.h1 !== p.titreCourt ? p.h1 : undefined}>
        <div className="texte max-w-3xl space-y-5 text-encre-2">
          {p.intro.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
        <h2 className="titre-2 mt-12 mb-6 text-encre md:mb-10">Ce que nous recouvrons</h2>
        <CartesSurfaces surfaces={p.surfaces} />
        <CartesAtouts atouts={p.atouts} className="mt-10" />
      </Section>

      {/* ── 5. Déroulement ── */}
      <Section large differee titre="Comment ça se passe">
        <EtapesPrestation etapes={p.deroulement} />
      </Section>

      {/* ── 6. Prix : ce qui le fait varier, puis l'estimation (ou « sur devis ») ── */}
      <Section id="prix" large differee titre="Combien ça coûte">
        <p className="texte max-w-2xl text-encre-2">{p.prix.texte}</p>
        <p className="titre-3 mt-6 text-encre">{p.prix.fourchette}</p>
        <PhrasePrix className="mt-2 max-w-2xl" />
        {p.guide ? (
          <Link href={p.guide.href} className="mt-3 inline-flex min-h-[44px] items-center text-[16px] font-semibold text-encre underline underline-offset-4">
            {p.guide.libelle}
          </Link>
        ) : null}
        <div className="mt-6">
          <Lien href={lienDevis} variante="clair">
            Demander un devis
          </Lien>
        </div>
      </Section>

      {/* ── 7. Les villes ── */}
      <VillesIntervention />

      {/* ── 8. FAQ ── */}
      <Section differee titre="Questions fréquentes">
        <QuestionsPrestation faq={p.faq} />
      </Section>

      {/* ── 9. Les autres prestations ── */}
      <Section large differee>
        <h2 className="titre-3 mb-4 text-encre">Nos autres prestations</h2>
        <div className="flex flex-wrap gap-2">
          {autres.map((a) => (
            <Link key={a.slug} href={lienPrestation(a.slug)} className={classesPuce()}>
              {a.nom}
            </Link>
          ))}
        </div>
      </Section>

      {/* ── 10. Dernier appel, en encre : le titre et la phrase disent le geste du bouton principal. ── */}
      <AppelFinal
        titre={devisEnPremier ? "Recevoir un devis détaillé" : "Voir le résultat sur votre propre photo"}
        intro={devisEnPremier ? `Envoyez vos photos et vos mesures, vous recevez un devis détaillé ${DELAI_REPONSE}.` : "Envoyez une photo, choisissez une finition, jugez sur pièce. Coordonnées demandées seulement pour recevoir le rendu et un devis."}
        href={action.href}
        libelle={action.libelle}
        depuis={depuis}
      >
        {seconde ? (
          <Lien href={seconde.href} variante="sur-encre">
            {seconde.libelle}
          </Lien>
        ) : null}
      </AppelFinal>
    </div>
  );
}
