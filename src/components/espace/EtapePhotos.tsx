"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { envoyerPhoto, ErreurEspace, famillesDe, MESSAGE_APERCU, motsDe, type Client, type Etat, type Prestations, type PrisePhoto } from "./api";
import { COTE_MAX_DOSSIER, reduirePhoto } from "@/lib/simulateur/photo";
import { mettreEnFile, photosEnFile, retirerDeLaFile, type PhotoEnFile } from "./file-photos";
import { IconeAppareil, IconeCoche, IconeGalerie, Picto, PICTOS_ELEMENTS, PICTOS_FAMILLES } from "./Illustrations";
import { Annonce, BoutonEspace, EnteteEtape, TitreBloc, cx } from "./ui";

/** Le pictogramme d'une prise de cuisine (le plan de travail pour la prise du plan, la cuisine sinon). */
const pictoDeLaPrise = (cadre: PrisePhoto["cadre"]) => (cadre === "plan" ? PICTOS_ELEMENTS["plan-de-travail"] : PICTOS_FAMILLES.CUISINE);

/**
 * Onglet Photos — le point de bascule. Un guide qui se lit en dix
 * secondes, l'appareil photo ou la galerie en un geste, chaque photo à l'écran
 * tout de suite avec sa progression. Réseau faible : réduite avant l'envoi ;
 * coupé : gardée dans le téléphone et renvoyée seule, même le lendemain.
 */

type EtatEnvoi = { cle: string; apercu: string; part: number; etat: "attente" | "envoi" | "echec" | "ok"; message?: string };

/** Sans famille connue : les prises qui valent pour tout (ni cuisine, ni salle de bain par défaut). */
const PRISES_GENERALES: PrisePhoto[] = [
  { titre: "Vue d'ensemble", aide: "Reculez : toute la pièce, ou tout le meuble, dans l'image" },
  { titre: "De face", aide: "Bien droit, portes fermées" },
  { titre: "Un détail", aide: "Une porte, une poignée ou un chant, de près" },
];

