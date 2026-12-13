/**
 * Consentement aux e-mails commerciaux, recueilli par une case distincte,
 * jamais pré-cochée, sur chaque formulaire du site.
 *
 * Le texte est figé ici : c'est la preuve transmise au CRM
 * (`consentementTexte`), horodatée au moment de l'envoi. Ne pas le modifier
 * sans le versionner — un consentement vaut pour le texte qui a été coché.
 */
/**
 * Mission de décembre 2026 (lot 12) : l'information du client avant qu'une demande puisse être confiée à un poseur
 * partenaire (hors du secteur de CoverSwap). La seule mention de partenaires autorisée sur le site.
 */
export const MENTION_PARTENAIRE = "Votre demande peut être confiée à un professionnel partenaire proche de chez vous.";

export const TEXTE_CONSENTEMENT_MAIL =
  "J'accepte de recevoir par e-mail les conseils, nouveautés et offres de CoverSwap. Je peux me désinscrire à tout moment (lien en bas de chaque e-mail).";

export const VERSION_CONSENTEMENT = "2026-09-17";

/** Champs joints à tout envoi vers le CRM. */
export function consentementPourEnvoi(coche: boolean, formulaire: string): { consentementMail: boolean; consentementTexte: string } {
  const quand = new Date().toISOString();
  return {
    consentementMail: coche,
    consentementTexte: `${coche ? "Case cochée" : "Case non cochée"} le ${quand} — formulaire ${formulaire} — texte v${VERSION_CONSENTEMENT} : « ${TEXTE_CONSENTEMENT_MAIL} »`,
  };
}
