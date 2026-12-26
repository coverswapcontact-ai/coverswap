import type { Metadata } from "next";
import Link from "@/components/LienSite";
import Breadcrumb from "@/components/Breadcrumb";
import { CartesAtouts, EtapesPrestation, QuestionsPrestation } from "@/components/BlocsPrestation";
import { CommentOnTravaille, TAILLES_VIDEO_LARGE } from "@/components/accueil/CommentOnTravaille";
import { FormulaireRappel } from "@/components/accueil/FormulaireRappel";
import { FAQSchema } from "@/components/JsonLd";
import { Video } from "@/components/base/Video";
import { Lien } from "@/components/simulation/Lien";
import { Photo } from "@/components/simulation/Photo";
import { Section } from "@/components/simulation/Section";
import { articles } from "@/data/blog-articles";
import { PHOTOS_UTILES } from "@/data/ambiances";
import { lienSimuler } from "@/lib/liens-simulateur";
import { metadonneesPage } from "@/lib/metadonnees";
import { ESTIMATIONS, PRIX_EXPLICATION } from "@/lib/offre-legere";
import {
  A_PREPARER,
  DEROULE,
  DESCRIPTION_PAGE,
  ENTRETIEN,
  FAQ_RESTANTE,
  GUIDE_ENTRETIEN,
  INTRO_DEROULE,
  INTRO_GUIDES,
  INTRO_PAGE,
  MOTS_CLES_GUIDES,
  NOTE_ETAPES,
  OBJECTIONS,
  PRIX_COMPRIS,
  PRIX_CONDITIONS,
  PRIX_REPERES,
  QUAND_RENOVER_NON,
  QUAND_RENOVER_OUI,
  QUESTIONS_BALISEES,
  RESTE_EN_PLACE,
  SIGNES_RENOVER,
  TITRE_DEROULE,
  TITRE_ENTRETIEN,
  TITRE_EN_PLACE,
  TITRE_PAGE,
  TITRE_PRIX,
  TITRE_QUAND_RENOVER,
} from "./contenu";
import { AVANTAGES_DEVIS_EN_LIGNE, ETAPES_DEVIS_EN_LIGNE, INTRO_DEVIS_EN_LIGNE, LIEN_DEVIS_EN_LIGNE, MOTS_CLES_DEVIS_EN_LIGNE, TITRE_DEVIS_EN_LIGNE } from "./devis-en-ligne";

/**
 * « Comment ça marche » (mission 16, partie 5 ; site 3.0, lot C3) : la page qui RASSURE — le procédé, les délais, ce qui
 * reste en place, l'entretien, le prix, les objections —, puis une seule action, « Simuler ma pièce »
 * (`depuis=comment-ca-marche`), sous le titre, sous les étapes et au dernier appel.
 *  1. Ouverture : le titre, une phrase (« Pas de travaux » de l'ancien accueil), le bouton principal (relecture des
 *     lots B et C : il n'était pas au premier écran, ni à 390 ni à 1 440 px) ;
 *  2. `#comment-ca-marche` : les quatre étapes de l'accueil (`CommentOnTravaille` : votre photo, la simulation,
 *     `echantillons-table`, `pose-mains`), la preuve de finition (`detail-chant`), les garanties, le bouton principal ;
 *  3. `#deroule` : le déroulé complet et ses délais (`mesure-visite`, `outils-pose`) ;
 *  4. `#en-place` : ce qui reste en place, ce que vous préparez ;
 *  5. `#entretien` : quatre gestes et le guide ;
 *  6. `#prix` (« Quel budget ? », la tuile de l'accueil y mène) : ce qui fait varier le prix, ce qui est compris, une
 *     estimation pour une cuisine complète, le lien vers l'estimation sur photo ;
 *  7. `#objections` : une ligne et deux phrases au plus par objection, puis la FAQ générale (`#faq`, repliée) sans les
 *     questions que les objections reprennent ; UN balisage `FAQPage` pour les deux (`QUESTIONS_BALISEES`) ;
 *  8. `#quand-renover` : l'encart « Quand rénover ? » (`usure-detail`) ;
 *  9. `#devis` : le devis en ligne (textes de l'ancienne /devis, partie 4) ;
 * 10. `#guides` : les guides `/blog/<slug>` (hors menu ; l'index /blog est redirigé ici) et les films pour vitrages ;
 * 11. le dernier appel, en encre : le même principal, « Être rappelé » en `sur-encre`.
 * Chacune des six photos utiles une fois, étiquetée « Ambiance » ; la capture du simulateur, « Simulation ». Composant serveur (le rappel seul est client).
 */

const CHEMIN = "/comment-ca-marche";
const DEPUIS = "comment-ca-marche";
const LIEN_SIMULER = lienSimuler({ depuis: DEPUIS });

