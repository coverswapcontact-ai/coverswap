import type { Metadata } from "next";
import Link from "@/components/LienSite";
import { notFound } from "next/navigation";
import { preconnect } from "react-dom";
import { insecables } from "@/app/blog/[slug]/illustration";
import Breadcrumb from "@/components/Breadcrumb";
import { CarteRealisation } from "@/components/CarteRealisation";
import { LiensAmbiance } from "@/components/ambiances/LiensAmbiance";
import { Prechargements } from "@/components/Prechargements";
import { Bandeau } from "@/components/base/Bandeau";
import { Echantillon } from "@/components/base/Echantillon";
import { classesPuce } from "@/components/base/Puce";
import { Lien } from "@/components/simulation/Lien";
import { Photo } from "@/components/simulation/Photo";
import { Section } from "@/components/simulation/Section";
import { ENTRETIENS_PARTICULIERS, GLOSES_FINITIONS, NOTES_MATIERES, REPERES_FAMILLES } from "@/data/notes-matieres";
import { airDeLaFiche, feuDeLaFiche, mentionsDeLaFiche } from "@/lib/air-et-feu";
import { lienInspiration } from "@/lib/ambiances";
import { REFERENCE_ARRETEE, ligneCartel } from "@/lib/cartel";
import { CATALOGUE } from "@/lib/catalogue";
import { versEtudeReelle } from "@/lib/etude-de-cas";
import { TIROIRS, cheminFamille } from "@/lib/familles-matieres";
import { aSavoirDeLaFiche, ambiancesDeLaFiche, descriptionFiche, disponibilite, estFicheIndexee, ficheDe, finitionDeLaFiche, garantieDeLaFiche, poseDeLaFiche, versionsDe, parametresDesFiches, photosUtilesDeLaFiche, prochesDeLaFiche, realisationsDeLaMatiere, resumeFiche, titreFiche } from "@/lib/fiches-matieres";
import { prestationsDeFamille } from "@/lib/indexation-matieres";
import { avecDepuis } from "@/lib/liens-simulateur";
import { choixFamilles, lienEssayer } from "@/lib/matieres";
import { lienMatiere, matiereCartel } from "@/lib/matieres-vedettes";
import { metadonneesPage } from "@/lib/metadonnees";
import { imagePartage, realisationPartagee } from "@/lib/partage";
import { chargerPublications } from "@/lib/publications";
import { baseCrm, urlEchantillon } from "@/lib/simulateur/generation-client";
import { FAMILLES_TEINTES } from "@/lib/simulateur/teintes-proposees";
import { teinteDe } from "@/lib/teintes";
import { lienVisiteMatiere } from "@/lib/visite";

type Props = { params: Promise<{ famille: string; ref: string }> };

/**
 * `/matieres/<famille>/<REF>` (site 4.0, lot 5) : la fiche d'une matière, une page statique par référence au catalogue (`dynamicParams = false` ;
 * une autre casse ou une référence inconnue : 404 ; une référence arrêtée ou changée de famille : redirigée, `scripts/redirections-catalogue`). Dans l'ordre :
 *  1. l'échantillon entier du fabricant (595 × 790, la seule image prioritaire ; bord à bord au téléphone), le nom,
 *     « Essayer sur ma photo » (le simulateur, la matière posée) et « La voir en vrai chez moi » (`/contact`, message
 *     prérempli), puis ce que dit le relevé officiel : finition, famille, disponibilité, largeur, garantie, versions ;
 *  2. « Vue dans » : une réalisation publiée qui la porte d'abord, puis les ambiances où elle est posée, puis nos photos
 *     de pose, dans un bandeau — section omise s'il n'y en a aucune ;
 *  3. la note des fiches indexées (`data/notes-matieres`, écrite à la main) et `resumeFiche` (ses données à elle) ;
 *  4. les repères (où la poser, l'entretien, l'air, le feu, à savoir, en vrai) ; ses six voisines de teinte ; les familles ;
 *     le dernier appel ; tout en bas, en petit, les mentions officielles du fabricant pour cette référence.
 * Indexée ou `noindex, follow` : `estFicheIndexee`. Revalidée comme /realisations
 * (300 s) pour les réalisations publiées ; tout le reste est statique.
 */
export const dynamicParams = false;
export const revalidate = 300;

/** La valeur `depuis` des liens vers le simulateur de ces pages (`docs/SUIVI.md`). */
export const DEPUIS_FICHE = "matiere-fiche";
/** Les dimensions de l'échantillon entier servi par le CRM. */
export const LARGEUR_ECHANTILLON = 595;
export const HAUTEUR_ECHANTILLON = 790;
const TAILLES_AMBIANCE = "(min-width: 1024px) 480px, (min-width: 768px) 50vw, 100vw";
const LIEN_DE_TEXTE = "inline-flex min-h-[44px] items-center text-[15px] font-semibold text-encre underline underline-offset-4 hover:text-encre-2";

