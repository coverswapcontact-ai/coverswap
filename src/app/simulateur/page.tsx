import type { Metadata, Viewport } from "next";
import Breadcrumb from "@/components/Breadcrumb";
import { FAQSchema, HowToSchema, VideoSchema } from "@/components/JsonLd";
import { FAQ_SIMULATEUR } from "@/data/faq";
import { exemplesSimulateur } from "@/lib/exemples-simulateur";
import { sourcesPhoto } from "@/lib/images-preparees";
import { metadonneesPage } from "@/lib/metadonnees";
import { DELAI_RENDU, DELAI_REPONSE, NB_REFERENCES } from "@/lib/offre";
import { chargerZonesSimulateur, zonesMaxEnLettres } from "@/lib/simulateur/zones";
import { chargerTarifs } from "@/lib/tarifs-site";
import { LIBELLES_VIDEO, VIDEOS } from "@/lib/videos";
import { MOTS_CLES_DEVIS_EN_LIGNE } from "../comment-ca-marche/devis-en-ligne";
import Simulateur from "./_components/Simulateur";

/**
 * Mission 16 (partie 4) : /devis est redirigée ici (301) ; son vocabulaire (« devis covering en ligne, gratuit, sans
 * engagement ») passe dans la description et les mots-clés. Ses textes entiers sont sur /comment-ca-marche.
 * Partie 5 : métadonnées par `metadonneesPage` (Open Graph propre, description de 160 caractères au plus) ; la page dit
 * que le prénom et le téléphone sont demandés avant le résultat (étape 4 du HowTo, FAQ).
 * Mission 22 (partie B) : la démo du simulateur au clic, sous la première étape ; son affiche est résolue ici
 * (`sourcesPhoto` : le simulateur n'emporte pas le manifeste) et le `VideoObject` posé ici.
 * Site 4.0 (lot 4) : le simulateur porte son propre en-tête (retour, étape) et occupe toute la largeur ; le fil d'Ariane,
 * « Comment ça marche » et les questions restent dans la page, et s'effacent dès l'étape 2 (`data-en-cours`).
 */
const DESCRIPTION_SIMULATEUR = `Votre pièce avec une matière Cover Styl', sur votre photo, en ${DELAI_RENDU}. Puis un devis covering en ligne, gratuit et sans engagement, ${DELAI_REPONSE}.`;

export const metadata: Metadata = {
  ...metadonneesPage({ titre: "Simulateur de covering sur votre photo, gratuit | CoverSwap", description: DESCRIPTION_SIMULATEUR, chemin: "/simulateur" }),
  keywords: `simulateur covering, simulation covering cuisine, ${MOTS_CLES_DEVIS_EN_LIGNE}`,
};

/** Mission 15 : la page couvre la zone sûre de l'iPhone (bouton collé en bas, feuilles). La couleur de la barre vient du gabarit (mission 16 : une seule source). */
export const viewport: Viewport = { viewportFit: "cover" };

/** Les quatre étapes du HowTo et de « Comment ça marche » ; la limite de zones est celle du CRM. */
const etapesDe = (zonesMax: number) => [
  { titre: "Choisir la pièce", texte: "Cuisine, salle de bain, meubles, murs ou local professionnel : la vôtre, ou une pièce d'exemple qui lui ressemble." },
  { titre: "Photographier", texte: "Une photo de face, bien éclairée, toute la zone visible. Téléphone ou ordinateur, HEIC compris." },
  { titre: "Choisir les teintes", texte: `Jusqu'à ${zonesMaxEnLettres(zonesMax)} zones, et pour chacune une teinte parmi ${NB_REFERENCES} références Cover Styl'.` },
  { titre: "Voir le résultat", texte: `Laissez votre prénom et votre téléphone : le résultat s'affiche en avant / après en ${DELAI_RENDU}, avec une estimation du prix. Vous pouvez quitter la page, la simulation continue. C'est gratuit.` },
];

export default async function PageSimulateur() {
  // Mission 16 (partie 4) : les tarifs publics du CRM pour l'estimation après le rendu (une heure en cache ; null → fourchettes).
  const [zones, tarifs] = await Promise.all([chargerZonesSimulateur(), chargerTarifs()]);
  const ETAPES = etapesDe(zones.zonesMax);
  // Les pièces d'exemple de la première étape, seulement pour les pièces que le simulateur publie.
  const exemples = exemplesSimulateur({ pieces: zones.pieces.map((p) => p.id) });
  const demo = { video: VIDEOS.demoSimulateur, affiche: sourcesPhoto(VIDEOS.demoSimulateur.affiche), libelle: LIBELLES_VIDEO.demoSimulateur };
  return (
    <div data-theme="simulation" data-page="simulateur" className="group/page min-h-[100dvh] bg-fond text-encre">
      <HowToSchema name="Simuler un covering sur sa propre photo" description="Quatre étapes, gratuites : votre prénom et votre téléphone servent à préparer votre devis et à vous rappeler." etapes={ETAPES} dureeTotale="PT3M" />
      <FAQSchema faqs={FAQ_SIMULATEUR} />
      <VideoSchema video={VIDEOS.demoSimulateur} />
      <h1 className="sr-only">Simulateur de covering sur votre photo</h1>
      <Simulateur zones={zones} tarifs={tarifs} exemples={exemples} demo={demo} />
      <div className="mx-auto w-full max-w-5xl px-5 pb-16 group-has-[[data-en-cours]]/page:hidden">
        {/* Site 3.0 (lot F4) : le fil d'Ariane, visible et balisé, sous l'outil — le premier écran reste au simulateur. */}
        <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Simulateur", href: "/simulateur" }]} className="mt-16 mb-0" />
        <section className="mt-4 max-w-2xl border-t border-trait pt-10">
          <h2 className="titre-3">Comment ça marche</h2>
          <ol className="mt-5 space-y-4">
            {ETAPES.map((e, i) => (
              <li key={e.titre} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-fond-2 text-[15px] font-semibold text-encre">{i + 1}</span>
                <div>
                  <p className="text-[16px] font-semibold text-encre">{e.titre}</p>
                  <p className="text-[14.5px] leading-relaxed text-encre-2">{e.texte}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="mt-12 max-w-2xl">
          <h2 className="titre-3">Questions sur le simulateur</h2>
          <div className="mt-5 space-y-2.5">
            {FAQ_SIMULATEUR.map((f) => (
              <details key={f.q} className="group sur-surface rounded-[var(--rayon-md)] bg-fond-2 p-4">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold text-encre">
                  {f.q}
                  <span aria-hidden className="text-2xl leading-none text-encre-2 transition-transform duration-[var(--duree-courte)] group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-[14.5px] leading-relaxed text-encre-2">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
