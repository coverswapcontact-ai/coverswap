"use client";

import type { ReactNode } from "react";
import { Bouton } from "@/components/simulation/Bouton";
import { CHAMP, ChampsContact, type Formulaire } from "./Formulaires";

/**
 * L'écran court entre « Voir le résultat » et la génération (`lib/simulateur/coordonnees.ts`) : prénom, téléphone,
 * e-mail, code postal facultatif (prérempli s'il est connu), la case de consentement et la mention RGPD du formulaire
 * de demande (`ChampsContact`), le Turnstile. À la validation, le simulateur crée le lead puis lance la génération.
 */
export function EcranCoordonnees(props: { formulaire: Formulaire; onFormulaire: (f: Formulaire) => void; occupe: boolean; erreur: string | null; onValider: () => void; onRetour: () => void; captcha: ReactNode }) {
  const { formulaire, onFormulaire } = props;
  return (
    <section aria-labelledby="etape-coordonnees" className="space-y-5">
      <div>
        <h2 id="etape-coordonnees" className="font-display text-[26px] leading-tight font-semibold">
          Où vous envoyer le rendu ?
        </h2>
        <p className="mt-1 text-[15px] leading-relaxed text-encre-2">Le rendu est gratuit. Nous demandons vos coordonnées pour vous l&apos;envoyer et préparer votre devis, sans engagement.</p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          props.onValider();
        }}
        className="space-y-5 rounded-[var(--rayon-md)] border border-trait bg-white p-4 sm:p-5"
      >
        <ChampsContact prefixe="avant" formulaire={formulaire} onChange={onFormulaire} avecVille={false} emailRequis />
        <div className="max-w-[200px]">
          <label htmlFor="avant-cp" className="mb-1 block text-[14px] font-medium text-encre">
            Code postal <span className="font-normal text-encre-2">(facultatif)</span>
          </label>
          <input id="avant-cp" inputMode="numeric" pattern="[0-9]{5}" title="5 chiffres" autoComplete="postal-code" maxLength={5} value={formulaire.codePostal} onChange={(e) => onFormulaire({ ...formulaire, codePostal: e.target.value.replace(/\D/g, "") })} className={CHAMP} />
        </div>
        {props.erreur ? (
          <p role="alert" className="rounded-[var(--rayon-sm)] border border-alerte-texte/40 bg-alerte-fond px-4 py-3 text-[14.5px] text-alerte-texte">
            {props.erreur}
          </p>
        ) : null}
        {props.captcha}
        <Bouton type="submit" plein occupe={props.occupe} libelleOccupe="Lancement…">
          Voir le résultat
        </Bouton>
        <Bouton variante="discret" onClick={props.onRetour}>
          Revenir à mes matières
        </Bouton>
      </form>
    </section>
  );
}
