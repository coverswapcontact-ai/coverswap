/**
 * Mission de décembre 2026 (lot 11) — les trois conversions propres, réutilisables par Google Ads et Analytics :
 *  - `formulaire_envoye` : une demande de devis, de contact ou de rappel est partie ;
 *  - `simulation_terminee` : une simulation finie AVEC des coordonnées laissées (demande depuis le simulateur) ;
 *  - `clic_telephone` : un clic sur le numéro (lien tel:).
 * Envoyées à la balise Google seulement si elle est chargée (identifiant posé ET consentement donné, BaliseGoogle).
 * Sans elle, rien ne part : la mesure première partie (evenements-site → CRM) continue seule.
 */
export type Conversion = "formulaire_envoye" | "simulation_terminee" | "clic_telephone";

type Gtag = (commande: "event", nom: string, parametres?: Record<string, unknown>) => void;

export function envoyerConversion(nom: Conversion, parametres: Record<string, unknown> = {}): void {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof gtag === "function") gtag("event", nom, parametres);
}

/** La conversion d'un événement de parcours du site (les formulaires appellent déjà `envoyerEvenement`). */
export function conversionDeLEvenement(type: string, meta: Record<string, unknown>): Conversion | null {
  if (type === "DEVIS_DEMANDE" && meta.formulaire === "simulateur") return "simulation_terminee";
  if (type === "DEVIS_DEMANDE" || type === "CONTACT_ENVOYE" || type === "RAPPEL_DEMANDE") return "formulaire_envoye";
  return null;
}
