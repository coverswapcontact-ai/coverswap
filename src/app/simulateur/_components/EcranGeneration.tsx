"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Champ } from "@/components/base/Champ";
import { VignetteEchantillon } from "@/components/base/Echantillon";
import { Bouton } from "@/components/simulation/Bouton";
import { Etiquette } from "@/components/simulation/Etiquette";
import { ENTREPRISE } from "@/lib/entreprise";
import { DELAI_RENDU, DELAI_REPONSE } from "@/lib/offre-legere";
import { emailValide, erreursContact, sansErreur, type ContactSimulateur } from "@/lib/simulateur/coordonnees";
import { tempsRestant, TEXTE_CONSENTEMENT_PREVENIR, type EtatSondage, type TravailEnCours } from "@/lib/simulateur/reprise";
import { phraseAttente } from "@/lib/simulateur/textes-piece";
import { CadreEtape, EnteteEtape } from "./Cadre";
import { MentionDonnees } from "./MentionDonnees";
import type { ChoixTeinte, Echec } from "./useGeneration";

export type Saisie = { name: string; phone: string };

type Props = {
  /** « contact » : rien n'est lancé ; « lancement » : l'envoi ; « attente » : le CRM travaille ; « echec ». */
  phase: "contact" | "lancement" | "attente" | "echec";
  photo: string | null;
  projet: string;
  exemple: boolean;
  /** Les teintes demandées, avec leur couleur pour la vignette. */
  choix: readonly (ChoixTeinte & { hex: string })[];
  contact: ContactSimulateur | null;
  saisie: Saisie;
  onSaisie: (s: Saisie) => void;
  erreur: string | null;
  onValider: (contact: ContactSimulateur) => void;
  travail: TravailEnCours | null;
  sondage: EtatSondage | null;
  onPrevenir: (email: string) => Promise<{ ok: boolean; message?: string }>;
  echec: Echec | null;
  peutReessayer: boolean;
  onReessayer: () => void;
  /** Après un échec, le contact connu : nous faisons la simulation à la main, en un geste. */
  onALaMain: (() => void) | null;
  aLaMain: "" | "envoi" | "envoyee";
  onNouvellePhoto: () => void;
  onRetour: () => void;
  captcha: ReactNode;
};

/**
 * L'attente (site 4.0, lot 4) : d'abord le contact (« Où vous joindre ? », prénom et téléphone), puis le rendu.
 *
 * Tant que le contact n'est pas donné, RIEN n'est lancé (`useGeneration`), et l'écran ne fait pas semblant : la photo est
 * nette, sans compte à rebours. Ensuite, la photo de la personne se floute derrière un trait blanc qui avance au rythme du
 * temps estimé : une animation sur SA photo, jamais une image retouchée ni un faux résultat.
 */