export const metadata: Metadata = {
  ...metadonneesPage({ titre: TITRE_PAGE, description: DESCRIPTION_PAGE, chemin: CHEMIN }),
  keywords: `${MOTS_CLES_DEVIS_EN_LIGNE}, ${MOTS_CLES_GUIDES}`,
};

/** Le texte alternatif d'une photo utile (`data/ambiances`), écrit avec la bibliothèque. */
const altPhoto = (nom: string) => PHOTOS_UTILES.find((p) => p.image === nom)?.alt ?? "";

const TAILLES_DEROULE = "(min-width: 1024px) 420px, (min-width: 768px) 45vw, calc(100vw - 40px)";
const GUIDE = articles.find((a) => a.slug === GUIDE_ENTRETIEN);

export default function PageCommentCaMarche() {
  return (
    <div>
      <FAQSchema faqs={QUESTIONS_BALISEES} />

      {/* ── 1. Ouverture ── */}
      <section className="px-5 pt-10 md:px-6 md:pt-14">
        <div className="mx-auto max-w-6xl">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Comment ça marche", href: CHEMIN }]} />
          <h1 className="titre-1 max-w-3xl text-encre">Comment ça marche</h1>
          <p className="texte mt-4 max-w-2xl text-encre-2">{INTRO_PAGE}</p>
          <div className="mt-6 max-md:hidden">
            <Lien href={LIEN_SIMULER} doubleBarre>
              Simuler ma pièce
            </Lien>
          </div>
          {/* Mission 22 (partie B) : le film « Comment ça marche » (30 s) sous le titre, au clic ; son affiche est l'image
              prioritaire de la page (le LCP), la première étape passe en `immediat`. */}
          <Video id="commentCaMarche" mode="clic" priorite tailles={TAILLES_VIDEO_LARGE} className="mt-8 md:mt-10" />
        </div>
      </section>

      {/* ── 2. Les quatre étapes, la preuve de finition, les garanties, le bouton principal ── */}
      <CommentOnTravaille id="comment-ca-marche" titre="De la photo à la pose" note={NOTE_ETAPES} depuis={DEPUIS} />

      {/* ── 3. Le déroulé complet et ses délais ── */}
      <Section id="deroule" large differee titre={TITRE_DEROULE} intro={INTRO_DEROULE}>
        <ol className="border-b border-trait">
          {DEROULE.map((e) => (
            <li key={e.titre} className="grid gap-x-12 gap-y-4 border-t border-trait py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
              <div>
                <h3 className="titre-3 text-encre">{e.titre}</h3>
                <p className="intertitre mt-0.5 text-encre-2">{e.quand}</p>
                <p className="texte-2 mt-2 max-w-xl">{e.texte}</p>
              </div>
              {e.photo ? <Photo nom={e.photo} alt={altPhoto(e.photo)} ratio="3 / 2" tailles={TAILLES_DEROULE} etiquette="Ambiance" className="rounded-[var(--rayon-md)]" /> : null}
            </li>
          ))}
        </ol>
      </Section>

      {/* ── 4. Ce qui reste en place, ce que vous préparez ── */}
      <Section id="en-place" large differee titre={TITRE_EN_PLACE}>
        <div className="grid gap-10 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-12">
          <dl className="grid gap-x-8 sm:grid-cols-2">
            {RESTE_EN_PLACE.map((r) => (
              <div key={r.titre} className="border-t border-trait py-4">
                <dt className="text-[17px] font-semibold text-encre">{r.titre}</dt>
                <dd className="texte-2 mt-1">{r.texte}</dd>
              </div>
            ))}
          </dl>
          <div className="border-t border-trait pt-4">
            <h3 className="text-[17px] font-semibold text-encre">Ce que vous préparez</h3>
            <ul className="texte-2 mt-2 list-disc space-y-1 pl-5">
              {A_PREPARER.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="texte-2 mt-3">Le reste, on s&apos;en occupe.</p>
          </div>
        </div>
      </Section>

      {/* ── 5. L'entretien ── */}
      <Section id="entretien" large differee titre={TITRE_ENTRETIEN}>
        <dl className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {ENTRETIEN.map((g) => (
            <div key={g.titre} className="border-t border-trait py-4">
              <dt className="text-[17px] font-semibold text-encre">{g.titre}</dt>
              <dd className="texte-2 mt-1">{g.texte}</dd>
            </div>
          ))}
        </dl>
        {GUIDE ? (
          <p className="mt-4">
            <Link href={`/blog/${GUIDE.slug}`} className="inline-flex min-h-[44px] items-center text-[15px] font-medium text-encre underline underline-offset-4 hover:text-encre-2">
              Le guide de l&apos;entretien
            </Link>
          </p>
        ) : null}
      </Section>

      {/* ── 6. Le prix ── */}
      <Section id="prix" large differee titre={TITRE_PRIX} intro={PRIX_EXPLICATION}>
        <div className="grid gap-8 md:grid-cols-2 md:gap-12">
          <div className="sur-surface rounded-[var(--rayon-md)] bg-fond-2 p-5 md:p-8">
            <p className="text-[15px] text-encre-2">Estimation pour une cuisine complète</p>
            <p className="titre-2 mt-1 text-encre">{ESTIMATIONS.cuisine}</p>
            <p className="texte-2 mt-3">Façades, plan de travail et crédence, fourni et posé. {PRIX_REPERES}</p>
            <div className="mt-6">
              <Lien href={LIEN_SIMULER} variante="clair">
                Estimer sur ma photo
              </Lien>
            </div>
          </div>
          <div className="texte-2 space-y-4 md:self-center">
            <p>Le prix exact, c&apos;est votre devis : nous mesurons chaque surface et chacune a sa ligne.</p>
            <p>{PRIX_COMPRIS}</p>
            <p>{PRIX_CONDITIONS}</p>
          </div>
        </div>
      </Section>

      {/* ── 7. Vos questions : les objections, puis la FAQ générale (repliée) ── */}
      <Section id="objections" large differee titre="Vos questions">
        <dl className="max-w-3xl border-t border-trait">
          {OBJECTIONS.map((o) => (
            <div key={o.sujet} className="border-b border-trait py-5">
              <dt className="text-[17px] font-semibold text-encre">{o.q}</dt>
              <dd className="texte-2 mt-1">{o.a}</dd>
            </div>
          ))}
        </dl>
        <div id="faq" className="mt-12 max-w-3xl scroll-mt-20">
          <h3 className="titre-3 mb-4 text-encre">Questions fréquentes</h3>
          <QuestionsPrestation faq={FAQ_RESTANTE} />
        </div>
      </Section>

      {/* ── 8. Quand rénover ? ── */}
      <Section id="quand-renover" large differee>
        <div className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:gap-12">
          <Photo nom="usure-detail" alt={altPhoto("usure-detail")} ratio="3 / 2" tailles="(min-width: 768px) 500px, calc(100vw - 40px)" etiquette="Ambiance" className="rounded-[var(--rayon-md)]" />
          <div>
            <h2 className="titre-2 text-encre">{TITRE_QUAND_RENOVER}</h2>
            <p className="texte-2 mt-3">{QUAND_RENOVER_OUI}</p>
            <ul className="texte-2 mt-2 list-disc space-y-1 pl-5">
              {SIGNES_RENOVER.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <p className="texte-2 mt-4">{QUAND_RENOVER_NON}</p>
          </div>
        </div>
      </Section>

      {/* ── 9. Le devis en ligne (textes de l'ancienne /devis) ── */}
      <Section large differee id="devis" titre={TITRE_DEVIS_EN_LIGNE} intro={INTRO_DEVIS_EN_LIGNE}>
        <EtapesPrestation etapes={ETAPES_DEVIS_EN_LIGNE} />
        <CartesAtouts atouts={AVANTAGES_DEVIS_EN_LIGNE} className="mt-10" />
        <div className="mt-8">
          <Lien href="/contact" variante="clair">
            {LIEN_DEVIS_EN_LIGNE}
          </Lien>
        </div>
      </Section>

      {/* ── 10. Pour aller plus loin : les guides, les vitrages ── */}
      <Section id="guides" large differee titre="Pour aller plus loin" intro={INTRO_GUIDES}>
        <ul className="max-w-3xl border-t border-trait">
          {articles.map((article) => (
            <li key={article.slug} className="border-b border-trait">
              <Link href={`/blog/${article.slug}`} className="flex min-h-[56px] flex-col justify-center py-3 transition-colors duration-[var(--duree-courte)] hover:text-encre-2">
                <span className="text-[17px] font-medium text-encre">{article.title}</span>
                <span className="text-[14px] text-encre-2">
                  {article.category} · {article.readTime} de lecture
                </span>
              </Link>
            </li>
          ))}
          <li className="border-b border-trait">
            <Link href="/prestations/vitrages" className="flex min-h-[56px] flex-col justify-center py-3 transition-colors duration-[var(--duree-courte)] hover:text-encre-2">
              <span className="text-[17px] font-medium text-encre">Films pour vitrages</span>
              <span className="text-[14px] text-encre-2">Intimité, décoration, protection solaire</span>
            </Link>
          </li>
        </ul>
      </Section>

      {/* ── 11. Dernier appel, en encre ── */}
      <Section id="dernier-appel" large differee ton="encre" titre="Voyez votre pièce transformée avant de décider" intro="Une photo suffit. Le rendu est gratuit : nous demandons vos coordonnées pour vous l'envoyer et préparer votre devis.">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Lien href={LIEN_SIMULER}>Simuler ma pièce</Lien>
          <FormulaireRappel depuis={DEPUIS} variante="sur-encre" />
        </div>
      </Section>
    </div>
  );
}
