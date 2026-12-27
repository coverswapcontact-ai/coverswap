"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BoutonWhatsApp } from "@/components/accueil/BoutonWhatsApp";
import { useRetourNavigateur } from "@/components/simulation/Feuille";
import Turnstile from "@/components/Turnstile";
import { ENTREPRISE } from "@/lib/entreprise";
import { estimer, FAMILLE_DU_PROJET } from "@/lib/estimation";
import { envoyerEvenement } from "@/lib/evenements-site";
import type { ExempleSimulateur } from "@/lib/exemples-simulateur";
import { adopterParcoursId, obtenirParcoursId } from "@/lib/parcours";
import { attendreLeMoment } from "@/lib/prechargement-liens";
import type { CreneauRappel } from "@/lib/rappel";
import { ecranDepuisEtape, ecranPrecedent, profondeur, teintesAVider, type Ecran } from "@/lib/simulateur/ecrans";
import { zoneDeLElement, type IdElement } from "@/lib/simulateur/elements";
import { changerDeSource, creerEmetteur, lireDepuis, type Emetteur } from "@/lib/simulateur/entonnoir";
import { PANNES, convertirPhotoParLeCrm, demanderAEtrePrevenu, urlImageTravail, type ReponseSuiviComplete } from "@/lib/simulateur/generation-client";
import { lireElementDemande, lireRefDemandee } from "@/lib/simulateur/matiere-demandee";
import { messageErreurPhoto, preparerPhoto, type ExempleCharge } from "@/lib/simulateur/photo";
import { ETAT_VIDE, MESSAGE_SANS_PHOTO, decisionAuMontage, naissanceDuParcours, renduDejaFait, type EtatAnalyse, type RenduSimulateur } from "@/lib/simulateur/reprise";
import { effacerEtat, lireEtat, sauvegarderEtat, type EtatSimulateur } from "@/lib/simulateur/stockage";
import { boutonVoir, questionTeinte } from "@/lib/simulateur/textes-piece";
import { pieceDe, type ZonesSimulateur } from "@/lib/simulateur/zones";
import type { TarifsSite } from "@/lib/tarifs-site";
import { messageWhatsAppSimulation } from "@/lib/whatsapp";
import { EcranGeneration, EcranResultat, EcranTeinte, FeuilleDevis, FeuilleTeintes, prechargerLesEcrans, RenduEnPreparation } from "./ecrans-differes";
import { EcranPiece, type DemoSimulateur, type Reprise } from "./EcranPiece";
import type { OuvertureDevis } from "./FeuilleDevis";
import { useAnalyse } from "./useAnalyse";
import { useDemande, type Demande } from "./useDemande";
import { useGeneration, type ChoixTeinte } from "./useGeneration";
import { useJeton, type Jeton } from "./useJeton";
import { useMatiereDemandee } from "./useMatiereDemandee";
import { useSondage } from "./useSondage";
import { useTeintes } from "./useTeintes";

type Props = {
  zones: ZonesSimulateur;
  /** Les tarifs publics du CRM pour l'estimation ; null : les fourchettes d'`offre.ts`. */
  tarifs?: TarifsSite | null;
  exemples?: readonly ExempleSimulateur[];
  /** La démo en vidéo, son affiche résolue par la page. */
  demo?: DemoSimulateur;
};

/** Le widget anti-robot d'un écran ; démonté, son jeton est oublié : il expirerait sans prévenir. */
function AntiRobot({ action, jeton: { recevoir } }: { action: string; jeton: Jeton }) {
  useEffect(() => () => recevoir(null), [recevoir]);
  return <Turnstile action={action} theme="light" onToken={recevoir} />;
}

