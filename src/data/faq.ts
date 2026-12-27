import { DELAI_RENDU, DELAI_REPONSE, DELAI_SUR_COMMANDE, ESTIMATION_CUISINE, GARANTIE_DETAIL, PRES_DES_PLAQUES, PRIX_EXPLICATION, RETRAIT_SELON_SUPPORT } from "@/lib/offre";
import { ENTREPRISE } from "@/lib/entreprise";
import { FABRICANT_EN_PETIT } from "./faits-fabricant";

export type QuestionReponse = { q: string; a: string };

/*
 * Trois réponses de la FAQ générale sont AUSSI des objections de « Vos
 * questions » (/comment-ca-marche, `app/comment-ca-marche/contenu.ts`) : les
 * objections les lisent ici (une seule source), et la FAQ repliée de cette page
 * ne les répète pas (`FAQ_RESTANTE`).
 */
export const FAQ_EAU_CHALEUR: QuestionReponse = {
  q: "Le covering résiste-t-il à l'eau et à la chaleur ?",
  a: `Les films Cover Styl' sont conçus pour les cuisines et les salles de bain : ils résistent à l'humidité, aux projections et au nettoyage courant. ${PRES_DES_PLAQUES}`,
};
export const FAQ_RETRAIT: QuestionReponse = {
  q: "Peut-on retirer le film sans abîmer le support ?",
  a: RETRAIT_SELON_SUPPORT,
};
export const FAQ_GARANTIE: QuestionReponse = {
  q: "Quelle garantie ?",
  a: `${GARANTIE_DETAIL} Les autres exclusions (chocs, coupures, produits abrasifs) sont écrites dans nos conditions générales de vente.`,
};

/**
 * Questions fréquentes — vraies réponses, sans promesse invérifiable.
 * Servies sur /comment-ca-marche (#faq) : les objections de « Vos questions »
 * en reprennent trois (ci-dessus), la FAQ repliée montre les autres, et le
 * balisage FAQPage porte chaque question une fois (mission 16, partie 5).
 * Site 4.0 : l'accueil en reprend trois (`QUESTIONS_ACCUEIL`), avec son
 * propre balisage FAQPage.
 * 27/12/2026 : les questions du fabricant et du film (sources : `data/faits-fabricant`). Les mentions officielles y ont
 * leur place ; elles ne vont jamais dans une question reprise par l'accueil. Une question n'a qu'une réponse sur tout le
 * site (testé : `app/affirmations.test.ts`).
 */
