"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Champ } from "@/components/base/Champ";
import CaseConsentement from "@/components/CaseConsentement";
import { Bouton } from "@/components/simulation/Bouton";
import { Feuille } from "@/components/simulation/Feuille";
import Turnstile, { reinitialiserTurnstile } from "@/components/Turnstile";
import { consentementPourEnvoi } from "@/lib/consentement";
import { ENTREPRISE } from "@/lib/entreprise";
import { envoyerEvenement } from "@/lib/evenements-site";
import { obtenirParcoursId } from "@/lib/parcours";
import { joursProposes, lireMomentRappel, phraseDuCreneau, type ChoixRappel, type JourRappel, type OptionRappel } from "@/lib/rappel";
import { telephonePlausible } from "@/lib/telephone";
import { acquisitionPourEnvoi } from "@/lib/utm";
import { ChoixCreneau } from "./ChoixCreneau";
import { FORMULAIRE_RAPPEL } from "./FormulaireRappel";

/**
 * La feuille « Être rappelé » (site 4.0) : prénom, téléphone, un moment déjà choisi (« Dès que possible », « Ce soir
 * 18 h »… ou « Choisir un autre moment » ; en heure de Paris, `lib/rappel`), « Rappelez-moi », puis la confirmation.
 * `telephone` : le numéro déjà laissé sur l'accueil ; il ne manque alors que le prénom. L'usage des données et le consentement aux e-mails (facultatif, jamais pré-coché) sont dépliables sous les champs.
 *
 * Envoi à `/api/contact` (`formulaire: "coverswap.fr/rappel"`, source `SITE_CONTACT`, `rappelCreneau` : le CRM date le
 * rappel) avec le captcha au premier geste et un pot de miel. Événements : `CONTACT_ENVOYE` et `RAPPEL_DEMANDE`
 * (`creneau`, `depuis`), `FORMULAIRE_ECHEC` en cas d'échec.
 *
 * Chargée par `FormulaireRappel` au premier geste, puis gardée : ses réponses et sa confirmation restent d'une
 * ouverture à l'autre.
 */

type Erreurs = { prenom?: string; telephone?: string };

/** « 06 12 34 56 78 » : le numéro relu par la personne, espacé quand il est français. */
const relisible = (numero: string) => (/^0\d{9}$/.test(numero.replace(/[\s.-]/g, "")) ? numero.replace(/\D/g, "").replace(/(\d{2})(?=\d)/g, "$1 ") : numero);

type Proprietes = { depuis: string; ouverte: boolean; onFermer: () => void; options: OptionRappel[]; jours: JourRappel[]; creneau: ChoixRappel; onCreneau: (creneau: ChoixRappel) => void; onPerime: () => void; telephone?: string };

