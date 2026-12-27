/** Un numéro plausible : 9 à 15 chiffres, quels que soient les espaces, points ou « + ». Le formulaire et `/api/contact` disent la même chose. */
export function telephonePlausible(saisie: string): boolean {
  const chiffres = saisie.replace(/\D/g, "").length;
  return chiffres >= 9 && chiffres <= 15;
}

export const TELEPHONE_INVALIDE = "Numéro de téléphone invalide. Vérifiez votre saisie (au moins 9 chiffres).";
