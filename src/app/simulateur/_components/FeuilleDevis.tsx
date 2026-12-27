"use client";

import { useId, useState, type ReactNode } from "react";
import CaseConsentement from "@/components/CaseConsentement";
import { Champ } from "@/components/base/Champ";
import { Bouton } from "@/components/simulation/Bouton";
import { Feuille } from "@/components/simulation/Feuille";
import { estimationCalculable, estimer, FAMILLE_DU_PROJET, formatsDeLaFamille, PRECISION_ESTIMATION, texteEstimation } from "@/lib/estimation";
import { DELAI_REPONSE } from "@/lib/offre-legere";
import { creneauxProposes, type CreneauRappel } from "@/lib/rappel";
import { erreursContact, erreursDevis, sansErreur, type ContactSimulateur } from "@/lib/simulateur/coordonnees";
import type { RenduSimulateur } from "@/lib/simulateur/reprise";
import type { TarifsSite } from "@/lib/tarifs-site";
import { messageWhatsAppSimulation } from "@/lib/whatsapp";
import { EspacePret } from "./EspacePret";
import { MentionDonnees } from "./MentionDonnees";
import { TaillePiece } from "./TaillePiece";
import type { Demande, DemandeEnvoyee } from "./useDemande";

/** Déplié, le texte passerait sous le bouton : on l'amène en haut de la feuille. */
const montrer = (e: React.ToggleEvent<HTMLDetailsElement>) => e.currentTarget.open && e.currentTarget.scrollIntoView({ block: "start" });

/** Ce que la feuille ouvre : le devis, ou un rappel quand le contact n'est pas connu (résultat ouvert par un lien reçu). */
export type OuvertureDevis = { genre: "devis"; echantillons: boolean } | { genre: "rappel"; creneau: CreneauRappel };

type Props = {
  ouverture: OuvertureDevis;
  projet: string;
  rendu: RenduSimulateur;
  tarifs: TarifsSite | null;
  contact: ContactSimulateur | null;
  connus: { ville: string | null; codePostal: string | null };
  occupe: boolean;
  erreur: string | null;
  envoyee: DemandeEnvoyee | null;
  /** Le rappel déjà choisi sous le résultat : la confirmation du devis le redit. */
  phraseRappel: string | null;
  onEnvoyer: (demande: Demande) => void;
  onFermer: () => void;
  captcha: ReactNode;
};

/**
 * « Recevoir mon devis » (site 4.0, lot 4 ; allégée, mission 2027) : une feuille sur le résultat. Il ne manque que le code
 * postal et la ville : les coordonnées sont connues (« Modifier » les rouvre ; l'e-mail est redemandé à un contact gardé
 * d'avant, qui n'en a pas). Les échantillons restent un geste ; la taille de la pièce, l'usage des données et la case des
 * e-mails commerciaux (séparée, jamais cochée d'avance) sont dépliables, comme dans « Être rappelé ».
 */
