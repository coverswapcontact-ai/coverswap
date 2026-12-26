"use client";

import { useState } from "react";
import { PICTOS_ELEMENTS, Picto } from "@/components/espace/Illustrations";
import { Bouton, TEINTE_PRINCIPALE } from "@/components/simulation/Bouton";
import { BoutonVideo } from "@/components/simulation/BoutonVideo";
import { Etiquette } from "@/components/simulation/Etiquette";
import { ImagePreparee } from "@/components/simulation/ImagePreparee";
import type { ExempleSimulateur } from "@/lib/exemples-simulateur";
import type { SourcesPhoto } from "@/lib/images-preparees";
import { DELAI_RENDU } from "@/lib/offre-legere";
import { ELEMENTS, type IdElement } from "@/lib/simulateur/elements";
import type { ExempleCharge } from "@/lib/simulateur/photo";
import { getProject, pictoDeLaPiece } from "@/lib/simulateur/projets";
import { questionPiece, textesPiece } from "@/lib/simulateur/textes-piece";
import type { ZonesSimulateur } from "@/lib/simulateur/zones";
import type { VideoSite } from "@/lib/videos";
import { BarreAction, EnteteEtape } from "./Cadre";
import { useExemple } from "./useExemple";

export type DemoSimulateur = { video: VideoSite; affiche: SourcesPhoto | null; libelle: string };
/** Un parcours déjà commencé sur cet appareil : on propose de le reprendre, sans rien écraser. */
export type Reprise = { titre: string; photo: string | null; bouton: string; onReprendre: () => void; onRecommencer: () => void };

const NB_VISIBLES = 6;
/** Les trois premières tuiles sont dans le premier écran d'un téléphone. */
const IMMEDIATES = 3;
const ENTREE = "sr-only";

type Props = {
  zones: ZonesSimulateur;
  projet: string;
  /** L'élément précis touché (« Plan de travail »), pour la question et la tuile choisie. */
  element: IdElement | null;
  onChoisirPiece: (projet: string, element?: IdElement) => void;
  onPhoto: (fichier: File, exemple?: ExempleCharge) => void;
  occupe: boolean;
  erreur: string | null;
  exemples: readonly ExempleSimulateur[];
  reprise: Reprise | null;
  demo?: DemoSimulateur;
};

/**
 * Étape 1 sur 2 (site 4.0, lot 4) : « Quelle cuisine voulez-vous voir refaite ? ». La sienne, en une photo prise ou
 * choisie (glissée, sur ordinateur) ; ou une cuisine d'exemple, chargée seulement quand on continue. Dessous, les tuiles
 * de « Par où commencer » : une autre pièce ou un élément précis changent la question et les exemples, sans changer
 * d'écran. Une seule action rouge à la fois : le rond « + », le bouton de reprise, ou « Continuer avec… ».
 */
