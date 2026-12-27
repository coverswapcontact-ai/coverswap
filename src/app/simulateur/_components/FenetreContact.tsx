import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Champ } from "@/components/base/Champ";
import { Bouton } from "@/components/simulation/Bouton";
import { Feuille } from "@/components/simulation/Feuille";
import { DELAI_RENDU } from "@/lib/offre-legere";
import { erreursFenetre, sansErreur, type ContactSimulateur } from "@/lib/simulateur/coordonnees";
import { MentionDonnees } from "./MentionDonnees";

type PropsFormulaire = { id: string; saisie: ContactSimulateur; onSaisie: (s: ContactSimulateur) => void; onValider: (contact: ContactSimulateur) => void; captcha: ReactNode };

/** Prénom, téléphone, e-mail, puis ce que nous en faisons. Le bouton est dans le pied de la fenêtre. */
export function FormulaireContact({ id, saisie, onSaisie, onValider, captcha }: PropsFormulaire) {
  const [tente, setTente] = useState(false);
  const erreurs = tente ? erreursFenetre(saisie) : {};
  const champ = (cle: keyof ContactSimulateur) => ({ name: cle, value: saisie[cle], erreur: erreurs[cle], onChange: (e: React.ChangeEvent<HTMLInputElement>) => onSaisie({ ...saisie, [cle]: e.target.value }) });
  return (
    <form
      id={id}
      noValidate
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        setTente(true);
        const trouvees = erreursFenetre(saisie);
        if (sansErreur(trouvees)) return onValider({ name: saisie.name.trim(), phone: saisie.phone.trim(), email: saisie.email.trim() });
        // Le premier champ à corriger reçoit le curseur.
        const premier = (["name", "phone", "email"] as const).find((c) => trouvees[c]);
        e.currentTarget.querySelector<HTMLInputElement>(`[name="${premier}"]`)?.focus();
      }}
    >
      <Champ etiquette="Prénom" autoComplete="given-name" {...champ("name")} />
      <Champ etiquette="Téléphone" type="tel" inputMode="tel" autoComplete="tel" {...champ("phone")} />
      <Champ etiquette="E-mail" type="email" inputMode="email" autoComplete="email" {...champ("email")} />
      <MentionDonnees />
      <div className="empty:hidden">{captcha}</div>
    </form>
  );
}

/**
 * « Où vous joindre ? » (mission 2027) : une petite fenêtre posée sur la photo, sans changer de page. Elle s'ouvre sur sa
 * première case, prête à remplir. La fermer (« Fermer », Échap, retour) ramène aux teintes, rien n'est lancé ; validée,
 * elle s'efface et le rendu démarre sur la photo qu'elle recouvrait.
 */
export function FenetreContact({ erreur, occupe, onFermer, ...formulaire }: Omit<PropsFormulaire, "id"> & { erreur: string | null; occupe: boolean; onFermer: () => void }) {
  const id = useId();
  const contenu = useRef<HTMLDivElement>(null);
  // Après `Feuille`, qui prend le focus à son ouverture.
  useEffect(() => contenu.current?.querySelector("input")?.focus({ preventScroll: true }), []);
  return (
    <Feuille
      ouverte
      onFermer={onFermer}
      titre="Où vous joindre ?"
      sousTitre={`Votre image suit en ${DELAI_RENDU}.`}
      pied={
        <>
          {erreur ? (
            <p role="alert" className="rounded-[var(--rayon-sm)] bg-alerte-fond px-4 py-3 text-[15px] leading-relaxed text-alerte-texte">
              {erreur}
            </p>
          ) : null}
          <Bouton type="submit" form={id} plein variante="fort" occupe={occupe} libelleOccupe="Un instant…">
            Recevoir mon résultat
          </Bouton>
        </>
      }
    >
      <div ref={contenu}>
        <FormulaireContact id={id} {...formulaire} />
      </div>
    </Feuille>
  );
}