export function EcranGeneration(p: Props) {
  const enRoute = p.phase === "attente" && !!p.travail;
  const maintenant = useMaintenant(enRoute);
  const temps = p.travail ? tempsRestant(p.sondage?.attenteEstimeeS ?? p.travail.attenteEstimeeS, p.travail.lanceLe, maintenant) : null;
  // Le contact est connu et l'envoi est en route : plus de formulaire à l'écran.
  const depart = p.phase === "lancement" && !!p.contact;
  const titre = p.aLaMain === "envoyee" ? "C'est noté, nous nous en occupons" : p.phase === "echec" ? "Nous n'avons pas réussi cette fois-ci" : enRoute || depart ? "Votre résultat se prépare" : "Où vous joindre ?";
  return (
    <CadreEtape
      titre={titre}
      idTitre="etape-attente"
      onRetour={p.onRetour}
      image={
        <div className="relative h-[46dvh] max-h-[420px] min-h-[240px] overflow-hidden bg-fond-2 lg:h-auto lg:max-h-none lg:rounded-[var(--rayon-lg)]">
          {p.photo ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- photo du visiteur (mémoire locale) */}
              <img src={p.photo} alt={p.exemple ? "La pièce d'exemple" : "Votre photo"} className="h-full w-full object-cover" />
              {enRoute && temps ? <Balayage photo={p.photo} part={temps.part} /> : null}
            </>
          ) : null}
          <div className="absolute bottom-4 left-5 flex flex-wrap gap-2 lg:left-4">
            {p.exemple ? <Etiquette>Ambiance</Etiquette> : null}
            {enRoute ? <Etiquette>{phraseAttente(p.projet, p.choix.map((c) => c.zone), p.exemple)}</Etiquette> : null}
          </div>
        </div>
      }
    >
      <div className="pb-8">
        {p.phase === "echec" ? (
          <Echoue {...p} />
        ) : enRoute && temps ? (
          <>
            <p className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 whitespace-nowrap text-[15px] sm:text-[16px] text-encre">
              <span className="font-semibold">{temps.texte}</span>
              <span className="text-encre-2">Vous pouvez quitter la page</span>
            </p>
            <div role="progressbar" aria-label="Avancement estimé" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(temps.part * 100)} className="mt-3 h-1.5 overflow-hidden rounded-full bg-fond-2">
              <div className="h-full rounded-full bg-encre transition-[width] duration-1000 ease-linear" style={{ width: `${Math.max(3, temps.part * 100)}%` }} />
            </div>
            <p role="status" className="texte-2 mt-4">
              {p.sondage?.horsLigne ? "Connexion interrompue : nous réessayons. Le résultat continue de se préparer de son côté." : "Le résultat continue de se préparer. Revenez sur le simulateur pour le retrouver."}
            </p>
            <Teintes choix={p.choix} />
            <Prevenir key={p.travail?.travailId} email={p.contact?.email ?? ""} onPrevenir={p.onPrevenir} />
          </>
        ) : depart ? (
          <>
            <p role="status" className="texte-2 mt-3">
              Un instant, votre image part en préparation.
            </p>
            <Teintes choix={p.choix} />
          </>
        ) : (
          <Contact {...p} />
        )}
        {/* Un seul widget anti-robot, à la même place du formulaire à la relance ; plus rien une fois le rendu parti. */}
        {enRoute ? null : <div className="mt-4 empty:hidden">{p.captcha}</div>}
      </div>
    </CadreEtape>
  );
}

/** L'heure qu'il est, chaque seconde, tant que l'attente dure. */
function useMaintenant(actif: boolean): number {
  const [maintenant, setMaintenant] = useState(() => Date.now());
  useEffect(() => {
    if (!actif) return;
    const minuterie = window.setInterval(() => setMaintenant(Date.now()), 1_000);
    return () => window.clearInterval(minuterie);
  }, [actif]);
  return maintenant;
}

/** La même photo, floutée, découverte de la gauche jusqu'au trait. Purement décoratif. */
function Balayage({ photo, part }: { photo: string; part: number }) {
  const x = Math.max(4, part * 100);
  return (
    <span aria-hidden className="absolute inset-0">
      <span className="absolute inset-0 overflow-hidden transition-[clip-path] duration-1000 ease-linear" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- la même photo, floutée */}
        <img src={photo} alt="" className="h-full w-full scale-110 object-cover blur-lg" />
      </span>
      <span className="absolute inset-y-0 w-[3px] bg-blanc transition-[left] duration-1000 ease-linear" style={{ left: `${x}%` }} />
    </span>
  );
}

