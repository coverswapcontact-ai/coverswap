import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/LienSite";
import Breadcrumb from "@/components/Breadcrumb";
import { FAQSchema, ServiceSchema } from "@/components/JsonLd";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { ENTREPRISE } from "@/lib/entreprise";
import { metadonneesPage } from "@/lib/metadonnees";
import { DELAI_RENDU, DELAI_REPONSE, DUREE_POSE, NB_REFERENCES, texteOffre } from "@/lib/offre";
import { VILLES_FRANCE, villeFrance } from "@/data/villes-france";

/**
 * Mission de décembre 2026 (lot 11) — la rénovation de cuisine par revêtement adhésif dans les grandes villes de France.
 * Une page par ville (données : data/villes-france.ts) : l'habitat de la ville, ce qu'on y rénove, ses questions, puis
 * le simulateur et le formulaire. Aucune adresse, aucun avis, aucune réalisation inventée dans la ville ; la page dit
 * honnêtement si la ville est dans le secteur où CoverSwap intervient lui-même.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return VILLES_FRANCE.map((v) => ({ ville: v.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ ville: string }> }): Promise<Metadata> {
  const v = villeFrance((await params).ville);
  if (!v) return {};
  return {
    ...metadonneesPage({
      titre: `Rénovation de cuisine sans travaux à ${v.ville} | CoverSwap`,
      description: `${v.ville} : rénover sa cuisine par revêtement adhésif Cover Styl', sans démolir, en une journée. Simulation gratuite sur votre photo, devis ${DELAI_REPONSE}.`,
      chemin: `/renovation-cuisine/${v.slug}`,
    }),
    keywords: `rénovation cuisine ${v.ville}, covering cuisine ${v.ville}, revêtement adhésif cuisine ${v.ville}, relooking cuisine ${v.ville}, Cover Styl ${v.ville}`,
  };
}

const CARTE = "rounded-[var(--rayon-md)] border border-trait bg-white";

export default async function PageVille({ params }: { params: Promise<{ ville: string }> }) {
  const v = villeFrance((await params).ville);
  if (!v) notFound();
  const url = `${ENTREPRISE.site}/renovation-cuisine/${v.slug}`;
  const faq = [
    ...v.faq,
    { q: `Combien coûte une rénovation de cuisine par revêtement adhésif à ${v.ville} ?`, a: "Le prix dépend des mètres linéaires de façades et des surfaces recouvertes (plan de travail, crédence). La simulation gratuite et vos photos permettent un devis détaillé {DELAI}, sans engagement." },
    { q: "Comment voir le résultat avant de décider ?", a: `Avec la simulation en ligne : vous envoyez une photo de votre cuisine et vous voyez le rendu en ${DELAI_RENDU}, avec la finition choisie parmi près de {NB} références.` },
  ];
  const autres = VILLES_FRANCE.filter((x) => x.slug !== v.slug);
  return (
    <div className="bg-fond">
      <ServiceSchema
        name={`Rénovation de cuisine par revêtement adhésif à ${v.ville}`}
        description={`Rénovation de cuisine par revêtement adhésif Cover Styl' à ${v.ville} : façades, plan de travail, crédence ; pose en ${DUREE_POSE}, ${NB_REFERENCES} références.`}
        url={url}
        zone={{ "@type": "City", name: v.ville }}
      />
      <FAQSchema faqs={faq.map((f) => ({ q: f.q, a: texteOffre(f.a) }))} />

      <section className="bg-fond-2 px-4 pt-10 pb-[var(--espace-5)] md:px-6 md:pt-14">
        <div className="mx-auto max-w-6xl">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Zones d'intervention", href: "/zones" }, { label: `Rénovation de cuisine à ${v.ville}`, href: `/renovation-cuisine/${v.slug}` }]} />
          <p className="surtitre">{v.region}</p>
          <h1 className="titre-1 mt-2 max-w-4xl text-encre">Rénover sa cuisine sans travaux à {v.ville}</h1>
          <p className="texte mt-4 mb-8 max-w-3xl text-encre-2">
            Le revêtement adhésif Cover Styl&apos; recouvre les façades, le plan de travail et la crédence de votre cuisine
            existante : pas de démolition, pas de gravats, une pose en {DUREE_POSE} pour une cuisine courante.{" "}
            {v.secteur ? `${v.ville} fait partie du secteur où nous intervenons nous-mêmes.` : `Votre devis précise les conditions d'intervention à ${v.ville}.`}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Lien href="/simulateur?projet=cuisine">Simuler ma cuisine</Lien>
            <Lien href="/contact" variante="secondaire">
              Demander un devis
            </Lien>
          </div>
        </div>
      </section>

      <Section titre={`La cuisine à ${v.ville}`}>
        <p className="texte max-w-3xl text-encre-2">{texteOffre(v.habitat)}</p>
        <div className={`${CARTE} mt-8 p-6`}>
          <h2 className="mb-3 text-[17px] font-semibold text-encre">Ce qu&apos;on rénove le plus à {v.ville}</h2>
          <ul className="texte-2 list-disc space-y-1 pl-5">
            {v.renovations.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section large fond="fond-2" titre="Comment se passe un projet">
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { t: "1. Une photo", d: `Vous lancez la simulation avec une photo de votre cuisine : le rendu arrive en ${DELAI_RENDU}.` },
            { t: "2. Le devis", d: `Avec vos photos et vos mesures, vous recevez un devis détaillé ${DELAI_REPONSE}. Gratuit, sans engagement.` },
            { t: "3. La pose", d: `La date se fixe avec vous ; une cuisine courante se pose en ${DUREE_POSE}, sans travaux.` },
          ].map((e) => (
            <li key={e.t} className={`${CARTE} p-6`}>
              <h3 className="mb-2 text-[17px] font-semibold text-encre">{e.t}</h3>
              <p className="texte-2">{e.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section titre={`Questions fréquentes — ${v.ville}`}>
        <div className="space-y-2.5">
          {faq.map((f) => (
            <details key={f.q} className={`group ${CARTE} p-4`}>
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold text-encre">
                {f.q}
                <span aria-hidden className="text-2xl leading-none text-encre-2 transition-transform duration-[var(--duree-courte)] group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="texte-2 mt-3">{texteOffre(f.a)}</p>
            </details>
          ))}
        </div>
      </Section>

      <Section large fond="fond-2" titre="Ailleurs en France">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {autres.map((x) => (
            <Link key={x.slug} href={`/renovation-cuisine/${x.slug}`} className={`${CARTE} block p-3 text-center text-[15px] text-encre hover:border-encre`}>
              {x.ville}
            </Link>
          ))}
        </div>
      </Section>

      <Section titre={`Votre cuisine à ${v.ville}, en simulation`} intro={`Une photo suffit : le rendu en ${DELAI_RENDU}, le devis ${DELAI_REPONSE}.`}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Lien href="/simulateur?projet=cuisine">Simuler ma cuisine</Lien>
          <Lien href="/contact" variante="secondaire">
            Demander un devis
          </Lien>
        </div>
      </Section>
    </div>
  );
}
