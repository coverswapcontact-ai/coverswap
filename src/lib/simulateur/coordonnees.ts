/**
 * Les coordonnées AVANT la génération (demande de Lucas, décembre 2026) : aucune vraie génération du simulateur ne
 * part sans qu'on ait le contact. Au clic sur « Voir le résultat », un écran court demande prénom, téléphone et
 * e-mail (code postal facultatif) ; à sa validation, le lead est créé TOUT DE SUITE dans le CRM (photo et matières
 * choisies, `POST /api/simulation/contact`) — il existe même si la génération échoue ensuite —, PUIS la génération
 * part, et le rendu est rattaché au lead (même parcours) et envoyé par e-mail (`/api/simulate/prevenir`).
 * Les pièces d'exemple déjà calculées (« Pas de photo sous la main ? ») ne passent jamais par ici : elles ne
 * génèrent rien. Fonctions PURES, testées ; l'écran et le réseau restent dans `Simulateur.tsx`.
 */

export type ContactSimulateur = { name: string; phone: string; email: string; codePostal: string };

/** Ce qui suit le clic sur « Voir le résultat » : l'écran des coordonnées tant que le contact n'est pas pris. */
export function etapeAuClic(contact: ContactSimulateur | null): "coordonnees" | "generation" {
  return contact ? "generation" : "coordonnees";
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Le message à afficher si les coordonnées ne suffisent pas, sinon null. Le code postal est facultatif. */
export function erreurCoordonnees(f: { name: string; phone: string; email: string; codePostal: string }): string | null {
  if (!f.name.trim()) return "Indiquez votre prénom.";
  if (f.phone.replace(/\D/g, "").length < 9) return "Indiquez un numéro de téléphone complet.";
  if (!EMAIL.test(f.email.trim())) return "Indiquez une adresse e-mail valide : nous vous y envoyons le rendu.";
  if (f.codePostal.trim() && !/^\d{5}$/.test(f.codePostal.trim())) return "Le code postal compte 5 chiffres (ou laissez le champ vide).";
  return null;
}

export type EnvoiLead = { ok: true; leadId: string | null } | { ok: false; message: string };

/**
 * L'ordre qui compte : le lead d'abord, la génération ensuite. Si le lead n'est pas créé, rien n'est lancé (la
 * personne corrige ou réessaie). Entre les deux, un nouveau jeton anti-robot (un jeton Turnstile ne sert qu'une fois).
 */
export async function envoyerPuisLancer<T>(d: { envoyerLead: () => Promise<EnvoiLead>; attendreJeton: () => Promise<string | null>; lancer: (jeton: string | null) => Promise<T> }): Promise<{ ok: false; message: string } | { ok: true; leadId: string | null; lancement: T }> {
  const lead = await d.envoyerLead();
  if (!lead.ok) return lead;
  const jeton = await d.attendreJeton();
  const lancement = await d.lancer(jeton);
  return { ok: true, leadId: lead.leadId, lancement };
}