function Teintes({ choix }: { choix: Props["choix"] }) {
  if (choix.length === 0) return null;
  return (
    <ul aria-label="Teintes demandées" className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
      {choix.map((c) => (
        <li key={c.zone} className="flex items-center gap-3">
          <VignetteEchantillon matiere={{ id: c.ref, hex: c.hex }} priorite className="w-11" />
          <span>
            <span className="block text-[15px] leading-tight font-semibold text-encre">{c.nom}</span>
            <span className="block text-[14px] text-encre-2">{c.libelle}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Contact({ phase, choix, saisie, onSaisie, contact, erreur, onValider }: Props) {
  const [tente, setTente] = useState(false);
  const erreurs = tente ? erreursContact(saisie) : {};
  return (
    <>
      <p className="texte-2 mt-2">Votre résultat s&apos;affiche ici en <span className="whitespace-nowrap">{DELAI_RENDU}</span>, avec l&apos;estimation du prix.</p>
      <Teintes choix={choix} />
      <form
        noValidate
        className="mt-5 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setTente(true);
          const trouvees = erreursContact(saisie);
          if (sansErreur(trouvees)) return onValider({ name: saisie.name.trim(), phone: saisie.phone.trim(), email: contact?.email ?? "" });
          // Le premier champ à corriger reçoit le curseur.
          e.currentTarget.querySelector<HTMLInputElement>(`[name="${trouvees.name ? "name" : "phone"}"]`)?.focus();
        }}
      >
        <Champ etiquette="Prénom" name="name" autoComplete="given-name" value={saisie.name} erreur={erreurs.name} onChange={(e) => onSaisie({ ...saisie, name: e.target.value })} />
        <Champ etiquette="Téléphone" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={saisie.phone} erreur={erreurs.phone} onChange={(e) => onSaisie({ ...saisie, phone: e.target.value })} />
        {erreur ? (
          <p role="alert" className="rounded-[var(--rayon-sm)] bg-alerte-fond px-4 py-3 text-[15px] leading-relaxed text-alerte-texte">
            {erreur}
          </p>
        ) : null}
        <Bouton type="submit" plein variante="fort" occupe={phase === "lancement"} libelleOccupe="Un instant…">
          Recevoir mon résultat
        </Bouton>
      </form>
      <div className="mt-3">
        <MentionDonnees />
      </div>
    </>
  );
}

/** Un e-mail, si la personne le veut, quand le résultat est prêt : le texte coché part au CRM comme preuve (`demanderAEtrePrevenu`). */
function Prevenir({ email: connu, onPrevenir }: { email: string; onPrevenir: Props["onPrevenir"] }) {
  const [email, setEmail] = useState(connu);
  const [accord, setAccord] = useState(false);
  const [etat, setEtat] = useState<"" | "envoi" | "ok">("");
  const [erreur, setErreur] = useState<string | null>(null);
  if (etat === "ok") {
    return (
      <p role="status" className="mt-5 text-[16px] text-encre">
        C&apos;est noté : vous recevrez un e-mail dès que le résultat est prêt.
      </p>
    );
  }
  return (
    <details className="mt-4">
      <summary className="flex min-h-[44px] w-fit cursor-pointer items-center text-[16px] font-semibold text-encre underline underline-offset-4">Me prévenir par e-mail quand c&apos;est prêt</summary>
      <form
        noValidate
        className="mt-2 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!emailValide(email)) return setErreur("Indiquez une adresse e-mail valide.");
          setErreur(null);
          setEtat("envoi");
          const resultat = await onPrevenir(email.trim());
          setEtat(resultat.ok ? "ok" : "");
          if (!resultat.ok) setErreur(resultat.message ?? "Envoi impossible pour le moment : réessayez.");
        }}
      >
        <Champ etiquette="E-mail" type="email" inputMode="email" autoComplete="email" value={email} erreur={erreur} onChange={(e) => setEmail(e.target.value)} />
        <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-[14px] leading-relaxed text-encre-2">
          <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-encre)]" />
          {TEXTE_CONSENTEMENT_PREVENIR}
        </label>
        <Bouton type="submit" variante="clair" occupe={etat === "envoi"} libelleOccupe="Un instant…" raisonDesactive={accord ? null : "Cochez la case pour que nous puissions vous écrire."}>
          Me prévenir
        </Bouton>
      </form>
    </details>
  );
}

/**
 * Les échecs connus du CRM, dits sans redemander un contact déjà donné (ses propres messages, écrits pour l'ancien ordre, le
 * font encore). Une autre raison garde le message reçu.
 */