export function generateStaticParams() {
  return parametresDesFiches();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { famille, ref } = await params;
  const m = ficheDe(famille, ref);
  if (!m) return {};
  // Site 3.0 (lot F2) : l'image de partage, la première réalisation publiée qui la porte, sinon l'avant / après de « Vue dans ».
  const chemin = lienMatiere(m.id);
  const { realisations } = await chargerPublications();
  const image = imagePartage(chemin, realisationPartagee(realisationsDeLaMatiere(m.id, realisations)[0]));
  return metadonneesPage({ titre: titreFiche(m), description: descriptionFiche(m, ambiancesDeLaFiche(m.id).length), chemin, image, indexer: estFicheIndexee(m.id) });
}

export default async function PageFiche({ params }: Props) {
  const { famille, ref } = await params;
  const m = ficheDe(famille, ref);
  if (!m) notFound();

  const crm = baseCrm();
  if (crm) preconnect(crm);

  const nomFamille = TIROIRS[m.famille];
  const note = estFicheIndexee(m.id) ? NOTES_MATIERES[m.id] : undefined;
  const reperes = REPERES_FAMILLES[m.famille];
  const vues = ambiancesDeLaFiche(m.id);
  const photosDePose = photosUtilesDeLaFiche(m.id);
  const { realisations } = await chargerPublications();
  const chantiers = realisationsDeLaMatiere(m.id, realisations);
  const proches = prochesDeLaFiche(m.id);
  const prestations = prestationsDeFamille(m.famille);
  const nombreDeSaFamille = choixFamilles(CATALOGUE).find((f) => f.id === m.famille)?.nombre;
  const lienEssai = lienEssayer(m.id, DEPUIS_FICHE);
  const lienVisite = lienVisiteMatiere(m.id);
  const nomComplet = `${m.nom} ${m.id}`;
  const versions = versionsDe(m);
  const feu = feuDeLaFiche(m.id);

  const vuesDeLaMatiere = [
    ...chantiers.map((p) => <CarteRealisation key={p.id} etude={versEtudeReelle(p)} />),
    ...vues.map(({ ambiance, ici, avec }) => (
      <article key={ambiance.id}>
        <h3 data-ambiance={ambiance.id} className="titre-3 text-encre">
          {ambiance.titre}
        </h3>
        <Photo nom={ambiance.image} alt={ambiance.alt} ratio="4 / 3" tailles={TAILLES_AMBIANCE} etiquette="Ambiance" className="mt-3 rounded-[var(--rayon-md)]" />
        <p className="mt-3 text-[15px] text-encre">
          <span className="text-encre-2">Ici : </span>
          {ici}
        </p>
        {avec.length ? (
          <p className="mt-1 text-[15px] text-encre">
            <span className="text-encre-2">Avec : </span>
            {avec.map((a, i) => (
              <span key={a.ref}>
                {i > 0 ? ", " : ""}
                <Link href={a.arretee ? cheminFamille(a.famille) : lienMatiere(a.ref)} className="underline underline-offset-4 hover:text-encre-2">
                  {a.nom} {a.ref}
                </Link>
                {a.arretee ? ` (${REFERENCE_ARRETEE})` : ""}
              </span>
            ))}
          </p>
        ) : null}
        <LiensAmbiance piece={ambiance.piece} className="mt-1" />
        <div className="flex flex-wrap gap-x-5">
          <Link href={avecDepuis(ambiance.lienComposition, DEPUIS_FICHE)} className={LIEN_DE_TEXTE}>
            {avec.some((a) => a.arretee) ? "Essayer sur ma photo" : "Essayer cette composition chez moi"}
          </Link>
          {/* Un lien de page, pas le routeur : l'ancre montre l'ambiance même dans la suite masquée de /inspirations. */}
          <a href={lienInspiration(ambiance.id)} className={LIEN_DE_TEXTE}>
            Voir l&apos;ambiance
          </a>
        </div>
      </article>
    )),
    ...photosDePose.map(({ ambiance, ici }) => (
      <article key={ambiance.id}>
        <h3 data-photo-pose={ambiance.id} className="titre-3 text-encre">
          {ambiance.titre}
        </h3>
        <Photo nom={ambiance.image} alt={ambiance.alt} ratio="4 / 3" tailles={TAILLES_AMBIANCE} etiquette="Ambiance" className="mt-3 rounded-[var(--rayon-md)]" />
        <p className="mt-3 text-[15px] text-encre">
          <span className="text-encre-2">Sur cette photo de pose : </span>
          {ici}
        </p>
        <Link href="/comment-ca-marche" className={LIEN_DE_TEXTE}>
          Voir comment on pose
        </Link>
      </article>
    )),
  ];

  const boutons = (surEncre: boolean) => (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Lien href={lienEssai}>Essayer sur ma photo</Lien>
      <Lien href={lienVisite} variante={surEncre ? "sur-encre" : "clair"}>
        La voir en vrai chez moi
      </Lien>
    </div>
  );

  return (
    <div>
      {/* ── 1. L'échantillon, le nom, les deux actions ── */}
      <section aria-labelledby="titre-fiche" className="px-5 pb-4 md:px-6 md:pt-10 md:pb-8">
        <div className="mx-auto grid max-w-6xl gap-x-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
          <div className="relative -mx-5 aspect-[4/3] overflow-hidden md:mx-0 md:rounded-[var(--rayon-md)] lg:aspect-[595/790]" style={{ backgroundColor: m.hex }}>
            {/* Lot F6 : l'échantillon (le LCP) est préchargé par `Prechargements` et posé dans un `<picture>` : un `<img>`
                non différé d'un composant serveur devient un indice de préchargement de la charge RSC, et chaque page
                qui montre un lien vers la fiche téléchargeait l'échantillon en priorité haute en la préchargeant. */}
            <Prechargements liste={[{ href: urlEchantillon(m.id), options: { as: "image", fetchPriority: "high", referrerPolicy: "no-referrer" } }]} />
            <picture>
              <img src={urlEchantillon(m.id)} alt={`Échantillon ${m.nom}, référence ${m.id}`} width={LARGEUR_ECHANTILLON} height={HAUTEUR_ECHANTILLON} loading="eager" fetchPriority="high" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
            </picture>
          </div>
          <div className="mt-2 min-w-0 md:mt-6 lg:mt-0">
            <Breadcrumb className="mb-1" items={[{ label: "Accueil", href: "/" }, { label: "Matières", href: "/matieres" }, { label: nomFamille, href: cheminFamille(m.famille) }, { label: nomComplet, href: lienMatiere(m.id) }]} />
            <h1 id="titre-fiche" className="titre-1 text-encre">
              {m.nom}
            </h1>
            <p className="texte mt-1 text-encre-2">{ligneCartel(m)}</p>
            <div className="mt-5 md:mt-8">{boutons(false)}</div>
            <p className="mt-3 text-[15px] text-encre-2">Un écran ne rend pas fidèlement une matière : on vous apporte l&apos;échantillon.</p>
            <dl className="mt-6 grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-2 text-[16px] md:mt-8" data-fiche={m.id}>
              <dt className="intertitre">Teinte</dt>
              <dd className="m-0 text-encre">{teinteDe(m.famille, m.hex)}</dd>
              <dt className="intertitre">Finition</dt>
              <dd className="m-0 text-encre">
                {finitionDeLaFiche(m)}
                {m.finition !== "Mat" && GLOSES_FINITIONS[m.finition] ? <span className="text-encre-2">. {GLOSES_FINITIONS[m.finition]}</span> : null}
              </dd>
              <dt className="intertitre">Famille</dt>
              <dd className="m-0">
                <Link href={cheminFamille(m.famille)} className="inline-flex min-h-[44px] items-center text-encre underline underline-offset-4 hover:text-encre-2">
                  {nomFamille}, {nombreDeSaFamille} références
                </Link>
              </dd>
              {m.sousFamille ? (
                <>
                  <dt className="intertitre">Gamme</dt>
                  <dd className="m-0 text-encre">{m.sousFamille}</dd>
                </>
              ) : null}
              {m.stock ? (
                <>
                  <dt className="intertitre">Disponibilité</dt>
                  <dd className="m-0 text-encre">{disponibilite(m.stock)}</dd>
                </>
              ) : null}
              {m.largeurCm ? (
                <>
                  <dt className="intertitre">Largeur</dt>
                  <dd className="m-0 text-encre">{m.largeurCm}&nbsp;cm</dd>
                </>
              ) : null}
              {m.garantieAns ? (
                <>
                  <dt className="intertitre">Garantie</dt>
                  <dd className="m-0 text-encre">{garantieDeLaFiche(m.garantieAns)}</dd>
                </>
              ) : null}
              <dt className="intertitre">Référence</dt>
              <dd className="m-0 text-encre">
                {m.id}, catalogue Cover Styl&apos;
                {m.ancienNom ? <span className="text-encre-2"> (avant&nbsp;: {m.ancienNom})</span> : null}
              </dd>
              {versions.length > 0 ? (
                <>
                  <dt className="intertitre">{m.base ? "Version" : "Existe aussi"}</dt>
                  <dd className="m-0 text-encre">
                    {versions.map((v, i) => (
                      <span key={v.id}>
                        {i > 0 ? ", " : ""}
                        {v.mot}{" "}
                        <Link href={lienMatiere(v.id)} className="underline underline-offset-4 hover:text-encre-2">
                          {v.id}
                        </Link>
                      </span>
                    ))}
                  </dd>
                </>
              ) : null}
            </dl>
          </div>
        </div>
      </section>

      {/* ── 2. Vue dans (aucune : section omise) ── */}
      {vuesDeLaMatiere.length > 0 ? (
        <Section
          id="vue-dans"
          large
          differee
          titre="Vue dans"
          intro={vues.length + photosDePose.length > 0 ? "Les images d'ambiance ne sont pas des chantiers : les matières sont celles de Cover Styl'." : undefined}
        >
          {vuesDeLaMatiere.length === 1 ? <div className="max-w-2xl">{vuesDeLaMatiere}</div> : <Bandeau nom={`${m.nom}, vue dans ${vuesDeLaMatiere.length} images`}>{vuesDeLaMatiere}</Bandeau>}
        </Section>
      ) : null}

      {/* ── 3. La note (fiches indexées) ── */}
      {note ? (
        <Section id="note" titre="Ce qu'on en dit">
          <p className="texte text-encre" data-note={m.id}>
            {insecables(note)}
          </p>
          {/* Relecture D, E, F : ce qui est propre à la fiche, tiré de ses données (teinte, finition, ambiance, voisines). */}
          <p className="texte-2 mt-4" data-resume={m.id}>
            {insecables(resumeFiche(m, vues, proches))}
          </p>
        </Section>
      ) : null}

      {/* ── 4. Les repères : où la poser, l'entretien, à savoir, en vrai ── */}
      <Section id="reperes" large titre={`${m.nom} chez vous`}>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          <div>
            <h3 className="titre-3 text-encre">Où la poser</h3>
            <p className="texte-2 mt-1">{insecables(poseDeLaFiche(m, reperes.pose))}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {prestations.map((p) => (
                <li key={p.slug}>
                  <Link href={p.href} className={classesPuce()}>
                    {p.libelle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="titre-3 text-encre">L&apos;entretien</h3>
            <p className="texte-2 mt-1">{insecables((m.entretien && ENTRETIENS_PARTICULIERS[m.entretien]) ?? reperes.entretien)}</p>
          </div>
          <div>
            <h3 className="titre-3 text-encre">L&apos;air de la maison</h3>
            <p className="texte-2 mt-1">{insecables(airDeLaFiche(m.id))}</p>
          </div>
          {feu ? (
            <div>
              <h3 className="titre-3 text-encre">En cas de feu</h3>
              <p className="texte-2 mt-1">{insecables(feu)}</p>
            </div>
          ) : null}
          <div>
            <h3 className="titre-3 text-encre">À savoir</h3>
            <p className="texte-2 mt-1">{insecables(aSavoirDeLaFiche(m, reperes.aSavoir))}</p>
          </div>
          <div>
            <h3 className="titre-3 text-encre">La voir en vrai</h3>
            <p className="texte-2 mt-1">
              {insecables(`On vient chez vous avec l'échantillon de ${m.nom} et quelques voisines de teinte, on les tient contre vos meubles, à la lumière de la pièce, et vous choisissez sur pièce.`)}
            </p>
          </div>
        </div>
      </Section>

      {/* ── 5. Ses voisines de teinte ── */}
      <Section id="proches" large differee titre="Les teintes voisines" intro="Les six références les plus proches de couleur, toutes familles confondues.">
        <Bandeau nom={`Les teintes voisines de ${m.nom}`} largeur="w-[42%] md:w-[calc(25%-18px)] lg:w-[calc(20%-20px)]">
          {proches.map((p) => {
            const c = matiereCartel(p.id);
            return c ? <Echantillon key={p.id} matiere={c} href={lienMatiere(p.id)} /> : null;
          })}
        </Bandeau>
        <h2 className="titre-3 mt-10 text-encre">Voir d&apos;autres matières</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          <li>
            <Link href="/matieres" className={classesPuce()}>
              Tout
            </Link>
          </li>
          {FAMILLES_TEINTES.map((f) => (
            <li key={f.id}>
              <Link href={cheminFamille(f.id)} className={classesPuce()}>
                {f.libelle}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* ── 6. Dernier appel, en encre ── */}
      <Section id="dernier-appel" large differee ton="encre" titre={`Voir ${m.nom} sur votre photo`} intro="Envoyez une photo de votre pièce : on y pose cette matière. Ou demandez-nous de passer avec l'échantillon.">
        {boutons(true)}
      </Section>

      {/* ── 7. En petit, tout en bas : les mentions officielles (jamais plus haut, jamais sur une page principale) ── */}
      <div className="bg-encre px-5 pb-6 md:px-6">
        <p className="mx-auto max-w-6xl text-[13px] text-sur-encre-2" data-mentions={m.id}>
          {insecables(mentionsDeLaFiche(m.id))}
        </p>
      </div>
    </div>
  );
}
