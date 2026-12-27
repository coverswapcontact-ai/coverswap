/**
 * Les faits officiels sur Cover Styl', le fabricant des films, relus sur son site le 27/12/2026. Règle de Lucas : en
 * petit, au bas des fiches de matière, au bas d'un seul guide, et dans la FAQ ; jamais sur l'accueil ni sur une page
 * principale (testé : `app/affirmations.test.ts`). Un fait qui change là-bas se corrige ici.
 */
export const SOURCES_FABRICANT = {
  /** « 40 ans », « certifié B Corp depuis 2025 ». */
  accueil: "https://coverstyl.com/fr/",
  /** Retrait par support, film sur film, joints, silicone, entretien, température de pose, chutes, stock. */
  faq: "https://coverstyl.com/fr/faq/",
  /** Film sur film : l'état de la première couche. */
  filmSurFilm: "https://coverstyl.com/fr/blog/post/can-you-put-vinyl-wrap-on-top-of-vinyl-wrap/",
} as const;

export const FABRICANT_EN_PETIT = "Cover Styl', le fabricant : 40 ans de métier, certifié B Corp depuis 2025.";
