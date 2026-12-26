import type { Metadata } from "next";
import Link from "@/components/LienSite";
import { CommentOnTravaille } from "@/components/accueil/CommentOnTravaille";
import { AppelFinal } from "@/components/AppelFinal";
import { Video } from "@/components/base/Video";
import { CartesAtouts, EtapesPrestation, QuestionsPrestation } from "@/components/BlocsPrestation";
import { FAQSchema } from "@/components/JsonLd";
import { OuverturePage, TAILLES_MEDIA } from "@/components/OuverturePage";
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
 * « Comment ça marche » (mission 16, partie 5 ; site 4.0, lot 6) : la page qui RASSURE — le procédé, les délais, ce qui
 * reste en place, l'entretien, le prix, les questions —, et une seule action, « Simuler ma pièce »
 * (`depuis=comment-ca-marche`), à l'ouverture (dès 768 px : la barre du bas la porte au téléphone) et au dernier appel.
 *  1. Ouverture : le titre, une phrase, le film de 30 s derrière une photo de pose (`etape-pose`, l'image prioritaire) ;
 *  2. `#comment-ca-marche` : les quatre étapes (`CommentOnTravaille`), qui défilent au doigt, et la finition de près ;
 *  3. `#deroule` : le déroulé complet et ses délais ;
 *  4. `#en-place` : ce qui reste en place, ce que vous préparez ;
 *  5. `#entretien` : quatre gestes et le guide ;
 *  6. `#prix` (« Quel budget ? », la tuile de l'accueil y mène) : ce qui fait varier le prix, ce qui est compris, une
 *     estimation pour une cuisine complète, le lien vers l'estimation sur photo ;
 *  7. `#objections` puis `#faq` : toutes les questions repliées, les objections d'abord ; UN balisage `FAQPage` pour
 *     les deux (`QUESTIONS_BALISEES`) ;
 *  8. `#quand-renover` : l'encart « Quand rénover ? » (`usure-detail`) ;
 *  9. `#devis` : le devis en ligne (textes de l'ancienne /devis, partie 4) ;
 * 10. `#guides` : les guides `/blog/<slug>` (hors menu ; l'index /blog est redirigé ici) et les films pour vitrages ;
 * 11. le dernier appel (`AppelFinal`).
 * Composant serveur (le rappel et le film sont clients).
 */

const CHEMIN = "/comment-ca-marche";
const DEPUIS = "comment-ca-marche";
const LIEN_SIMULER = lienSimuler({ depuis: DEPUIS });

export const metadata: Metadata = {
  ...metadonneesPage({ titre: TITRE_PAGE, description: DESCRIPTION_PAGE, chemin: CHEMIN }),
  keywords: `${MOTS_CLES_DEVIS_EN_LIGNE}, ${MOTS_CLES_GUIDES}`,
};

const ALT_USURE = PHOTOS_UTILES.find((p) => p.image === "usure-detail")?.alt ?? "";
const GUIDE = articles.find((a) => a.slug === GUIDE_ENTRETIEN);
const LIENS_GUIDES = [...articles.map((a) => ({ href: `/blog/${a.slug}`, titre: a.title })), { href: "/prestations/vitrages", titre: "Films pour vitrages : intimité, décoration, protection solaire" }];

export default function PageCommentCaMarche() {
  return (
    <div>
      <FAQSchema faqs={QUESTIONS_BALISEES} />

      <OuverturePage
        fil={[{ label: "Accueil", href: "/" }, { label: "Comment ça marche", href: CHEMIN }]}
        titre="Comment ça marche"
        intro={INTRO_PAGE}
        action={{ href: LIEN_SIMULER, libelle: "Simuler ma pièce", depuis: DEPUIS }}
        media={<Video id="commentCaMarche" mode="clic" image="etape-pose" priorite tailles={TAILLES_MEDIA} />}
      />

      <CommentOnTravaille id="comment-ca-marche" titre="De la photo à la pose" note={NOTE_ETAPES} />

      <Section id="deroule" large differee titre={TITRE_DEROULE} intro={INTRO_DEROULE}>
        <ol className="grid gap-x-8 gap-y-6 md:grid-cols-2 md:gap-y-10 lg:grid-cols-3">
          {DEROULE.map((e) => (
            <li key={e.titre}>
              <h3 className="titre-3 text-encre">{e.titre}</h3>
              <p className="intertitre text-encre-2">{e.quand}</p>
              <p className="texte-2 mt-1">{e.texte}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="en-place" large differee titre={TITRE_EN_PLACE}>
        <div className="grid gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-12">
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {RESTE_EN_PLACE.map((r) => (
              <div key={r.titre}>
                <dt className="text-[17px] leading-snug font-semibold text-encre">{r.titre}</dt>
                <dd className="texte-2 mt-1">{r.texte}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h3 className="titre-3 text-encre">Ce que vous préparez</h3>
            <ul className="texte-2 mt-2 list-disc space-y-1 pl-5">
              {A_PREPARER.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="texte-2 mt-3">Le reste, on s&apos;en occupe.</p>
          </div>
        </div>
      </Section>

      <Section id="entretien" large differee titre={TITRE_ENTRETIEN}>
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {ENTRETIEN.map((g) => (
            <div key={g.titre}>
              <dt className="text-[17px] leading-snug font-semibold text-encre">{g.titre}</dt>
              <dd className="texte-2 mt-1">{g.texte}</dd>
            </div>
          ))}
        </dl>
        {GUIDE ? (
          <Link href={`/blog/${GUIDE.slug}`} className="mt-3 inline-flex min-h-[44px] items-center text-[16px] font-semibold text-encre underline underline-offset-4">
            Le guide de l&apos;entretien
          </Link>
        ) : null}
      </Section>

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

      {/* Repliées, comme partout sur le site : les objections, puis la FAQ générale. */}
      <Section id="objections" differee titre="Vos questions">
        <QuestionsPrestation faq={OBJECTIONS} />
        <div id="faq" className="mt-10 scroll-mt-20">
          <h3 className="titre-3 mb-3 text-encre">Questions fréquentes</h3>
          <QuestionsPrestation faq={FAQ_RESTANTE} />
        </div>
      </Section>

      <Section id="quand-renover" large differee>
        <div className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:gap-12">
          <Photo nom="usure-detail" alt={ALT_USURE} ratio="3 / 2" tailles="(min-width: 768px) 500px, calc(100vw - 40px)" etiquette="Ambiance" className="rounded-[var(--rayon-md)]" />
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

      <Section large differee id="devis" titre={TITRE_DEVIS_EN_LIGNE} intro={INTRO_DEVIS_EN_LIGNE}>
        <EtapesPrestation etapes={ETAPES_DEVIS_EN_LIGNE} />
        <CartesAtouts atouts={AVANTAGES_DEVIS_EN_LIGNE} className="mt-10" />
        <div className="mt-8">
          <Lien href="/contact" variante="clair">
            {LIEN_DEVIS_EN_LIGNE}
          </Lien>
        </div>
      </Section>

      <Section id="guides" large differee titre="Pour aller plus loin" intro={INTRO_GUIDES}>
        <ul className="grid gap-x-8 border-b border-trait md:grid-cols-2 md:border-b-0">
          {LIENS_GUIDES.map((l) => (
            <li key={l.href} className="border-t border-trait">
              <Link href={l.href} className="flex min-h-[56px] items-center py-3 text-[17px] leading-snug font-medium text-encre underline-offset-4 hover:underline">
                {l.titre}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <AppelFinal titre="Voyez votre pièce transformée avant de décider" intro="Une photo suffit. Le rendu est gratuit : nous demandons vos coordonnées pour vous l'envoyer et préparer votre devis." href={LIEN_SIMULER} libelle="Simuler ma pièce" depuis={DEPUIS} />
    </div>
  );
}
