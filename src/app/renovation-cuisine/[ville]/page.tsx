import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/LienSite";
import { AppelFinal } from "@/components/AppelFinal";
import { BandeauCuisines } from "@/components/BandeauCuisines";
import { QuestionsPrestation } from "@/components/BlocsPrestation";
import { classesPuce } from "@/components/base/Puce";
import { FAQSchema, ServiceSchema } from "@/components/JsonLd";
import { OuverturePage } from "@/components/OuverturePage";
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
 * honnêtement si la ville est dans le secteur où CoverSwap intervient lui-même. Site 4.0 (lot 6) : les avant / après
 * d'ambiance de l'accueil suivent l'ouverture. « Être rappelé » : `depuis=ville-<ville>` (docs/SUIVI.md).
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

export default async function PageVille({ params }: { params: Promise<{ ville: string }> }) {
  const v = villeFrance((await params).ville);
  if (!v) notFound();
  const depuis = `ville-${v.slug}`;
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

      <OuverturePage
        fil={[{ label: "Accueil", href: "/" }, { label: "Zones d'intervention", href: "/zones" }, { label: `Rénovation de cuisine à ${v.ville}`, href: `/renovation-cuisine/${v.slug}` }]}
        titre={`Rénover sa cuisine sans travaux à ${v.ville}`}
        intro={
          <>
            Le revêtement adhésif Cover Styl&apos; recouvre les façades, le plan de travail et la crédence de votre cuisine existante, sans démolition. Une cuisine courante se pose en {DUREE_POSE}.{" "}
            {v.secteur ? `${v.ville} fait partie du secteur où nous intervenons nous-mêmes.` : `Votre devis précise les conditions d'intervention à ${v.ville}.`}
          </>
        }
        action={{ href: "/simulateur?projet=cuisine", libelle: "Simuler ma cuisine", depuis }}
      />

      <BandeauCuisines immediat />

      <Section titre={`La cuisine à ${v.ville}`} differee>
        <p className="texte text-encre-2">{texteOffre(v.habitat)}</p>
        <h3 className="titre-3 mt-8 text-encre">Ce qu&apos;on rénove le plus à {v.ville}</h3>
        <ul className="texte-2 mt-2 list-disc space-y-1 pl-5">
          {v.renovations.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </Section>

      <Section large differee titre="Comment se passe un projet">
        <ol className="grid gap-x-8 gap-y-6 md:grid-cols-3">
          {[
            { t: "1. Une photo", d: `Vous lancez la simulation avec une photo de votre cuisine : le rendu arrive en ${DELAI_RENDU}.` },
            { t: "2. Le devis", d: `Avec vos photos et vos mesures, vous recevez un devis détaillé ${DELAI_REPONSE}. Gratuit, sans engagement.` },
            { t: "3. La pose", d: `La date se fixe avec vous ; une cuisine courante se pose en ${DUREE_POSE}, sans travaux.` },
          ].map((e) => (
            <li key={e.t}>
              <h3 className="titre-3 mb-1 text-encre">{e.t}</h3>
              <p className="texte-2">{e.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section differee titre={`Questions fréquentes à ${v.ville}`}>
        <QuestionsPrestation faq={faq.map((f) => ({ q: f.q, a: texteOffre(f.a) }))} />
      </Section>

      <Section large differee titre="Ailleurs en France">
        <div className="flex flex-wrap gap-2">
          {autres.map((x) => (
            <Link key={x.slug} href={`/renovation-cuisine/${x.slug}`} className={classesPuce()}>
              {x.ville}
            </Link>
          ))}
        </div>
      </Section>

      <AppelFinal titre={`Votre cuisine à ${v.ville}, en simulation`} intro={`Une photo suffit : le rendu en ${DELAI_RENDU}, le devis ${DELAI_REPONSE}.`} href="/simulateur?projet=cuisine" libelle="Simuler ma cuisine" depuis={depuis}>
        <Lien href="/contact" variante="sur-encre">
          Demander un devis
        </Lien>
      </AppelFinal>
    </div>
  );
}
