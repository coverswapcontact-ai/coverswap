import type { Metadata } from "next";
import Link from "@/components/LienSite";
import { notFound } from "next/navigation";
import { insecables } from "@/app/blog/[slug]/illustration";
import { CarteAmbiance, resoudreCas } from "@/components/ambiances/CarteAmbiance";
import Breadcrumb from "@/components/Breadcrumb";
import { Bandeau } from "@/components/base/Bandeau";
import { classesPuce } from "@/components/base/Puce";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import revetements from "@/data/revetements.json";
import { texteFamille } from "@/data/textes-familles";
import { cheminFamille } from "@/lib/familles-matieres";
import { prestationsDeFamille, vueDans } from "@/lib/indexation-matieres";
import { lienSimuler } from "@/lib/liens-simulateur";
import { choixFamilles, type Matiere } from "@/lib/matieres";
import { lienMatiere } from "@/lib/matieres-vedettes";
import { metadonneesPage } from "@/lib/metadonnees";
import { SLUGS_FAMILLES, ambiancesDeFamille, estSlugFamille, nomDeFamille, nuancierDeFamille } from "@/lib/pages-familles";
import { premieresTeintes } from "@/lib/simulateur/teintes-proposees";
import { lienVisiteFamille } from "@/lib/visite";
import { Matieres } from "../_components/Matieres";

type Props = { params: Promise<{ famille: string }> };

/**
 * `/matieres/<famille>` (site 4.0, lot 5) : une page par famille du catalogue, sept pages statiques (`dynamicParams =
 * false` : toute autre adresse est un 404). Le titre et ses deux boutons ; les teintes, comme sur /matieres mais tenues à
 * la famille (`Matieres famille` : le premier lot rendu par le serveur, les puces mènent aux autres familles) ; trois
 * ambiances où on la voit (section omise si elle n'est dans aucune) ; le texte (`data/textes-familles`) et où elle se
 * pose ; la liste de toutes ses références, chacune vers sa fiche ; le dernier appel. Aucune donnée du CRM.
 */
export const dynamicParams = false;

const CATALOGUE = revetements as Matiere[];
/** La valeur `depuis` des liens vers le simulateur de ces pages (`docs/SUIVI.md`). */
export const DEPUIS_FAMILLE = "matiere-famille";
const TAILLES_CAS = "(min-width: 1024px) 480px, (min-width: 768px) 50vw, 86vw";
const FAMILLES_COMPTEES = choixFamilles(CATALOGUE);
/** « Où ça se pose » dans les quatre sections de `textes-familles` : les liens vers nos prestations y sont. */
const SECTION_POSE = 1;

