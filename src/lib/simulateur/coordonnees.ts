/**
 * Le contact et la génération (site 4.0, lot 4). La règle ne change pas : AUCUNE génération ne part, donc aucun résultat
 * n'existe, tant que la personne n'a pas laissé ses coordonnées, pièce d'exemple comprise.
 *
 * L'ordre : elle touche « Voir ma cuisine en… », une petite fenêtre se pose sur sa photo (`FenetreContact`) et les demande ; à la
 * validation, le lead est créé TOUT DE SUITE dans le CRM (`POST /api/simulation/contact`, photo et teintes choisies), puis
 * la génération part. Si elle échoue, le lead reste. Le contact est gardé avec le parcours sur l'appareil (7 jours au
 * plus) : une autre teinte, un retour, une page rechargée ne le redemandent pas.
 *
 * La génération ne part pas « en avance », avant le contact : une génération se paie et compte dans le quota du jour ;
 * lancée sans contact, elle serait à la portée de n'importe qui. Fonctions PURES, testées ; le réseau est dans
 * `useGeneration`.
 */

export type ContactSimulateur = { name: string; phone: string; email: string };

export type ErreursChamps<C extends string> = Partial<Record<C, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const chiffres = (t: string) => t.replace(/\D/g, "").length;

/** Un message par champ, posé sous lui ; objet vide = tout est bon. Le serveur garde les mêmes règles (`validation.ts`). */
export function erreursContact(f: { name: string; phone: string }): ErreursChamps<"name" | "phone"> {
  const nb = chiffres(f.phone);
  return {
    ...(f.name.trim() ? {} : { name: "Indiquez votre prénom." }),
    ...(nb === 0 ? { phone: "Indiquez votre téléphone." } : nb < 9 || nb > 15 ? { phone: "Ce numéro n'est pas complet : dix chiffres, par exemple 06 12 34 56 78." } : {}),
  };
}

/** La petite fenêtre avant le rendu (mission 2027) : l'e-mail aussi. Un contact gardé d'avant, sans e-mail, reste bon : le devis le demandera. */
export function erreursFenetre(f: { name: string; phone: string; email: string }): ErreursChamps<"name" | "phone" | "email"> {
  return { ...erreursContact(f), ...(emailValide(f.email) ? {} : { email: "Indiquez une adresse e-mail valide." }) };
}

/** La demande de devis : l'e-mail (le devis y arrive), la ville et le code postal (la visite). */
export function erreursDevis(f: { email: string; ville: string; codePostal: string }): ErreursChamps<"email" | "ville" | "codePostal"> {
  return {
    ...(EMAIL.test(f.email.trim()) ? {} : { email: "Indiquez une adresse e-mail valide : le devis y arrive." }),
    ...(f.ville.trim() ? {} : { ville: "Indiquez votre ville." }),
    ...(/^\d{5}$/.test(f.codePostal.trim()) ? {} : { codePostal: "Cinq chiffres." }),
  };
}

export const emailValide = (email: string): boolean => EMAIL.test(email.trim());

export const sansErreur = (e: object): boolean => Object.keys(e).length === 0;

/** Le contact lu dans la mémoire de l'appareil, ou null s'il ne suffit pas (il sera redemandé). */
export function lireContact(v: unknown): ContactSimulateur | null {
  if (!v || typeof v !== "object") return null;
  const { name, phone, email } = v as Record<string, unknown>;
  if (typeof name !== "string" || typeof phone !== "string") return null;
  const contact = { name: name.trim().slice(0, 120), phone: phone.trim().slice(0, 30), email: typeof email === "string" ? email.trim().slice(0, 200) : "" };
  return sansErreur(erreursContact(contact)) ? contact : null;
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