export function FeuilleDevis({ ouverture, projet, rendu, tarifs, contact, connus, occupe, erreur, envoyee, phraseRappel, onEnvoyer, onFermer, captcha }: Props) {
  const idFormulaire = useId();
  const devis = ouverture.genre === "devis";
  const [f, setF] = useState({ name: contact?.name ?? "", phone: contact?.phone ?? "", email: contact?.email ?? "", ville: connus.ville ?? "", codePostal: connus.codePostal ?? "" });
  const [modifie, setModifie] = useState(!contact);
  const [format, setFormat] = useState<string | null>(null);
  const [echantillons, setEchantillons] = useState(devis && ouverture.echantillons);
  const [consentement, setConsentement] = useState(false);
  const [tente, setTente] = useState(false);

  const famille = FAMILLE_DU_PROJET[projet] ?? null;
  const zones = rendu.references.map((r) => r.zone);
  // « Quelle taille ? » seulement si la taille change le chiffre (zones chiffrables au mètre linéaire, prix connus).
  const formats = devis && famille && estimationCalculable({ famille, tarifs, zonesChoisies: zones }) ? formatsDeLaFamille(famille, tarifs) : [];
  const estimation = estimer({ famille, format, tarifs, zonesChoisies: zones });
  const trouvees = { ...erreursContact(f), ...(devis ? erreursDevis(f) : {}) };
  const erreurs = tente ? trouvees : {};
  const sansEmail = devis && !contact?.email;
  const champ = (cle: keyof typeof f) => ({ name: cle, value: f[cle], erreur: erreurs[cle], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF((v) => ({ ...v, [cle]: cle === "codePostal" ? e.target.value.replace(/\D/g, "").slice(0, 5) : e.target.value })) });

  if (envoyee && devis) {
    return (
      <Feuille ouverte onFermer={onFermer} titre="Votre demande est bien reçue">
        <EspacePret lienEspace={envoyee.lienEspace} phraseRappel={envoyee.phraseRappel ?? phraseRappel} messageWhatsApp={messageWhatsAppSimulation(projet, rendu.references)} />
      </Feuille>
    );
  }

  const envoyer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTente(true);
    if (!sansErreur(trouvees)) {
      if (trouvees.name || trouvees.phone || (trouvees.email && !sansEmail)) setModifie(true);
      // Le premier champ à corriger, dans l'ordre de la page, une fois affiché.
      const formulaire = e.currentTarget;
      const premier = (["name", "phone", "email", "codePostal", "ville"] as const).find((c) => trouvees[c]);
      return requestAnimationFrame(() => formulaire.querySelector<HTMLInputElement>(`[name="${premier}"]`)?.focus());
    }
    const demande: Demande = { genre: ouverture.genre, contact: { name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() }, estimation };
    onEnvoyer(devis ? { ...demande, ville: f.ville.trim(), codePostal: f.codePostal, consentement, echantillons } : { ...demande, creneau: ouverture.creneau });
  };

  return (
    <Feuille
      ouverte
      onFermer={onFermer}
      titre={devis ? "Recevoir mon devis" : "Lucas vous rappelle"}
      sousTitre={devis ? `Gratuit, ${DELAI_REPONSE}, sans engagement.` : `${creneauxProposes(new Date()).find((c) => c.code === ouverture.creneau)?.libelle ?? "Bientôt"}. Laissez votre prénom et votre numéro.`}
      pied={
        <Bouton type="submit" form={idFormulaire} plein occupe={occupe} libelleOccupe="Envoi…">
          {devis ? "Envoyer ma demande de devis" : "Rappelez-moi"}
        </Bouton>
      }
    >
      <form id={idFormulaire} noValidate onSubmit={envoyer} className="space-y-3">
        {modifie ? (
          <>
            <Champ etiquette="Prénom" autoComplete="given-name" {...champ("name")} />
            <Champ etiquette="Téléphone" type="tel" inputMode="tel" autoComplete="tel" {...champ("phone")} />
          </>
        ) : (
          <p className="flex min-h-[44px] items-center justify-between gap-x-4 text-[16px] text-encre">
            <span className="min-w-0">
              {`${f.name}, ${f.phone}`}
              {devis && contact?.email ? <span className="block text-[15px] break-words text-encre-2">{f.email}</span> : null}
            </span>
            <button type="button" onClick={() => setModifie(true)} className="min-h-[44px] shrink-0 font-semibold underline underline-offset-4">
              Modifier
            </button>
          </p>
        )}
        {devis ? (
          <>
            {modifie || sansEmail ? <Champ etiquette="E-mail" type="email" inputMode="email" autoComplete="email" {...champ("email")} /> : null}
            <div className="grid grid-cols-[132px_minmax(0,1fr)] gap-3">
              <Champ etiquette="Code postal" inputMode="numeric" autoComplete="postal-code" {...champ("codePostal")} />
              <Champ etiquette="Ville" autoComplete="address-level2" {...champ("ville")} />
            </div>
            {rendu.references.length > 0 ? (
              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[16px] text-encre">
                <input type="checkbox" name="echantillons" checked={echantillons} onChange={(e) => setEchantillons(e.target.checked)} className="h-5 w-5 shrink-0 accent-[var(--color-encre)]" />
                Recevoir aussi les échantillons
              </label>
            ) : null}
            {formats.length > 0 && famille ? (
              <details onToggle={montrer}>
                <summary className="flex min-h-[44px] w-fit cursor-pointer items-center text-[15px] text-encre-2 underline underline-offset-4">Préciser la taille (facultatif)</summary>
                <div className="space-y-2.5 pt-1 pb-2">
                  <TaillePiece famille={famille} formats={formats} format={format} onFormat={setFormat} />
                  <p aria-live="polite" className="text-[15px] text-encre-2">
                    {format ? (
                      <>
                        <span className="font-semibold text-encre">{texteEstimation(estimation)}.</span> {PRECISION_ESTIMATION}
                      </>
                    ) : (
                      "L'estimation devient plus précise."
                    )}
                  </p>
                </div>
              </details>
            ) : null}
            <details onToggle={montrer}>
              <summary className="flex min-h-[44px] w-fit cursor-pointer items-center text-[15px] text-encre-2 underline underline-offset-4">Vos données et nos e-mails</summary>
              <div className="pt-1 pb-2">
                <CaseConsentement id={`${idFormulaire}-consentement`} checked={consentement} onChange={setConsentement} />
              </div>
            </details>
          </>
        ) : (
          <MentionDonnees />
        )}
        {captcha}
        {erreur ? (
          <p role="alert" className="rounded-[var(--rayon-sm)] bg-alerte-fond px-4 py-3 text-[15px] leading-relaxed text-alerte-texte">
            {erreur}
          </p>
        ) : null}
      </form>
    </Feuille>
  );
}
