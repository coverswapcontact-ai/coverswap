/**
 * L'offre CoverSwap SANS le catalogue (mission 16, partie 4) : délais, garantie, prix, fourchettes, durées. Un
 * composant client (formulaires de /pro et /contact, simulateur) importe d'ici : `offre.ts` importe le catalogue
 * entier (`revetements.json`, pour compter les références) et l'embarquerait dans la page. `offre.ts` réexporte
 * tout : les pages serveur n'ont rien à changer.
 *
 * Prix fourni et posé, TVA non applicable.
 */

/** Délai de réponse à une demande de devis ou de contact. */
export const DELAI_REPONSE = "sous 48 h";
export const DELAI_REPONSE_COURT = "48 h";

/**
 * La garantie est celle du FILM, donnée par son fabricant : dix ans, sauf quelques références à cinq
 * ans (`garantieAns` du catalogue, écrit sur chaque fiche ; `app/matieres/fiches.test.ts`). CoverSwap n'annonce aucune
 * durée pour sa pose (testé : `app/affirmations.test.ts`).
 */
export const GARANTIE_ANS = 10;
export const GARANTIE = `${GARANTIE_ANS} ans`;
/** La phrase courte, et celle des endroits où l'on détaille (FAQ, fiches, CGV). */
export const GARANTIE_PHRASE = `Revêtement garanti ${GARANTIE} par Cover Styl'.`;
export const GARANTIE_DETAIL = `Revêtement garanti par Cover Styl', son fabricant, hors sol et extérieur : ${GARANTIE} pour la plupart des références, 5 ans pour quelques-unes, indiqué sur chaque fiche.`;

/** Près des plaques de cuisson : aucune référence n'est prévue pour la chaleur, on ne le laisse pas entendre. */
export const PRES_DES_PLAQUES = "Près des plaques, nous regardons au cas par cas et posons une référence renforcée (gamme High Resistant, plus épaisse). Un dessous-de-plat reste nécessaire.";
/** Le retrait dépend du support : jamais « sans abîmer » tout court. */
export const RETRAIT_SELON_SUPPORT = "Sur un stratifié, un mélaminé ou une laque d'usine en bon état, le film se retire à chaud sans abîmer le support. Sur une peinture ou un papier peint, le retrait peut arracher la finition : nous vous le disons au devis.";
/** Une référence que le fabricant n'a pas en stock (son délai, pas le nôtre ; il est aussi écrit sur la fiche). */
export const DELAI_SUR_COMMANDE = "2 à 3 semaines";
export const RAYURES = "Les bois à relief marquent peu ; un uni se raye plus facilement.";
/** Ce qui nettoie un film, sans rien d'autre (fiche du fabricant). */
export const PRODUIT_ENTRETIEN = "un savon doux ou un nettoyant au pH neutre";

/**
 * Le prix (site 4.0) : le site n'annonce plus de tarif au mètre, ni plage, ni ligne par surface. Il dit ce qui fait
 * varier le prix, renvoie au devis gratuit, et donne à quelques endroits une grosse fourchette, toujours dite
 * « estimation » (`ESTIMATIONS`). Testé sur toutes les pages : `app/prix.test.ts`.
 */
export const FACTEURS_PRIX = "le nombre de découpes, l'accès, l'état du support et la surface à couvrir";
/** La phrase de référence, reprise telle quelle partout où le prix est expliqué. */
export const PRIX_EXPLICATION = `Le prix dépend de la pose, bien plus que de la teinte choisie : ${FACTEURS_PRIX}.`;

/** Le seul prix au mètre que le site annonce (site 4.0), toujours avec son astérisque et sa note, sur l'accueil seulement. */
export const REPERE_PRIX = "Dès 60 € le mètre*";
export const NOTE_REPERE_PRIX = "* Selon les surfaces et les quantités. Le prix exact, c'est votre devis, gratuit.";

/** Fourchettes constatées par type de projet, fourni et posé. */
export const FOURCHETTES = {
  cuisine: { min: 1200, max: 3500, libelle: "cuisine complète (façades, plan de travail, crédence)" },
  sdb: { min: 1200, max: 2500, libelle: "salle de bain (meuble vasque, murs carrelés, contour de baignoire)" },
  meuble: { min: 250, max: null, libelle: "meuble seul (commode, buffet, meuble TV…)" },
  pro: { min: null, max: null, libelle: "local professionnel : sur devis après visite" },
} as const;

/** Pose : une journée pour une cuisine ou une salle de bain courante. */
export const DUREE_POSE = "1 journée";
/** La même durée en toutes lettres, pour les phrases (« Votre cuisine, transformée en une journée. ») ; va avec `DUREE_POSE`. */
export const DUREE_POSE_TEXTE = "une journée";

/**
 * Simulation : le rendu arrive en « environ 1 min 30 » (mission 15 : la
 * génération est asynchrone ; l'attente médiane observée, arrondie). Une seule
 * formulation, reprise PARTOUT où le site promet un délai (accueil, pied de
 * page, blog, zones, FAQ, page du simulateur) ; l'écran d'attente, lui,
 * annonce l'estimation calculée par le CRM. `DUREE_SIMULATION` y renvoie.
 */
export const DELAI_RENDU = "environ 1 min 30"; // va avec `lib/simulateur/reprise.ts › ATTENTE_PAR_DEFAUT_S` (90 s)
export const DUREE_SIMULATION = DELAI_RENDU;

/** Acompte à la signature du devis (le minimum : le devis porte le montant exact), validité du devis. */
export const ACOMPTE_POURCENT = 40;
export const VALIDITE_DEVIS_JOURS = 30;

/** « 1 200 » : l'espace fine de `toLocaleString` se voit à peine dans la police du site, une espace insécable la remplace. */
const milliers = (valeur: number) => valeur.toLocaleString("fr-FR").replace(/\s/g, "\u00a0");

export function euros(valeur: number): string {
  return `${milliers(valeur)}\u00a0€`;
}

/** Les deux seules estimations que les pages écrivent (cuisine complète, meuble seul), fourni et posé ; le mot « estimation » les accompagne toujours. */
export const ESTIMATIONS = {
  cuisine: `de ${milliers(FOURCHETTES.cuisine.min)} à ${euros(FOURCHETTES.cuisine.max)}`,
  meuble: `à partir de ${euros(FOURCHETTES.meuble.min)} par meuble`,
} as const;
/** La même, en une phrase. */
export const ESTIMATION_CUISINE = `Pour une cuisine complète, notre estimation va ${ESTIMATIONS.cuisine}, fourni et posé.`;

export function fourchette(cle: keyof typeof FOURCHETTES): string {
  const f = FOURCHETTES[cle];
  if (f.min && f.max) return `${euros(f.min)} à ${euros(f.max)}`;
  if (f.min) return `dès ${euros(f.min)}`;
  return "sur devis";
}