export const FAQ_GENERALE: QuestionReponse[] = [
  {
    q: "Qu'est-ce que le covering adhésif ?",
    a: "Un film vinyle texturé, posé à chaud sur une surface existante (façades de meubles, plan de travail, crédence, carrelage mural, porte). Il imite le bois, la pierre, le béton, le métal ou une couleur unie. Nous posons les films Cover Styl'.",
  },
  {
    q: "Combien coûte une rénovation par covering ?",
    a: `${ESTIMATION_CUISINE} ${PRIX_EXPLICATION} Le prix exact, c'est votre devis : gratuit, il arrive ${DELAI_REPONSE} et détaille chaque surface.`,
  },
  {
    q: "Combien de temps dure la pose ?",
    a: "Une cuisine ou une salle de bain courante se pose en une journée. Un meuble seul prend quelques heures. Pour un projet qui cumule plusieurs pièces, comptez deux jours. La pièce est utilisable le soir même : pas de séchage, pas de gravats.",
  },
  FAQ_EAU_CHALEUR,
  FAQ_RETRAIT,
  FAQ_GARANTIE,
  {
    q: "Où intervenez-vous ?",
    a: `Notre zone principale est ${ENTREPRISE.zone.principale} (${ENTREPRISE.zone.departement}) ; nous intervenons aussi à Nancy et dans le Grand Nancy. Partout ailleurs en France métropolitaine, chaque demande est étudiée sur devis ; les frais de déplacement éventuels sont écrits dans le devis.`,
  },
  // Mission de décembre 2026 (lot 11) : la question que les gens posent aux moteurs et aux IA.
  {
    q: "Covering, peinture ou changement de façades : que choisir ?",
    a: "La peinture demande un ponçage, une sous-couche et plusieurs jours de séchage, et s'use vite aux poignées sur un stratifié ou un bois verni. Changer les façades garde les caissons mais impose des portes aux bonnes dimensions, livrées et posées. Le covering recouvre les façades existantes saines, sans démontage, en une journée, avec le choix de la matière (bois, pierre, béton, uni) ; il ne répare pas un panneau gonflé à l'eau, qui doit être changé.",
  },
  {
    q: "Puis-je poser le film moi-même ?",
    a: "Sur une petite surface plate, une étagère ou une façade de tiroir, oui. Pour une cuisine, un plan de travail ou une salle de bain, faites poser : les angles, les découpes et les raccords demandent de l'habitude, et la colle perd de sa force à chaque fois qu'on décolle.",
  },
  {
    q: "Peut-on recouvrir un film déjà posé ?",
    a: "Oui, s'il est lisse, bien collé et propre, sans dépasser trois couches. S'il se relève, s'il cloque ou s'il a beaucoup de relief, on le retire d'abord.",
  },
  {
    q: "Et si ma teinte n'est pas en stock ?",
    a: `Sa fiche le dit : en stock chez le fabricant, ou sur commande, et il faut alors compter ${DELAI_SUR_COMMANDE} avant de poser. Si votre date est serrée, nous vous montrons les teintes voisines en stock.`,
  },
  {
    q: "Existe-t-il des films sans PVC ?",
    a: "Oui, une quinzaine de teintes : des bois, des unis, deux marbres et deux bétons. Elles sont garanties 5 ans par le fabricant, et un peu de colle peut rester sur le support si on les retire.",
  },
  {
    q: "Le film dégage-t-il quelque chose dans l'air de la maison ?",
    a: "Très peu : la plupart des références ont été mesurées et classées A+, la meilleure note pour l'air intérieur. Les autres n'ont pas de mesure publiée, et leur fiche le dit. Il n'y a ni peinture ni séchage.",
  },
  {
    q: "Comment le film réagit-il au feu ?",
    a: "La plupart des références alimentent peu le feu et ne font pas de gouttes enflammées (classement C-s2,d0, norme EN 13501-1). Certaines font mieux, d'autres brûlent comme un panneau de bois : le classement exact est au bas de chaque fiche.",
  },
  {
    q: "Qui fabrique les films ?",
    a: `${FABRICANT_EN_PETIT} Ses films portent le marquage CE. Nous, nous les choisissons avec vous et nous les posons.`,
  },
  {
    q: "Comment fonctionne le simulateur ?",
    a: `Vous envoyez une photo de votre pièce, vous choisissez un revêtement du catalogue Cover Styl' pour chaque surface, et une intelligence artificielle applique ce revêtement sur votre photo en ${DELAI_RENDU}. Le rendu est une illustration : le devis et les échantillons font foi pour les teintes exactes.`,
  },
];

export const FAQ_SIMULATEUR: QuestionReponse[] = [
  {
    q: "Pourquoi demandez-vous mes coordonnées avant le rendu ?",
    a: "Le rendu est gratuit. Nous demandons votre prénom, votre téléphone et votre e-mail juste avant de le lancer, sur votre photo comme sur une pièce d'exemple, pour vous rappeler et préparer votre devis, sans engagement. La ville ne sert qu'au devis : nous ne la demandons qu'à ce moment-là.",
  },
  {
    q: "Quelle photo donne le meilleur résultat ?",
    a: "Une photo prise de face, bien éclairée, qui cadre toute la pièce ou tout le meuble, sans personne dessus. Les photos d'iPhone et d'Android sont acceptées telles quelles ; nous les réduisons automatiquement avant l'envoi.",
  },
  {
    q: "Le rendu est-il fidèle ?",
    a: "Il donne une idée réaliste de l'effet d'une finition sur vos surfaces. Les teintes exactes se valident sur les échantillons que nous présentons avant la pose.",
  },
  {
    q: "Que deviennent mes photos ?",
    a: "Elles servent uniquement à produire le rendu et à préparer votre devis. Une simulation sans demande de devis est effacée après 30 jours. Le détail est dans notre politique de confidentialité.",
  },
];

const question = (liste: QuestionReponse[], q: string): QuestionReponse => {
  const trouvee = liste.find((x) => x.q === q);
  if (!trouvee) throw new Error(`Question absente de la FAQ : ${q}`);
  return trouvee;
};

/**
 * Les trois questions de l'accueil (site 4.0), telles quelles (une seule source) : ce que c'est, combien de temps, est-ce
 * que ça tient.
 */
export const QUESTIONS_ACCUEIL: QuestionReponse[] = [question(FAQ_GENERALE, "Qu'est-ce que le covering adhésif ?"), question(FAQ_GENERALE, "Combien de temps dure la pose ?"), FAQ_EAU_CHALEUR];
