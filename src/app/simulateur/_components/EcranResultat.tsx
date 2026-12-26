"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { classesPuce, Puce } from "@/components/base/Puce";
import { AvantApres } from "@/components/simulation/AvantApres";
import { Bouton } from "@/components/simulation/Bouton";
import { Etiquette } from "@/components/simulation/Etiquette";
import { fichierDuRendu, partagerOuTelecharger, telechargerFichier } from "@/components/simulation/fichiers";
import { montantEstimation, type Estimation } from "@/lib/estimation";
import { creneauxProposes, type CreneauRappel } from "@/lib/rappel";
import type { RenduSimulateur, Selection } from "@/lib/simulateur/reprise";
import { titreResultat } from "@/lib/simulateur/textes-piece";
import { BarreAction, BoutonRond, CadreEtape } from "./Cadre";
import { CartelComposition } from "./CartelComposition";
import type { DemandeEnvoyee } from "./useDemande";

const PleinEcran = lazy(() => import("@/components/simulation/PleinEcran").then((m) => ({ default: m.PleinEcran })));

/**
 * Le résultat (site 4.0, lot 4) : l'avant / après en grand, le prix en gros avec son astérisque, un rappel en un geste, et
 * deux boutons collés en bas, « Autre teinte » et « Recevoir mon devis ». Le long formulaire n'est plus ici : la ville, le
 * code postal et l'e-mail sont demandés par la feuille du devis. Le reste (références, fichier, autres rendus) suit dessous.
 *
 * L'image garde son étiquette d'honnêteté : « Simulation » sur la photo du visiteur, « Ambiance · avant / après » sur une
 * pièce d'exemple, jamais « Simulation » pour celle-ci ; le texte de l'image, le fichier et le partage le disent aussi.
 * À l'arrivée, la photo se fond dans le résultat en une seconde (tout de suite si la personne préfère moins de mouvement).
 */
const DUREE_FONDU_MS = 1_000;

export function etiquetteDuRendu(rendu: Pick<RenduSimulateur, "exemple">): "Simulation" | "Ambiance · avant / après" {
  return rendu.exemple ? "Ambiance · avant / après" : "Simulation";
}

type Chargee = { travailId: string; ratio: string | null; phase: "fondu" | "curseur"; visible: boolean };

function precharger(url: string): Promise<string | null> {
  return new Promise((resoudre) => {
    const image = new Image();
    image.onload = () => resoudre(image.naturalWidth > 0 && image.naturalHeight > 0 ? `${image.naturalWidth} / ${image.naturalHeight}` : null);
    image.onerror = () => resoudre(null);
    image.src = url;
  });
}

type Props = {
  projet: string;
  rendu: RenduSimulateur;
  rendus: readonly RenduSimulateur[];
  photo: string | null;
  fondu: boolean;
  onFonduFini: () => void;
  onChoisirRendu: (travailId: string) => void;
  selections: Readonly<Record<string, Selection | null>>;
  estimation: Estimation;
  /** Le créneau touché part tout de suite (contact connu) ; sinon la feuille demande le prénom et le téléphone. */
  onRappel: (creneau: CreneauRappel) => void;
  rappelEnCours: boolean;
  rappel: DemandeEnvoyee | null;
  devis: DemandeEnvoyee | null;
  erreur: string | null;
  onAutreTeinte: () => void;
  onDevis: () => void;
  onEchantillons: () => void;
  onRecommencer: () => void;
  onRetour: () => void;
  /** Le widget anti-robot du rappel, monté au premier geste. */
  captcha: ReactNode;
  /** WhatsApp et le téléphone. */
  contact: ReactNode;
};