export function FeuilleRappel({ depuis, ouverte, onFermer, options, jours, creneau, onCreneau, onPerime, telephone: dejaDonne = "" }: Proprietes) {
  const id = useId();
  const [consentement, setConsentement] = useState(false);
  const [jeton, setJeton] = useState<string | null>(null);
  const [touche, setTouche] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [echec, setEchec] = useState("");
  const [confirmation, setConfirmation] = useState<{ phrase: string; telephone: string } | null>(null);
  const blocConfirmation = useRef<HTMLDivElement>(null);
  const idFormulaire = `rappel-${id.replace(/[^a-zA-Z0-9-]/g, "")}`;

  // Le bouton d'envoi disparaît avec le formulaire : le focus passe à la confirmation, que le lecteur d'écran lit.
  useEffect(() => {
    if (confirmation) blocConfirmation.current?.focus();
  }, [confirmation]);

  const toucher = () => setTouche(true);

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulaire = e.currentTarget;
    const champ = (nom: string) => String(new FormData(formulaire).get(nom) ?? "").trim();
    const telephone = champ("telephone");
    const manques: Erreurs = {
      prenom: champ("prenom") ? undefined : "Écrivez votre prénom.",
      telephone: telephonePlausible(telephone) ? undefined : telephone ? "Ce numéro semble incomplet." : "Écrivez votre numéro.",
    };
    setErreurs(manques);
    setEchec("");
    const premier = manques.prenom ? "prenom" : manques.telephone ? "telephone" : null;
    if (premier) {
      (formulaire.elements.namedItem(premier) as HTMLInputElement).focus();
      return;
    }
    // Une feuille restée ouverte des heures : le moment choisi peut être passé, les puces se recalculent.
    const autreMoment = lireMomentRappel(creneau) !== null;
    if (autreMoment && !joursProposes(new Date()).some((j) => j.moments.some((m) => m.code === creneau))) {
      onPerime();
      setEchec("Ce moment est passé. Choisissez-en un autre.");
      return;
    }
    setEnvoi(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: champ("prenom"),
          phone: telephone,
          website: champ("website"),
          rappelCreneau: creneau,
          source: FORMULAIRE_RAPPEL,
          formulaire: FORMULAIRE_RAPPEL,
          parcoursId: obtenirParcoursId(),
          turnstileToken: jeton,
          ...acquisitionPourEnvoi(),
          ...consentementPourEnvoi(consentement, "rappel"),
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setEchec(`${d?.error || "Une erreur est survenue."} Vos réponses sont conservées : vous pouvez réessayer.`);
        envoyerEvenement("FORMULAIRE_ECHEC", { formulaire: "rappel", statut: res.status, raison: d?.reason });
        return;
      }
      envoyerEvenement("CONTACT_ENVOYE", { formulaire: "rappel", depuis });
      envoyerEvenement("RAPPEL_DEMANDE", { creneau: autreMoment ? "autre-moment" : creneau, depuis });
      setConfirmation({ phrase: phraseDuCreneau(creneau, new Date()), telephone: relisible(telephone) });
    } catch {
      setEchec("Connexion interrompue. Vos réponses sont conservées : réessayez.");
      envoyerEvenement("FORMULAIRE_ECHEC", { formulaire: "rappel", raison: "reseau" });
    } finally {
      setEnvoi(false);
      reinitialiserTurnstile();
      setJeton(null);
    }
  }

  if (confirmation) {
    return (
      <Feuille
        ouverte={ouverte}
        onFermer={onFermer}
        titre="C'est noté"
        pied={
          <Bouton variante="clair" plein onClick={onFermer}>
            Revenir au site
          </Bouton>
        }
      >
        <div ref={blocConfirmation} tabIndex={-1} role="status" className="outline-none">
          <p className="texte text-encre">{confirmation.phrase}</p>
          <p className="titre-2 mt-4 text-encre">{confirmation.telephone}</p>
          <p className="texte-2 mt-4 pb-2">
            Une erreur dans le numéro, un empêchement ? Appelez-nous au{" "}
            <a href={`tel:${ENTREPRISE.telephoneInternational}`} className="font-semibold whitespace-nowrap text-encre underline underline-offset-4">
              {ENTREPRISE.telephone}
            </a>
            .
          </p>
        </div>
      </Feuille>
    );
  }

  return (
    <Feuille
      ouverte={ouverte}
      onFermer={onFermer}
      titre="Être rappelé"
      sousTitre={dejaDonne ? "Il ne manque que votre prénom." : "Laissez votre numéro. Lucas vous rappelle et s'occupe de tout avec vous."}
      pied={
        <>
          {echec ? (
            <p role="alert" className="rounded-[var(--rayon-sm)] bg-alerte-fond px-4 py-3 text-[14.5px] text-alerte-texte">
              {echec}
            </p>
          ) : null}
          <Bouton type="submit" form={idFormulaire} variante="fort" plein occupe={envoi} libelleOccupe="Envoi en cours…">
            Rappelez-moi
          </Bouton>
          <p className="text-center text-[14px] text-encre-2">Gratuit. Votre numéro n&apos;est jamais vendu.</p>
        </>
      }
    >
      <form id={idFormulaire} noValidate onSubmit={envoyer} onFocusCapture={toucher} onPointerDownCapture={toucher} className="space-y-3">
        <Champ etiquette="Votre prénom" name="prenom" required autoComplete="given-name" erreur={erreurs.prenom} onChange={() => setErreurs((e) => ({ ...e, prenom: undefined }))} />
        {/* Un autre numéro écrit sur l'accueil remplace celui de la feuille. */}
        <Champ key={dejaDonne} defaultValue={dejaDonne} etiquette="Votre téléphone" name="telephone" type="tel" inputMode="tel" required autoComplete="tel" erreur={erreurs.telephone} onChange={() => setErreurs((e) => ({ ...e, telephone: undefined }))} />
        <fieldset className="pt-2">
          <legend className="intertitre mb-2.5 text-encre">Quand vous appeler ?</legend>
          <ChoixCreneau options={options} jours={jours} choisi={creneau} onChoisir={onCreneau} />
        </fieldset>
        {/* Déplié, le texte passerait sous le bouton : on l'amène en haut de la feuille. */}
        <details onToggle={(e) => e.currentTarget.open && e.currentTarget.scrollIntoView({ block: "start" })}>
          <summary className="inline-flex min-h-[44px] cursor-pointer items-center text-[14.5px] text-encre-2 underline underline-offset-4">Vos données et nos e-mails</summary>
          <div className="pt-2 pb-1">
            <CaseConsentement id={`${idFormulaire}-consentement`} checked={consentement} onChange={setConsentement} />
          </div>
        </details>
        {/* Pot de miel : invisible pour une personne. */}
        <div className="absolute overflow-hidden" style={{ width: 0, height: 0, opacity: 0, position: "absolute", top: "-9999px", left: "-9999px" }} aria-hidden="true" tabIndex={-1}>
          <label htmlFor={`${idFormulaire}-website`}>Website</label>
          <input type="text" id={`${idFormulaire}-website`} name="website" autoComplete="off" tabIndex={-1} />
        </div>
        <Turnstile action="rappel" theme="light" onToken={setJeton} actif={touche} />
      </form>
    </Feuille>
  );
}