export function EtapePhotos({ etat, client, jeton, prestations, onEtat, onSuite }: { etat: Etat; client: Client; jeton: string; prestations?: Prestations; onEtat: (etat: Etat) => void; onSuite: () => void }) {
  const [envois, setEnvois] = useState<EtatEnvoi[]>([]);
  const [recu, setRecu] = useState(false);
  const [aperculu, setAperculu] = useState(false);
  // Retirer une photo : un geste évident sous la photo, une confirmation courte, un mot qui dit que c'est fait.
  const [aRetirer, setARetirer] = useState<string | null>(null);
  const [retrait, setRetrait] = useState(false);
  const [retire, setRetire] = useState<{ ton: "succes" | "erreur"; texte: string } | null>(null);
  const enCours = useRef(false);
  const camera = useRef<HTMLInputElement>(null);
  const galerie = useRef<HTMLInputElement>(null);
  const apercu = Boolean(client.apercu);
  // Une photo gardée hors ligne repart dans SON projet, pas dans celui ouvert au retour du réseau.
  const cleFile = etat.code ? `${jeton.split("-")[0]}~${etat.code}` : jeton;
  // Le guide et les mots suivent SA famille : une salle de bain ne se photographie pas comme une cuisine.
  const mots = motsDe(etat);
  const familles = famillesDe(etat)
    .map((id) => prestations?.familles.find((f) => f.id === id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));
  const cuisineSeule = familles.length === 1 && familles[0].id === "CUISINE";

  async function retirer(photoId: string) {
    setRetrait(true);
    setRetire(null);
    try {
      const { espace } = await client.envoyerJson<{ espace: Etat }>(`/photos/${photoId}/retrait`, "POST", {});
      onEtat(espace);
      setRetire({ ton: "succes", texte: "Photo retirée. Vous pouvez en déposer d'autres." });
    } catch (erreur) {
      setRetire({ ton: "erreur", texte: erreur instanceof Error ? erreur.message : "Photo non retirée : réessayez dans un instant." });
    } finally {
      setRetrait(false);
      setARetirer(null);
    }
  }

  const maj = (cle: string, modif: Partial<EtatEnvoi>) => setEnvois((liste) => liste.map((e) => (e.cle === cle ? { ...e, ...modif } : e)));

  /** Vide la file, une photo après l'autre ; ce qui échoue par manque de réseau reste pour plus tard. */
  const vider = useCallback(async () => {
    if (enCours.current || apercu) return;
    enCours.current = true;
    try {
      for (const photo of await photosEnFile(cleFile)) {
        maj(photo.cle, { etat: "envoi", part: 0, message: undefined });
        try {
          const resultat = await envoyerPhoto(client, photo.blob, photo.nom, (part) => maj(photo.cle, { part }));
          await retirerDeLaFile(photo.cle);
          maj(photo.cle, { etat: "ok", part: 1 });
          if (resultat.espace) onEtat(resultat.espace);
          setRecu(true);
        } catch (erreur) {
          const reseau = erreur instanceof ErreurEspace && (erreur.status === 0 || erreur.status >= 500 || erreur.status === 429);
          if (!reseau) {
            // Refusée pour de bon (format, poids) : on le dit, on ne la renvoie pas.
            await retirerDeLaFile(photo.cle);
            maj(photo.cle, { etat: "echec", message: erreur instanceof Error ? erreur.message : "Photo refusée." });
            continue;
          }
          // Pas de réseau : toutes celles qui restent attendent son retour (inutile d'essayer les suivantes).
          setEnvois((liste) => liste.map((e) => (e.etat === "ok" || (e.etat === "echec" && e.message) ? e : { ...e, etat: "echec", message: undefined })));
          break;
        }
      }
    } finally {
      enCours.current = false;
    }
  }, [apercu, client, cleFile, onEtat]);

  // Au retour sur la page : ce qui attendait dans le téléphone réapparaît et repart.
  useEffect(() => {
    let actif = true;
    void photosEnFile(cleFile).then((attente) => {
      if (!actif || attente.length === 0) return;
      setEnvois((liste) => [...liste, ...attente.filter((p) => !liste.some((e) => e.cle === p.cle)).map((p) => ({ cle: p.cle, apercu: URL.createObjectURL(p.blob), part: 0, etat: "attente" as const }))]);
      void vider();
    });
    const relancer = () => void vider();
    window.addEventListener("online", relancer);
    const minuterie = window.setInterval(relancer, 20_000);
    return () => {
      actif = false;
      window.removeEventListener("online", relancer);
      window.clearInterval(minuterie);
    };
  }, [cleFile, vider]);

  async function ajouter(fichiers: FileList | null) {
    if (!fichiers?.length || apercu) return;
    const liste = [...fichiers].slice(0, 12);
    for (const [i, fichier] of liste.entries()) {
      const cle = `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`;
      const apercuUrl = URL.createObjectURL(fichier);
      setEnvois((e) => [...e, { cle, apercu: apercuUrl, part: 0, etat: "attente" }]);
      const { blob, nom } = await reduirePhoto(fichier, { coteMax: COTE_MAX_DOSSIER });
      const enFile: PhotoEnFile = { cle, jeton: cleFile, blob, nom, ajouteeLe: Date.now() + i };
      await mettreEnFile(enFile);
    }
    if (camera.current) camera.current.value = "";
    if (galerie.current) galerie.current.value = "";
    void vider();
  }

  const recues = etat.photos.length;
  const attente = envois.filter((e) => e.etat !== "ok");
  const enAttenteDeReseau = attente.filter((e) => e.etat === "echec" && !e.message);
  const refusees = attente.filter((e) => e.etat === "echec" && e.message);

  return (
    <div className="space-y-6">
      <EnteteEtape
        titre={recues > 0 ? "Vos photos" : familles.length === 1 ? `Envoyez-nous quelques photos ${mots.de}` : "Envoyez-nous quelques photos de ce que vous voulez rénover"}
        phrase={recues > 0 ? `${recues > 1 ? `Vos ${recues} photos sont bien arrivées` : "Votre photo est bien arrivée"}. Vous pouvez en ajouter à tout moment, même plus tard.` : "Trois ou quatre photos suffisent. C'est sur elles que se font vos simulations, dans votre propre pièce."}
      />

      {recu || (recues > 0 && attente.length === 0 && envois.length > 0) ? (
        <div className="space-y-3">
          <Annonce ton="succes">
            <strong className="font-semibold">Merci, vos photos sont bien arrivées.</strong> Étape suivante&nbsp;: votre projet, en quelques gestes.
          </Annonce>
          {attente.length === 0 ? <BoutonEspace onClick={onSuite}>Continuer&nbsp;: mon projet</BoutonEspace> : null}
        </div>
      ) : null}

      <div className="space-y-2.5">
        <input ref={camera} type="file" accept="image/*" capture="environment" className="sr-only" id="prise-photo" onChange={(e) => void ajouter(e.target.files)} />
        <input ref={galerie} type="file" accept="image/*" multiple className="sr-only" id="choix-photos" onChange={(e) => void ajouter(e.target.files)} />
        {recues > 0 ? (
          <BoutonEspace variante="clair" onClick={() => (apercu ? setAperculu(true) : camera.current?.click())}>
            <IconeAppareil /> Prendre une autre photo
          </BoutonEspace>
        ) : (
          <BoutonEspace onClick={() => (apercu ? setAperculu(true) : camera.current?.click())}>
            <IconeAppareil /> Prendre une photo
          </BoutonEspace>
        )}
        <BoutonEspace variante="clair" onClick={() => (apercu ? setAperculu(true) : galerie.current?.click())}>
          <IconeGalerie /> Choisir dans mes photos
        </BoutonEspace>
        {aperculu ? <Annonce>{MESSAGE_APERCU}</Annonce> : null}
        <p className="text-[15px] text-encre-2">Plusieurs d&apos;un coup, c&apos;est possible. Formats iPhone acceptés.</p>
      </div>

      {recues > 0 || attente.length > 0 ? (
        <section aria-label="Photos déposées">
          <TitreBloc>
            {recues > 0 ? `${recues} photo${recues > 1 ? "s" : ""} reçue${recues > 1 ? "s" : ""}` : "Envoi en cours"}
            {attente.length > 0 ? ` · ${attente.length} en cours` : ""}
          </TitreBloc>
          <ul className="mt-3 grid grid-cols-3 gap-2.5">
            {attente.map((e) => (
              <li key={e.cle} className="relative aspect-square overflow-hidden rounded-[var(--rayon-sm)] bg-fond-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local, pas encore envoyé */}
                <img src={e.apercu} alt="" className={cx("h-full w-full object-cover", e.etat !== "echec" && "opacity-70")} />
                <div className="absolute inset-x-0 bottom-0 bg-encre/72 px-2 py-1.5 text-[13px] font-semibold text-blanc" aria-live="polite">
                  {e.etat === "echec" ? (e.message ? "Refusée" : "En attente") : e.etat === "envoi" ? `Envoi… ${Math.round(e.part * 100)}\u00a0%` : "En file"}
                  <span className="mt-1 block h-1 overflow-hidden rounded-full bg-blanc/30">
                    <span className="block h-full bg-blanc transition-[width]" style={{ width: `${Math.round(e.part * 100)}%` }} />
                  </span>
                </div>
              </li>
            ))}
            {etat.photos.map((p) => (
              <li key={p.id} className="flex flex-col gap-1">
                <div className="relative aspect-square overflow-hidden rounded-[var(--rayon-sm)] bg-fond-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- photo privée servie par le CRM */}
                  <img src={client.url(`/photos/${p.id}`)} alt="Photo déposée" className={cx("h-full w-full object-cover", aRetirer === p.id && "opacity-40")} loading="lazy" referrerPolicy="no-referrer" />
                  <span className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-succes text-blanc" aria-label="Reçue">
                    <IconeCoche />
                  </span>
                </div>
                {aRetirer === p.id ? (
                  <div className="grid gap-1" role="group" aria-label="Retirer cette photo ?">
                    <button type="button" onClick={() => setARetirer(null)} className="min-h-[44px] rounded-[var(--rayon-sm)] bg-pose text-[15px] font-semibold text-encre hover:bg-trait">
                      Non
                    </button>
                    <button type="button" disabled={retrait} onClick={() => void retirer(p.id)} className="min-h-[44px] rounded-[var(--rayon-sm)] bg-encre text-[15px] font-semibold text-blanc hover:bg-encre-survol disabled:bg-trait disabled:text-encre-2">
                      {retrait ? "…" : "Retirer"}
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => (apercu ? setAperculu(true) : setARetirer(p.id))} aria-label="Retirer cette photo" className="min-h-[44px] rounded-[var(--rayon-sm)] text-[15px] font-semibold text-encre underline underline-offset-4 hover:text-encre-2">
                    Retirer
                  </button>
                )}
              </li>
            ))}
          </ul>
          {retire ? <div className="mt-3"><Annonce ton={retire.ton}>{retire.texte}</Annonce></div> : null}
          {enAttenteDeReseau.length > 0 ? (
            <div className="mt-3 space-y-2">
              <Annonce>Pas de réseau pour l&apos;instant. Vos photos sont gardées dans votre téléphone&nbsp;: elles partiront toutes seules, même si vous fermez cette page.</Annonce>
              <BoutonEspace variante="clair" onClick={() => void vider()}>
                Réessayer maintenant
              </BoutonEspace>
            </div>
          ) : null}
          {refusees.map((e) => (
            <div key={e.cle} className="mt-3">
              <Annonce ton="erreur">{e.message}</Annonce>
            </div>
          ))}
        </section>
      ) : null}

      <section className="pt-2">
        <TitreBloc>Quelles photos prendre</TitreBloc>
        {cuisineSeule ? (
          <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4">
            {familles[0].photos.map((prise) => (
              <li key={prise.titre} className="flex flex-col gap-1.5">
                <span className="flex aspect-[120/92] w-full items-center justify-center rounded-[var(--rayon-sm)] bg-fond-2 p-1.5">
                  <Picto nom={pictoDeLaPrise(prise.cadre)} className="h-24 w-24" />
                </span>
                <span className="text-[16px] leading-tight font-semibold text-encre">{prise.titre}</span>
                <span className="text-[14.5px] leading-snug text-encre-2">{prise.aide}</span>
              </li>
            ))}
          </ul>
        ) : (
          // Hors cuisine (ou plusieurs pièces) : pas de dessin de cuisine, il égarerait ; les prises de chaque famille.
          <div className="mt-3 space-y-4">
            {(familles.length ? familles : [null]).map((f) => (
              <div key={f?.id ?? "general"}>
                {familles.length > 1 && f ? <p className="intertitre mb-2">{f.libelle}</p> : null}
                <ul className="space-y-3">
                  {(f?.photos ?? PRISES_GENERALES).map((prise) => (
                    <li key={prise.titre} className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-fond-2 text-encre" aria-hidden>
                        <IconeAppareil taille={18} />
                      </span>
                      <span>
                        <span className="block text-[16px] leading-snug font-semibold text-encre">{prise.titre}</span>
                        <span className="block text-[14.5px] leading-snug text-encre-2">{prise.aide}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="pt-2">
        <TitreBloc>Pour une belle simulation</TitreBloc>
        {cuisineSeule ? (
          <ul className="mt-3 grid grid-cols-3 gap-2.5">
            {[
              { bon: true, titre: "De loin, en plein jour", style: {} },
              { bon: false, titre: "Pas de trop près", style: { transform: "scale(3.2)", transformOrigin: "22% 74%" } },
              { bon: false, titre: "Pas à contre-jour", style: { filter: "brightness(0.42) contrast(1.35)" } },
            ].map((exemple) => (
              <li key={exemple.titre} className="flex flex-col gap-1.5">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--rayon-sm)] bg-fond-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- illustration du site */}
                  <img src="/images/fonds/photo-1639405069836-f82aa6dcb900-800.jpg" alt="" className="h-full w-full object-cover" style={exemple.style} />
                  {!exemple.bon && exemple.titre.includes("contre-jour") ? <span className="absolute inset-0 bg-[radial-gradient(circle_at_18%_40%,var(--color-blanc),transparent_45%)]" aria-hidden /> : null}
                  <span className={cx("absolute bottom-1.5 left-1.5 flex h-7 w-7 items-center justify-center rounded-full text-[15px] font-bold text-blanc", exemple.bon ? "bg-succes" : "bg-alerte-texte")} aria-hidden>
                    {exemple.bon ? "✓" : "✕"}
                  </span>
                </div>
                <span className="text-[14.5px] leading-tight font-semibold text-encre">{exemple.titre}</span>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-3 space-y-2">
            {[
              { bon: true, texte: "De loin, en plein jour, bien droit" },
              { bon: false, texte: "Pas de trop près : on doit tout voir" },
              { bon: false, texte: "Pas à contre-jour, face à une fenêtre" },
            ].map((conseil) => (
              <li key={conseil.texte} className="flex items-center gap-3 text-[16px] text-encre">
                <span className={cx("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-blanc", conseil.bon ? "bg-succes" : "bg-alerte-texte")} aria-hidden>
                  {conseil.bon ? "✓" : "✕"}
                </span>
                {conseil.texte}
              </li>
            ))}
          </ul>
        )}
        <p className="texte-2 mt-3">Allumez les lumières, ouvrez les volets, et gardez les portes fermées. Le désordre n&apos;est pas un problème&nbsp;: seuls les meubles comptent.</p>
      </section>

      {recues > 0 && !recu ? <BoutonEspace onClick={onSuite}>Continuer&nbsp;: mon projet</BoutonEspace> : null}
      <p className="text-[14.5px] leading-relaxed text-encre-2">Vos photos restent privées&nbsp;: elles servent uniquement à préparer votre projet et ne sont jamais publiées sans votre accord.</p>
    </div>
  );
}