export function generateStaticParams() {
  return SLUGS_FAMILLES.map((famille) => ({ famille }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { famille } = await params;
  const texte = texteFamille(famille);
  if (!texte || !estSlugFamille(famille)) return {};
  return metadonneesPage({ titre: texte.titreSeo, description: texte.descriptionSeo, chemin: cheminFamille(famille) });
}

export default async function PageFamille({ params }: Props) {
  const { famille } = await params;
  const texte = texteFamille(famille);
  if (!texte || !estSlugFamille(famille)) notFound();

  const nom = nomDeFamille(famille);
  const nuancier = nuancierDeFamille(famille, CATALOGUE);
  const nombre = nuancier.length;
  const cas = ambiancesDeFamille(famille).flatMap((a) => {
    const c = resoudreCas(a.image, { depuis: DEPUIS_FAMILLE });
    // Une photo seule est souvent carrée : au format des avant / après, le bandeau n'a pas de trou sous ses voisines.
    return c ? [c.preparees.avant ? c : { ...c, ratio: "3 / 2" }] : [];
  });
  const prestations = prestationsDeFamille(famille);
  const vues = vueDans();
  const ambiancesParRef = Object.fromEntries(nuancier.filter((m) => vues[m.id]).map((m) => [m.id, vues[m.id].map(({ id, titre }) => ({ id, titre }))]));

  const boutons = (surEncre: boolean) => (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      {/* En haut, sur téléphone, la barre du bas porte déjà le simulateur : les teintes montent d'autant. */}
      <Lien href={lienSimuler({ depuis: DEPUIS_FAMILLE })} doubleBarre={!surEncre}>
        {texte.essayer}
      </Lien>
      <Lien href={lienVisiteFamille(famille)} variante={surEncre ? "sur-encre" : "clair"}>
        Les voir en vrai chez moi
      </Lien>
    </div>
  );

  return (
    <div>
      <section aria-labelledby="titre-famille" className="px-5 pt-6 md:px-6 md:pt-14">
        <div className="mx-auto max-w-6xl">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Matières", href: "/matieres" }, { label: nom, href: cheminFamille(famille) }]} />
          <h1 id="titre-famille" className="titre-1 text-encre">
            {texte.titre}
          </h1>
          <p className="texte mt-3 max-w-2xl text-encre-2 md:mt-4">{insecables(texte.accroche)}</p>
          <div className="mt-5 md:mt-6">{boutons(false)}</div>
        </div>
      </section>

      {/* Rien de différé ici : la barre des familles est collée. */}
      <Section id="teintes" large className="pt-6 md:pt-10">
        <Matieres famille={famille} premieres={premieresTeintes(CATALOGUE, famille)} familles={FAMILLES_COMPTEES} vueDans={ambiancesParRef} />
      </Section>

      {cas.length > 0 ? (
        <Section id="ambiances" large differee titre="Où on les voit" intro="Images d'ambiance, pas des chantiers : les matières sont celles du catalogue.">
          <Bandeau nom={`${nom} : trois ambiances`}>
            {cas.map((c) => (
              <CarteAmbiance key={c.ambiance.id} cas={c} tailles={TAILLES_CAS} cartelsColonnes="" />
            ))}
          </Bandeau>
        </Section>
      ) : null}

      <Section large>
        <article id="texte-famille" className="grid gap-x-12 gap-y-8 md:grid-cols-2 md:gap-y-12">
          {texte.sections.map((s, i) => (
            <section key={s.titre} aria-labelledby={`texte-famille-${i + 1}`}>
              <h2 id={`texte-famille-${i + 1}`} className="titre-3 mb-2 text-encre">
                {insecables(s.titre)}
              </h2>
              {s.paragraphes.map((p) => (
                <p key={p.slice(0, 40)} className="texte-2 mt-3 first-of-type:mt-0">
                  {insecables(p)}
                </p>
              ))}
              {i === SECTION_POSE ? (
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Nos prestations">
                  {prestations.map((p) => (
                    <li key={p.slug}>
                      <Link href={p.href} className={classesPuce()}>
                        {p.libelle}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </article>

        <details id="references" className="group mt-10">
          <summary className={`${classesPuce()} list-none [&::-webkit-details-marker]:hidden`}>
            <span className="group-open:hidden">Toutes les références, en liste ({nombre})</span>
            <span className="hidden group-open:inline">Replier la liste</span>
          </summary>
          <ul className="mt-6 grid grid-cols-1 gap-x-6 min-[360px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" data-references={nombre}>
            {nuancier.map((m) => (
              <li key={m.id}>
                <Link href={lienMatiere(m.id)} className="flex min-h-[44px] flex-col justify-center border-b border-trait py-1.5 text-[15px] text-encre hover:text-encre-2">
                  <span className="block truncate">{m.nom}</span>
                  <span className="block text-[14px] text-encre-2">{m.id}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </Section>

      <Section id="dernier-appel" large differee ton="encre" titre={`Voir ${texte.dansUnePhrase} sur votre photo`} intro="Envoyez une photo de votre pièce : on y pose la teinte de votre choix. Ou demandez-nous de passer avec les échantillons.">
        {boutons(true)}
      </Section>
    </div>
  );
}