const TEXTES_ECHEC: Readonly<Record<string, string>> = {
  "service-indisponible": "Le souci vient de chez nous, pas de votre photo ni de votre connexion. Votre photo et vos teintes sont gardées.",
  "photo-refusee": "Le service d'image n'a pas accepté cette photo. Essayez-en une autre, de face et bien éclairée.",
  surcharge: "Il y a beaucoup de demandes en ce moment. Votre photo et vos teintes sont gardées : réessayez dans une minute.",
  delai: "C'était trop long, nous avons arrêté. Votre photo et vos teintes sont gardées.",
  erreur: "L'image n'est pas sortie. Votre photo et vos teintes sont gardées.",
};

function Echoue({ echec, erreur, exemple, photo, peutReessayer, onReessayer, onALaMain, aLaMain, onRetour, onNouvellePhoto }: Props) {
  if (aLaMain === "envoyee") {
    return (
      <>
        <p role="status" className="texte-2 mt-3 mb-5">
          {exemple ? "Nous vous rappelons pour avoir une photo de votre pièce, puis nous faisons la simulation." : `Nous faisons la simulation nous-mêmes à partir de votre photo, puis nous vous rappelons, ${DELAI_REPONSE}.`} Besoin de nous joindre avant&nbsp;?{" "}
          <a href={`tel:${ENTREPRISE.telephoneInternational}`} className="whitespace-nowrap text-encre underline underline-offset-4">
            {ENTREPRISE.telephone}
          </a>
        </p>
        <Bouton variante="clair" onClick={onRetour}>
          Essayer une autre teinte
        </Bouton>
      </>
    );
  }
  const aLaMainPossible = !!onALaMain && !!photo;
  return (
    <>
      <p role="alert" className="texte-2 mt-3">
        {echec ? (TEXTES_ECHEC[echec.raison] ?? echec.message) : null}
      </p>
      <div className="mt-5 space-y-3">
        {peutReessayer ? (
          <Bouton plein onClick={onReessayer}>
            Réessayer
          </Bouton>
        ) : null}
        {aLaMainPossible ? (
          <Bouton plein variante={peutReessayer ? "clair" : "principal"} occupe={aLaMain === "envoi"} libelleOccupe="Envoi…" onClick={onALaMain ?? undefined}>
            Faites la simulation pour moi
          </Bouton>
        ) : null}
        {photo ? (
          <Bouton plein variante="discret" onClick={onRetour}>
            Changer de teinte
          </Bouton>
        ) : (
          <Bouton plein onClick={onNouvellePhoto}>
            Nouvelle simulation
          </Bouton>
        )}
      </div>
      {erreur ? (
        <p role="alert" className="mt-3 text-[15px] text-alerte-texte">
          {erreur}
        </p>
      ) : null}
      {aLaMainPossible ? <p className="mt-2 text-[14.5px] text-encre-2">{exemple ? "Nous vous rappelons pour avoir une photo de votre pièce. C'est gratuit." : "À partir de votre photo et de vos teintes. C'est gratuit."}</p> : null}
    </>
  );
}

/** Revenu en arrière pendant la génération : la photo et les teintes sont figées jusqu'au résultat, et on le dit. */
export function RenduEnPreparation({ onRetrouver }: { onRetrouver: () => void }) {
  return (
    <section aria-labelledby="etape-preparation" className="mx-auto w-full max-w-5xl px-5 pb-10">
      <EnteteEtape etape={2} />
      <h2 id="etape-preparation" tabIndex={-1} data-titre-etape="" className="titre-2 mt-6 outline-none">
        Votre résultat se prépare
      </h2>
      <p className="texte-2 mt-2 mb-6">Vous pourrez essayer une autre teinte ou une autre photo juste après.</p>
      <Bouton onClick={onRetrouver}>Retrouver mon résultat</Bouton>
    </section>
  );
}