export default function EcranResultat({ projet, rendu, rendus, photo, fondu, onFonduFini, onChoisirRendu, selections, estimation, onRappel, rappelEnCours, rappel, devis, erreur, onAutreTeinte, onDevis, onEchantillons, onRecommencer, onRetour, captcha, contact }: Props) {
  const exemple = !!rendu.exemple;
  const titre = titreResultat(projet, rendu.references.map((r) => r.nom), exemple);
  const avant = rendu.urlAvant ?? photo;
  const etiquette = etiquetteDuRendu(rendu);
  const alt = exemple ? `Ambiance sur une pièce d'exemple : ${titre}` : `Simulation : ${titre}`;
  const altAvant = exemple ? "La pièce d'exemple avant les matières" : "Votre pièce aujourd'hui";
  // L'état ne vaut que pour le rendu qui l'a produit : un autre rendu affiché repart en « chargement » sans setState dans l'effet.
  const [chargee, setChargee] = useState<Chargee | null>(null);
  const [comparaison, setComparaison] = useState<string | null>(null);
  const [fichier, setFichier] = useState<"" | "envoi" | "erreur">("");
  const [pleinEcran, setPleinEcran] = useState(false);
  // Calculés une fois à l'affichage (l'écran n'est jamais rendu côté serveur).
  const [creneaux] = useState(() => creneauxProposes(new Date()));
  const courante = chargee && chargee.travailId === rendu.travailId ? chargee : null;
  const phase = courante?.phase ?? "chargement";
  const fonduRef = useRef(fondu);
  useEffect(() => {
    fonduRef.current = fondu;
  }, [fondu]);

  useEffect(() => {
    let actif = true;
    const travailId = rendu.travailId;
    const avecFondu = fonduRef.current;
    const reduit = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    void Promise.all([precharger(rendu.urlApres), avant ? precharger(avant) : Promise.resolve(null)]).then(([ratioApres, ratioAvant]) => {
      if (!actif) return;
      const ratio = ratioApres ?? ratioAvant;
      if (!avecFondu || reduit || !avant) {
        setChargee({ travailId, ratio, phase: "curseur", visible: true });
        if (avecFondu) onFonduFini();
        return;
      }
      setChargee({ travailId, ratio, phase: "fondu", visible: false });
      requestAnimationFrame(() => requestAnimationFrame(() => actif && setChargee((c) => (c && c.travailId === travailId ? { ...c, visible: true } : c))));
      window.setTimeout(() => {
        if (!actif) return;
        setChargee((c) => (c && c.travailId === travailId ? { ...c, phase: "curseur" } : c));
        onFonduFini();
      }, DUREE_FONDU_MS + 150);
    });
    return () => {
      actif = false;
    };
    // Une seule séquence par rendu affiché.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rendu.travailId]);

  const reserve = courante?.ratio ?? "3 / 2";
  const avecImage = rendus.filter((r) => r.urlApres);
  const autre = comparaison ? (avecImage.find((r) => r.travailId === comparaison) ?? null) : null;

  const avecLeFichier = async (faire: (f: File) => Promise<unknown> | void) => {
    setFichier("envoi");
    const f = await fichierDuRendu(rendu.urlApres, `coverswap-${exemple ? "ambiance" : "simulation"}-${rendu.travailId.slice(-6)}.jpg`);
    if (f) await faire(f);
    setFichier(f ? "" : "erreur");
  };
  const partager = () => void avecLeFichier((f) => partagerOuTelecharger(f, exemple ? { title: "Une ambiance CoverSwap", text: "Une pièce d'exemple habillée de films Cover Styl', avec CoverSwap." } : { title: "Ma simulation CoverSwap", text: `${titre} : une simulation CoverSwap.` }));

  return (
    <CadreEtape
      titre={titre}
      idTitre="etape-resultat"
      onRetour={onRetour}
      coin={
        <span className="flex items-center gap-2">
          <BoutonRond libelle="Voir en plein écran" onClick={() => setPleinEcran(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
            </svg>
          </BoutonRond>
          <BoutonRond libelle="Partager l'image" disabled={fichier === "envoi"} onClick={partager}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 15V4M8 7.5 12 3.5l4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" />
            </svg>
          </BoutonRond>
        </span>
      }
      image={
        <div className="relative [--cadre:390/430] [--rayon-md:0px] lg:[--cadre:var(--naturel)] lg:[--rayon-md:var(--rayon-lg)]" style={{ "--naturel": reserve } as React.CSSProperties}>
          {phase === "curseur" ? (
            <AvantApres apres={rendu.urlApres} avant={avant} alt={alt} altAvant={altAvant} ratio="var(--cadre)" sansOutils />
          ) : (
            <div className="relative w-full overflow-hidden rounded-[var(--rayon-md)] bg-fond-2" style={{ aspectRatio: "var(--cadre)" }} aria-busy={phase === "chargement"}>
              {avant ? (
                // eslint-disable-next-line @next/next/no-img-element -- photo du visiteur (mémoire locale ou servie par le CRM)
                <img src={avant} alt={altAvant} className="absolute inset-0 h-full w-full object-cover" draggable={false} referrerPolicy="no-referrer" />
              ) : null}
              {phase === "fondu" ? (
                // eslint-disable-next-line @next/next/no-img-element -- rendu servi par le CRM, non optimisé
                <img src={rendu.urlApres} alt={alt} draggable={false} referrerPolicy="no-referrer" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-out ${courante?.visible ? "opacity-100" : "opacity-0"}`} />
              ) : null}
              <span className="sr-only" role="status">
                {phase === "chargement" ? "Chargement du résultat" : exemple ? "L'ambiance apparaît" : "Votre simulation apparaît"}
              </span>
            </div>
          )}
          {/* Sous les boutons ronds, au-dessus des « Avant » et « Après » du curseur. */}
          <Etiquette className="pointer-events-none absolute top-[calc(5rem+env(safe-area-inset-top))] left-5 lg:top-20 lg:left-4">{etiquette}</Etiquette>
        </div>
      }
    >
      <p className="mt-3 text-[30px] leading-tight font-bold tracking-tight text-encre">{montantEstimation(estimation)}</p>
      <p className="mt-1.5 text-[15px] leading-snug text-encre-2">
        {estimation.type === "sur-devis" ? "Le prix exact, c'est votre devis, gratuit." : "* Une estimation, pas un prix, selon les surfaces et les quantités. Le prix exact, c'est votre devis, gratuit."}
      </p>

      <div className="mt-6" aria-live="polite">
        {rappel?.phraseRappel || devis?.phraseRappel ? (
          <div className="rounded-[var(--rayon-sm)] bg-succes-fond px-4 py-3 text-[16px] text-succes">
            <p className="font-semibold">{rappel?.phraseRappel ?? devis?.phraseRappel}</p>
            {rappel?.lienEspace ? (
              <a href={rappel.lienEspace} className="inline-flex min-h-[44px] items-center underline underline-offset-4">
                Ouvrir mon espace, votre résultat y est
              </a>
            ) : null}
          </div>
        ) : (
          <>
            <h3 className="intertitre">Lucas vous rappelle quand ?</h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {creneaux.map((c) => (
                <button key={c.code} type="button" disabled={rappelEnCours} onClick={() => onRappel(c.code)} className={`${classesPuce()} disabled:opacity-60`}>
                  {c.libelle}
                </button>
              ))}
            </div>
            {rappelEnCours ? <p className="mt-2 text-[15px] text-encre-2">Un instant…</p> : null}
          </>
        )}
        {erreur ? <p className="mt-2 text-[15px] text-alerte-texte">{erreur}</p> : null}
      </div>
      {captcha}

      <div className="mt-8 space-y-6 border-t border-trait pt-6 pb-6">
        <CartelComposition references={rendu.references} selections={selections} onEchantillons={devis ? undefined : onEchantillons} />
        <p className="text-[14px] leading-relaxed text-encre-2">
          {exemple ? "Image d'ambiance : une pièce d'exemple, générée par une intelligence artificielle avec vos matières. " : "Rendu indicatif produit par une intelligence artificielle. "}
          Les teintes exactes se valident sur échantillons avant la pose.
        </p>

        {avecImage.length > 1 ? (
          <div className="space-y-3">
            <h3 className="intertitre">Vos résultats</h3>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Vos résultats">
              {avecImage.map((r, i) => (
                <Puce key={r.travailId} choisie={r.travailId === rendu.travailId} onClick={() => onChoisirRendu(r.travailId)}>
                  {r.references[0]?.nom ?? `Résultat ${i + 1}`}
                </Puce>
              ))}
            </div>
            <label className="flex min-h-[44px] items-center gap-2 text-[15px] text-encre-2">
              Comparer avec
              <select value={comparaison ?? ""} onChange={(e) => setComparaison(e.target.value || null)} className="min-h-[44px] rounded-[var(--rayon-sm)] bg-fond-2 px-3 text-[16px] text-encre">
                <option value="">Aucun</option>
                {avecImage.map((r, i) =>
                  r.travailId === rendu.travailId ? null : (
                    <option key={r.travailId} value={r.travailId}>
                      {`${i + 1}. ${r.references[0]?.nom ?? "Résultat"}`}
                    </option>
                  )
                )}
              </select>
            </label>
            {autre ? (
              <div className="grid grid-cols-2 gap-2" aria-label="Deux résultats côte à côte">
                {[rendu, autre].map((r) => (
                  <figure key={r.travailId} className="overflow-hidden rounded-[var(--rayon-sm)] bg-fond-2">
                    <span className="relative block">
                      {/* eslint-disable-next-line @next/next/no-img-element -- rendu servi par le CRM */}
                      <img src={r.urlApres} alt={r.references.map((x) => x.nom).join(", ") || "Résultat"} className="block w-full object-cover" style={{ aspectRatio: reserve }} referrerPolicy="no-referrer" />
                      <Etiquette className="absolute top-1.5 left-1.5">{etiquetteDuRendu(r)}</Etiquette>
                    </span>
                    <figcaption className="px-2.5 py-2 text-[14px] text-encre-2">{r.references.map((x) => x.nom).join(", ") || "Matières non renseignées"}</figcaption>
                  </figure>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {fichier === "erreur" ? (
          <p role="alert" className="text-[15px] text-alerte-texte">
            L&apos;image n&apos;a pas pu être récupérée : réessayez dans un instant.
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <Bouton variante="discret" occupe={fichier === "envoi"} libelleOccupe="Préparation…" onClick={() => void avecLeFichier(telechargerFichier)}>
            Télécharger l&apos;image
          </Bouton>
          <Bouton variante="discret" onClick={onRecommencer}>
            Nouvelle simulation
          </Bouton>
        </div>
        {contact}
      </div>

      <BarreAction>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5 max-sm:[&_button]:px-3">
          <Bouton variante="clair" onClick={onAutreTeinte}>
            Autre teinte
          </Bouton>
          <Bouton plein onClick={onDevis}>
            {devis ? "Voir ma demande" : "Recevoir mon devis"}
          </Bouton>
        </div>
      </BarreAction>

      {pleinEcran ? (
        <Suspense fallback={null}>
          <PleinEcran ouvert modale onFermer={() => setPleinEcran(false)} apres={rendu.urlApres} avant={avant} alt={alt} libelle={exemple ? "L'ambiance en plein écran" : "Votre simulation en plein écran"} />
        </Suspense>
      ) : null}
    </CadreEtape>
  );
}