export function EcranPiece({ zones, projet, element, onChoisirPiece, onPhoto, occupe, erreur, exemples, reprise, demo }: Props) {
  const [modele, setModele] = useState<string | null>(null);
  const [tous, setTous] = useState(false);
  const [survol, setSurvol] = useState(false);
  const chargement = useExemple(onPhoto);
  const textes = textesPiece(projet);
  // « voulez-vous » ne se coupe pas à son trait d'union.
  const [avant, apres] = questionPiece(projet, element).split("voulez-vous");
  const modeles = exemples.filter((e) => e.piece === projet);
  const choisi = modeles.find((e) => e.id === modele) ?? null;
  const elements = ELEMENTS.filter((e) => zones.pieces.some((p) => p.id === e.piece));
  const enPreparation = occupe || !!chargement.charge;

  const prendre = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fichier = e.target.files?.[0];
    if (fichier) onPhoto(fichier);
    e.target.value = "";
  };
  const autrePiece = (id: string, precis?: IdElement) => {
    setModele(null);
    setTous(false);
    onChoisirPiece(id, precis);
  };
  const tuile = (cle: string, picto: string, libelle: string, choisie: boolean, onClick: () => void) => (
    <li key={cle}>
      <button type="button" aria-pressed={choisie} disabled={enPreparation} onClick={onClick} className={`flex h-full min-h-[44px] w-full flex-col items-center gap-1.5 rounded-[var(--rayon-md)] bg-fond-2 px-1 pt-2 pb-2.5 text-center transition-colors duration-[var(--duree-courte)] hover:bg-trait ${choisie ? "outline-3 outline-offset-2 outline-encre" : ""}`}>
        <Picto nom={picto} className="h-16 w-16" />
        <span className="text-[14px] leading-tight font-medium text-encre">{libelle}</span>
      </button>
    </li>
  );

  return (
    <section aria-labelledby="etape-piece" className="mx-auto w-full max-w-5xl px-5">
      <EnteteEtape etape={1} />

      <h2 id="etape-piece" tabIndex={-1} data-titre-etape="" className="titre-2 mt-6 outline-none max-sm:min-h-[2.24em]">
        {avant}
        <span className="whitespace-nowrap">voulez-vous</span>
        {apres}
      </h2>
      <p className="texte-2 mt-2">Vous choisissez ensuite une teinte. C&apos;est gratuit, le résultat arrive en <span className="whitespace-nowrap">{DELAI_RENDU}</span>.</p>

      {reprise ? (
        <div className="sur-surface mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[var(--rayon-md)] bg-fond-2 p-3">
          {reprise.photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- photo en mémoire sur cet appareil
            <img src={reprise.photo} alt="" className="h-16 w-20 shrink-0 rounded-[var(--rayon-sm)] object-cover" />
          ) : null}
          <p className="min-w-0 flex-1 text-[16px] font-semibold text-encre">{reprise.titre}</p>
          <div className="flex w-full shrink-0 items-center gap-4 sm:w-auto">
            <Bouton variante={choisi ? "clair" : "principal"} onClick={reprise.onReprendre}>
              {reprise.bouton}
            </Bouton>
            <Bouton variante="discret" onClick={reprise.onRecommencer}>
              Recommencer
            </Bouton>
          </div>
        </div>
      ) : null}

      {erreur || chargement.erreur ? (
        <p role="alert" className="mt-5 rounded-[var(--rayon-sm)] bg-alerte-fond px-4 py-3 text-[15px] leading-relaxed text-alerte-texte">
          {erreur ?? chargement.erreur}
        </p>
      ) : null}

      <div className="mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-start lg:gap-10">
        <div
          aria-busy={occupe}
          className={`ton-encre rounded-[var(--rayon-md)] p-[18px] lg:flex lg:flex-col lg:self-stretch lg:p-7 text-fond transition-colors duration-[var(--duree-courte)] ${survol ? "bg-encre-survol" : "bg-encre"}`}
          onDragOver={(e) => {
            e.preventDefault();
            setSurvol(true);
          }}
          onDragLeave={() => setSurvol(false)}
          onDrop={(e) => {
            e.preventDefault();
            setSurvol(false);
            const fichier = e.dataTransfer.files?.[0];
            if (fichier && !enPreparation) onPhoto(fichier);
          }}
        >
          {/* Sur ordinateur la carte est haute : le libellé la remplit, un clic n'importe où dedans ouvre le choix. */}
          <label className="flex min-h-12 cursor-pointer items-center gap-4 lg:flex-1 lg:flex-col lg:justify-center lg:text-center rounded-[var(--rayon-sm)] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-fond">
            <span aria-hidden className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${choisi || reprise ? "bg-fond text-encre" : TEINTE_PRINCIPALE}`}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
            <span>
              <span className="block text-[19px] leading-tight font-bold">{textes.mienne}</span>
              <span className="mt-0.5 block text-[15px] text-sur-encre-2">{occupe ? "Préparation de la photo…" : "Prendre ou choisir une photo"}</span>
            </span>
            <input type="file" accept="image/*,.heic,.heif" className={ENTREE} disabled={enPreparation} onChange={prendre} />
          </label>
          {/* Un téléphone Android n'offre pas toujours l'appareil photo dans le choix d'un fichier : cette ligne l'ouvre tout droit. */}
          <label className="mt-3 hidden min-h-12 cursor-pointer items-center justify-center rounded-[var(--rayon-sm)] bg-fond/12 px-4 text-[16px] font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-fond pointer-coarse:flex">
            Ouvrir l&apos;appareil photo
            <input type="file" accept="image/*" capture="environment" className={ENTREE} disabled={enPreparation} onChange={prendre} />
          </label>
          <p className="mt-3 text-[14.5px] leading-snug text-sur-encre-2 lg:text-center">
            {getProject(projet).uploadTip}.<span className="hidden pointer-fine:inline"> Vous pouvez aussi la glisser ici.</span>
          </p>
        </div>

        {modeles.length > 0 ? (
          <div className="mt-7 lg:mt-0">
            <h3 id="etape-modeles" className="titre-3">
              {textes.ressemble}
            </h3>
            <ul aria-labelledby="etape-modeles" className="mt-3 grid grid-cols-3 gap-x-2.5 gap-y-4 sm:gap-x-4">
              {(tous ? modeles : modeles.slice(0, NB_VISIBLES)).map((m, i) => (
                <li key={m.id}>
                  <button type="button" aria-pressed={m.id === modele} disabled={enPreparation} onClick={() => setModele(m.id === modele ? null : m.id)} className="block w-full rounded-[var(--rayon-sm)] text-left">
                    <span className={`relative block h-[104px] overflow-hidden rounded-[var(--rayon-sm)] bg-fond-2 sm:h-[140px] ${m.id === modele ? "outline-3 outline-offset-3 outline-encre" : ""}`}>
                      <ImagePreparee sources={m.avant} tailles="(min-width: 1024px) 180px, (min-width: 640px) 30vw, 110px" alt="" loading={i < IMMEDIATES ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover" />
                      <Etiquette muette className="absolute bottom-1.5 left-1.5">
                        Ambiance
                      </Etiquette>
                    </span>
                    <span className={`mt-2 block text-[14.5px] leading-tight text-encre ${m.id === modele ? "font-bold" : "font-medium"}`}>{m.libelle}</span>
                  </button>
                </li>
              ))}
            </ul>
            {modeles.length > NB_VISIBLES && !tous ? (
              <button type="button" onClick={() => setTous(true)} className="mt-2 inline-flex min-h-[44px] items-center text-[15px] font-semibold text-encre underline underline-offset-4">
                {textes.autres}
              </button>
            ) : null}
            <p className="mt-2 text-[14.5px] text-encre-2">{textes.note}</p>
          </div>
        ) : null}
      </div>

      <h3 id="etape-autre-piece" className="titre-3 mt-10">
        Une autre pièce ?
      </h3>
      <ul aria-labelledby="etape-autre-piece" className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
        {zones.pieces.map((p) => tuile(p.id, pictoDeLaPiece(p.id), p.libelle, p.id === projet && !element, () => autrePiece(p.id)))}
      </ul>
      <h3 id="etape-element" className="titre-3 mt-8">
        Ou un élément précis
      </h3>
      <ul aria-labelledby="etape-element" className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {elements.map((e) => tuile(e.id, PICTOS_ELEMENTS[e.id], e.libelle, e.id === element, () => autrePiece(e.piece, e.id)))}
      </ul>
      {demo ? (
        <div className="mt-6">
          <BoutonVideo video={demo.video} affiche={demo.affiche?.src ?? ""} libelle={demo.libelle} variante="lien" />
        </div>
      ) : null}

      {choisi ? (
        <BarreAction>
          <div className="mx-auto lg:max-w-md">
            <Bouton plein occupe={enPreparation} libelleOccupe="Un instant…" onClick={() => void chargement.essayer(choisi)}>
              {`Continuer avec « ${choisi.libelle} »`}
            </Bouton>
          </div>
        </BarreAction>
      ) : null}
    </section>
  );
}