/**
 * Le simulateur (site 4.0, lot 4) : la pièce, la teinte, l'attente (le contact, puis le rendu), le résultat. Le site n'est
 * qu'un client du CRM : zones et libellés viennent de lui, il construit la consigne, génère, et l'analyse de la photo part
 * dès son chargement. Ce fichier tient l'état et l'ordre des écrans ; les appels sont dans `useGeneration` (le contact et
 * la génération) et `useDemande` (devis, rappel). La mémoire locale (IndexedDB) garde tout : retour en arrière sans perte,
 * reprise après fermeture. Chaque étape ouverte est une marche de l'historique : le retour du navigateur en redescend une.
 */
export default function Simulateur({ zones, tarifs = null, exemples = [], demo }: Props) {
  const [charge, setCharge] = useState(false);
  const [ecran, setEcran] = useState<Ecran>(1);
  const [etat, setEtat] = useState<EtatSimulateur>(ETAT_VIDE);
  const [element, setElement] = useState<IdElement | null>(null);
  const [erreurPhoto, setErreurPhoto] = useState<string | null>(null);
  const [preparation, setPreparation] = useState(false);
  const [saisie, setSaisie] = useState({ name: "", phone: "", email: "" });
  /** La famille ouverte dans « Tout voir », null fermée. */
  const [toutVoir, setToutVoir] = useState<string | null>(null);
  const [devis, setDevis] = useState<OuvertureDevis | null>(null);
  const [rappelLance, setRappelLance] = useState(false);
  const [renduAffiche, setRenduAffiche] = useState<string | null>(null);
  const [fondu, setFondu] = useState(false);
  const racine = useRef<HTMLDivElement>(null);
  const emetteur = useRef<Emetteur>(creerEmetteur((type, meta) => envoyerEvenement(type, meta)));
  /** Mission 16 (partie 3) : le bouton qui a amené ici (`?depuis=accueil-ouverture`…), repris dans le meta de PIECE_CHOISIE. */
  const depuisLien = useRef<string | null>(null);
  /** Un résultat arrivé et pas encore regardé : RESULTAT_VU part quand il l'est vraiment. */
  const aVoir = useRef<{ duree_ms: number; garde: boolean } | null>(null);
  const estimationVue = useRef(false);

  const piece = useMemo(() => pieceDe(zones, etat.projet), [zones, etat.projet]);
  const enAttente = !!etat.travailEnCours;
  const mettreAJour = useCallback((maj: Partial<EtatSimulateur>) => setEtat((e) => ({ ...e, ...maj })), []);
  const marquerPiece = (id: string) => emetteur.current.marquer("PIECE_CHOISIE", { projet: id, ...(depuisLien.current ? { depuis: depuisLien.current } : {}) });

  const jeton = useJeton();
  const teintes = useTeintes(ecran >= 2, piece, etat.selections, mettreAJour);
  const choix: ChoixTeinte[] = piece.zones.flatMap((z) => {
    const sel = etat.selections[z.id];
    return sel ? [{ zone: z.id, libelle: z.libelle, ref: sel.ref, nom: sel.nom }] : [];
  });
  const rendu = etat.rendus.find((r) => r.travailId === renduAffiche) ?? etat.rendus.findLast((r) => r.urlApres) ?? null;
  const gen = useGeneration({ etat, choix, jeton, emetteur, mettreAJour, onRefus: () => setEcran(2) });
  const demande = useDemande({ etat, rendu, choix, raisonEchec: gen.echec?.raison ?? null, jeton, mettreAJour });

  useEffect(() => attendreLeMoment(window, document, prechargerLesEcrans), []);

  /* ── Reprise de l'état local + pièce demandée dans l'adresse ── */
  useEffect(() => {
    let annule = false;
    (async () => {
      const memoire = await lireEtat();
      // Lu à la main (pas useSearchParams) : le composant reste rendu côté serveur, sans bloc d'attente ni décalage.
      const parametres = new URLSearchParams(window.location.search);
      const demandee = parametres.get("projet");
      depuisLien.current = lireDepuis(parametres.get("depuis"));
      if (annule) return;
      const base = memoire ?? ETAT_VIDE;
      // Une génération en cours fige la pièce : l'adresse ne la change pas (les choix serviraient encore à « Réessayer »).
      const projet = !base.travailEnCours && demandee && zones.pieces.some((p) => p.id === demandee) ? demandee : base.projet;
      const decision = decisionAuMontage(base, { reprise: parametres.get("reprise"), p: parametres.get("p"), choix: parametres.get("choix") === "1" && projet === demandee });
      const parcoursId = (decision.ecran === "attente" && decision.parcoursId) || base.parcoursId || obtenirParcoursId() || crypto.randomUUID();
      adopterParcoursId(parcoursId);
      // Mission 17 (partie B) : la naissance du parcours ne bouge pas tant que c'est le même (7 jours au plus, `lireEtat`).
      const parcoursNeLe = naissanceDuParcours(memoire, parcoursId);
      const repris: EtatSimulateur = { ...base, projet, parcoursId, parcoursNeLe, selections: teintesAVider(projet, base.projet) ? {} : base.selections, refDemandee: lireRefDemandee(parametres.get("ref")) ?? base.refDemandee };
      if (decision.ecran === "attente") repris.travailEnCours = decision.travail;
      const precis = lireElementDemande(parametres.get("element"));
      if (zoneDeLElement(precis, projet)) {
        setElement(precis);
        teintes.ouvrirZone(zoneDeLElement(precis, projet));
      }
      if (repris.contact) setSaisie(repris.contact);
      setEtat(repris);
      setEcran(decision.ecran === "attente" ? 3 : decision.ecran === "direct" ? ecranDepuisEtape(decision.etape, repris) : 1);
      setCharge(true);
      envoyerEvenement("PAGE_VUE", { projet, reprise: !!memoire?.photo, travail_en_cours: !!repris.travailEnCours });
      // Une pièce touchée sur l'accueil (`?choix=1`) est déjà un choix.
      if (decision.ecran === "direct" && decision.pieceChoisie) marquerPiece(projet);
    })();
    return () => {
      annule = true;
    };
    // Une seule lecture au montage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (charge) void sauvegarderEtat(etat);
  }, [etat, charge]);

  /* ── Changer d'écran ── */
  const aller = (cible: Ecran) => {
    // Avant qu'une feuille ne verrouille la page là où elle est : la photo de l'étape suivante resterait cachée au-dessus.
    window.scrollTo(0, 0);
    // Un échec ou un refus ne suit pas la personne d'un écran à l'autre ; la photo, les teintes et le contact, si.
    gen.effacer();
    demande.setErreur(null);
    setDevis(null);
    setToutVoir(null);
    setRappelLance(false);
    setEcran(cible);
  };
  const reculer = () => aller(ecranPrecedent(ecran, etat));
  useRetourNavigateur(profondeur(ecran) >= 1, () => aller(1));
  useRetourNavigateur(profondeur(ecran) >= 2, reculer);

  /** Ce que montre l'écran 3 ; tant que le contact manque, sa petite fenêtre est ouverte et tient le focus. */
  const phase = enAttente ? "attente" : gen.occupe ? "lancement" : gen.echec ? "echec" : "contact";
  const fenetre = ecran === 3 && (phase === "contact" || (phase === "lancement" && !etat.contact));
  const fenetreFermee = useRef(false);
  const fermerLaFenetre = () => {
    fenetreFermee.current = true;
    reculer();
  };

  // Chaque étape s'ouvre en haut, et son titre reçoit le focus (un lecteur d'écran lit où l'on est). Rien au chargement.
  const etapeVue = `${ecran}${fenetre ? "c" : enAttente ? "a" : gen.echec ? "e" : ""}`;
  const derniereVue = useRef<string | null>(null);
  useEffect(() => {
    if (!charge) return;
    const premiere = derniereVue.current === null;
    derniereVue.current = etapeVue;
    if (premiere) return;
    window.scrollTo(0, 0);
    if (etapeVue === "3c") return;
    // La fenêtre du contact fermée rend le focus au bouton qui l'avait ouverte.
    const cible = fenetreFermee.current && etapeVue === "2" ? "[data-voir]" : "[data-titre-etape]";
    fenetreFermee.current = false;
    // Un écran chargé à part peut arriver un peu après (l'ancien reste caché d'ici là) : on réessaie, cinq secondes au plus.
    let essais = 0;
    const minuterie = window.setInterval(() => {
      const titre = racine.current?.querySelector<HTMLElement>(cible) ?? racine.current?.querySelector<HTMLElement>("[data-titre-etape]");
      titre?.focus({ preventScroll: true });
      if ((titre && document.activeElement === titre) || ++essais > 80) window.clearInterval(minuterie);
    }, 60);
    return () => window.clearInterval(minuterie);
  }, [etapeVue, charge]);

  /* ── Analyse de la photo dès son chargement, suivi du travail en cours ── */
  const surAnalyse = useCallback((analyse: EtatAnalyse | null) => setEtat((e) => ({ ...e, analyse })), []);
  useAnalyse(etat.photo, etat.parcoursId, etat.projet, etat.analyse, surAnalyse);
  const sondage = useSondage(etat.travailEnCours, etat.parcoursId, {
    onPret: (travailId: string, reponse: ReponseSuiviComplete) => {
      const { travailEnCours, parcoursId } = etat;
      const exemple = travailEnCours?.exemple ?? null;
      if (parcoursId) {
        // Un rendu fait sur une pièce d'exemple le garde (« Ambiance · avant / après », note du devis).
        const nouveau: RenduSimulateur = { travailId, simulationSiteId: reponse.simulationSiteId ?? null, urlApres: urlImageTravail(travailId, parcoursId, "apres"), urlAvant: reponse.imageAvant ? urlImageTravail(travailId, parcoursId, "avant") : null, references: reponse.references ?? [], le: Date.now(), ...(exemple ? { exemple } : {}) };
        setEtat((e) => ({ ...e, travailEnCours: null, rendus: [...e.rendus.filter((r) => r.travailId !== travailId), nouveau] }));
      } else mettreAJour({ travailEnCours: null });
      setRenduAffiche(travailId);
      setFondu(true);
      aVoir.current = { duree_ms: Date.now() - (travailEnCours?.lanceLe ?? Date.now()), garde: !!reponse.simulationSiteId };
      // Revenue en arrière pendant l'attente, la personne n'est pas arrachée à ce qu'elle fait : le bouton l'y mène.
      setEcran((e) => (e === 3 ? 4 : e));
    },
    onEchec: (_travailId, raison, message) => {
      const lanceLe = etat.travailEnCours?.lanceLe;
      mettreAJour({ travailEnCours: null });
      gen.setEchec({ raison, message: etat.photo ? message : MESSAGE_SANS_PHOTO });
      envoyerEvenement("SIMULATION_ECHEC", { etape: "generation", raison, duree_ms: lanceLe ? Date.now() - lanceLe : undefined });
    },
  });

  /* ── Étape 1 : la pièce, puis la photo (la sienne, ou une pièce d'exemple : même chemin) ── */
  const choisirPiece = (id: string, precis: IdElement | null = null) => {
    // Une autre pièce : ses teintes et son analyse ne valent plus ; une pièce d'exemple non plus, la photo du visiteur si.
    if (teintesAVider(id, etat.projet)) mettreAJour({ projet: id, selections: {}, analyse: null, ...(etat.exemple ? { photo: null, exemple: null } : {}) });
    setElement(precis);
    setErreurPhoto(null);
    teintes.ouvrirZone(zoneDeLElement(precis, id));
    marquerPiece(id);
    // Les tuiles sont en bas de l'écran, la question et les exemples qui changent sont en haut.
    window.scrollTo(0, 0);
    racine.current?.querySelector<HTMLElement>("[data-titre-etape]")?.focus({ preventScroll: true });
  };

  const choisirPhoto = async (file: File, exemple?: ExempleCharge) => {
    setErreurPhoto(null);
    setPreparation(true);
    try {
      const prete = await preparerPhoto(file);
      let photo = { dataUrl: "", largeur: 0, poidsKo: 0 };
      if ("aConvertir" in prete) {
        // HEIC que ce navigateur ne décode pas : le CRM le convertit (rien n'est gardé de son côté).
        const conversion = await convertirPhotoParLeCrm(prete.file, etat.parcoursId ?? obtenirParcoursId());
        if (!conversion.ok) throw new Error(conversion.raison === "reseau" ? "reseau" : "conversion");
        photo = { ...photo, dataUrl: conversion.dataUrl, largeur: conversion.largeur };
      } else photo = prete;
      mettreAJour({ photo: photo.dataUrl, photoLe: Date.now(), analyse: null, exemple: exemple?.id ?? null });
      marquerPiece(etat.projet);
      changerDeSource(emetteur.current, { exemple: etat.exemple ?? null, projet: etat.projet }, { exemple: exemple?.id ?? null, projet: exemple?.piece ?? etat.projet });
      emetteur.current.marquer("PHOTO_CHARGEE", { projet: exemple?.piece ?? etat.projet, poids_ko: photo.poidsKo, largeur: photo.largeur, ...(exemple ? { exemple: exemple.id } : {}) });
      aller(2);
    } catch (e) {
      const code = e instanceof Error ? e.message : "illisible";
      setErreurPhoto(code === "reseau" ? "Connexion interrompue pendant l'envoi de la photo : réessayez." : messageErreurPhoto(code));
      envoyerEvenement("SIMULATION_ECHEC", { etape: "photo", raison: code });
    } finally {
      setPreparation(false);
    }
  };

  const recommencer = async () => {
    await effacerEtat();
    // Même parcours : ce qui a déjà été donné (contact, ville) n'est pas redemandé.
    setEtat({ ...ETAT_VIDE, projet: etat.projet, parcoursId: etat.parcoursId, parcoursNeLe: etat.parcoursNeLe, ville: etat.ville, codePostal: etat.codePostal, contact: etat.contact });
    emetteur.current.reinitialiser();
    estimationVue.current = false;
    demande.oublier();
    setRenduAffiche(null);
    setErreurPhoto(null);
    aller(1);
  };

  /* ── Étape 2 : les teintes ── */
  useMatiereDemandee(ecran === 2 && !!etat.photo && !enAttente, etat, piece, mettreAJour);
  const dejaFait = renduDejaFait(etat, choix);
  const revoir = (r: RenduSimulateur) => {
    setRenduAffiche(r.travailId);
    aller(4);
  };
  const relancer = () => {
    demande.oublier("a-la-main");
    gen.effacer();
    // Sans contact, l'écran d'attente le demande ; rien ne part avant.
    if (etat.contact) void gen.relancer(etat.contact);
  };
  const voir = () => {
    if (dejaFait) return revoir(dejaFait);
    aller(3);
    relancer();
  };

  /* ── Le résultat ── */
  const estimation = estimer({ famille: FAMILLE_DU_PROJET[etat.projet] ?? null, format: null, tarifs, zonesChoisies: rendu?.references.map((r) => r.zone) ?? [] });
  useEffect(() => {
    if (ecran !== 4) return;
    if (aVoir.current) {
      emetteur.current.marquer("RESULTAT_VU", { projet: etat.projet, ...aVoir.current });
      aVoir.current = null;
    }
    // Une fois par simulation : « Nouvelle simulation » la réarme, comme les étapes de l'entonnoir.
    if (estimationVue.current) return;
    estimationVue.current = true;
    envoyerEvenement("ESTIMATION_VUE", { format: "aucun", min: "min" in estimation ? estimation.min : 0, max: "max" in estimation ? (estimation.max ?? 0) : 0, type: estimation.type, projet: etat.projet });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ecran, renduAffiche]);

  const rappeler = (creneau: CreneauRappel) => {
    if (!etat.contact) return setDevis({ genre: "rappel", creneau });
    setRappelLance(true);
    void demande.envoyer({ genre: "rappel", contact: etat.contact, creneau, estimation });
  };
  const envoyerFeuille = async (d: Demande) => {
    if ((await demande.envoyer(d)) && d.genre === "rappel") setDevis(null);
  };

  const dernier = etat.rendus.findLast((r) => r.urlApres && (etat.photoLe === null || r.le > etat.photoLe)) ?? null;
  const reprise: Reprise | null = !charge
    ? null
    : dernier
      ? { titre: "Votre dernier résultat vous attend", photo: etat.photo, bouton: "Le revoir", onReprendre: () => revoir(dernier), onRecommencer: () => void recommencer() }
      : etat.photo
        ? { titre: etat.exemple ? "Vous aviez commencé sur cette pièce" : "Votre photo est gardée", photo: etat.photo, bouton: "Continuer", onReprendre: () => aller(2), onRecommencer: () => void recommencer() }
        : null;
  const enRoute = enAttente || gen.occupe;
  const devisDuRendu = demande.envoyees.devis?.travailId === rendu?.travailId ? (demande.envoyees.devis ?? null) : null;
  const captcha = (action: string) => <AntiRobot action={action} jeton={jeton} />;

  return (
    <div ref={racine} data-en-cours={ecran >= 2 ? "" : undefined}>
      <Suspense fallback={<div className="min-h-[100dvh]" />}>
        {ecran <= 2 && enRoute ? <RenduEnPreparation onRetrouver={() => aller(3)} /> : null}

        {ecran === 1 && !enRoute ? <EcranPiece zones={zones} projet={etat.projet} element={element} onChoisirPiece={choisirPiece} onPhoto={(f, exemple) => void choisirPhoto(f, exemple)} occupe={preparation} erreur={erreurPhoto} exemples={exemples} reprise={reprise} demo={demo} /> : null}

        {ecran === 2 && !enRoute && etat.photo ? (
          <EcranTeinte
            piece={piece}
            photo={etat.photo}
            exemple={!!etat.exemple}
            zone={teintes.zone}
            onZone={teintes.ouvrirZone}
            selections={etat.selections}
            catalogue={teintes.catalogue}
            probleme={teintes.probleme}
            onChoisir={(z, m) => {
              gen.effacer();
              teintes.choisir(z, m);
            }}
            onRetirer={(z) => {
              gen.effacer();
              teintes.retirer(z);
            }}
            onToutVoir={setToutVoir}
            zonesMax={zones.zonesMax}
            analyse={etat.analyse}
            message={gen.refus?.message ?? gen.echec?.message ?? null}
            zonesRefusees={gen.refus?.zones ?? []}
            bouton={dejaFait ? "Revoir mon résultat" : boutonVoir(etat.projet, choix.map((c) => c.nom), !!etat.exemple)}
            onVoir={voir}
            onRetour={reculer}
          />
        ) : null}

        {ecran === 3 ? (
          <EcranGeneration
            phase={phase}
            photo={etat.photo}
            projet={etat.projet}
            exemple={!!(etat.travailEnCours?.exemple ?? etat.exemple)}
            choix={choix.map((c) => ({ ...c, hex: teintes.catalogue?.find((m) => m.id === c.ref)?.hex ?? "" }))}
            contact={etat.contact}
            saisie={saisie}
            onSaisie={setSaisie}
            erreur={gen.erreur ?? demande.erreur}
            onValider={(contact) => void gen.valider(contact)}
            travail={etat.travailEnCours}
            sondage={sondage}
            onPrevenir={async (email) => {
              if (!etat.travailEnCours || !etat.parcoursId) return { ok: false, message: "La simulation n'est plus en cours." };
              const resultat = await demanderAEtrePrevenu({ travailId: etat.travailEnCours.travailId, parcoursId: etat.parcoursId, email });
              if (resultat.ok && etat.contact) mettreAJour({ contact: { ...etat.contact, email } });
              return resultat;
            }}
            echec={gen.echec}
            peutReessayer={!!gen.echec && !PANNES.includes(gen.echec.raison) && !!etat.photo && choix.length > 0}
            onReessayer={relancer}
            onALaMain={etat.contact ? () => void demande.envoyer({ genre: "a-la-main", contact: etat.contact! }) : null}
            aLaMain={gen.echec && demande.envoyees["a-la-main"] ? "envoyee" : demande.enCours === "a-la-main" ? "envoi" : ""}
            onNouvellePhoto={() => aller(1)}
            onRetour={fenetre ? fermerLaFenetre : reculer}
            captcha={captcha("simulateur")}
          />
        ) : null}

        {ecran === 4 && rendu ? (
          <EcranResultat
            projet={etat.projet}
            rendu={rendu}
            rendus={etat.rendus}
            photo={etat.photo}
            fondu={fondu}
            onFonduFini={() => setFondu(false)}
            onChoisirRendu={(id) => {
              setFondu(false);
              setRenduAffiche(id);
            }}
            selections={etat.selections}
            estimation={estimation}
            onRappel={rappeler}
            rappelEnCours={demande.enCours === "rappel"}
            rappel={demande.envoyees.rappel ?? null}
            devis={devisDuRendu}
            erreur={devis ? null : demande.erreur}
            onAutreTeinte={() => aller(etat.photo ? 2 : 1)}
            onDevis={() => setDevis({ genre: "devis", echantillons: false })}
            onEchantillons={() => setDevis({ genre: "devis", echantillons: true })}
            onRecommencer={() => void recommencer()}
            onRetour={reculer}
            captcha={rappelLance && !devis ? captcha("simulateur-rappel") : null}
            contact={
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <BoutonWhatsApp depuis="simulateur-resultat" message={messageWhatsAppSimulation(etat.projet, rendu.references)} />
                <a href={`tel:${ENTREPRISE.telephoneInternational}`} className="inline-flex min-h-[44px] items-center text-[16px] whitespace-nowrap text-encre underline underline-offset-4">
                  {ENTREPRISE.telephone}
                </a>
              </div>
            }
          />
        ) : null}

        {toutVoir && teintes.catalogue ? (
          <FeuilleTeintes
            titre={questionTeinte(teintes.zone, !!etat.exemple)}
            famille={toutVoir}
            catalogue={teintes.catalogue}
            choisie={etat.selections[teintes.zone.id]?.ref ?? null}
            onChoisir={(m) => {
              gen.effacer();
              teintes.choisir(teintes.zone.id, m);
              setToutVoir(null);
            }}
            onFermer={() => setToutVoir(null)}
          />
        ) : null}

        {devis && rendu ? (
          <FeuilleDevis
            ouverture={devis}
            projet={etat.projet}
            rendu={rendu}
            tarifs={tarifs}
            contact={etat.contact}
            connus={{ ville: etat.ville, codePostal: etat.codePostal }}
            occupe={!!demande.enCours}
            erreur={demande.erreur}
            envoyee={devisDuRendu}
            phraseRappel={demande.envoyees.rappel?.phraseRappel ?? null}
            onEnvoyer={(d) => void envoyerFeuille(d)}
            onFermer={() => {
              setDevis(null);
              demande.setErreur(null);
            }}
            captcha={captcha("simulateur-devis")}
          />
        ) : null}
      </Suspense>
    </div>
  );
}
