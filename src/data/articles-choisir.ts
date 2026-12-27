import { DELAI_REPONSE, DUREE_POSE_TEXTE } from "@/lib/offre";
import { FABRICANT_EN_PETIT } from "./faits-fabricant";
import type { BlogArticle } from "./blog-articles";

/**
 * 27/12/2026 — deux guides, pour deux questions qu'aucune page ne portait (`docs/SEO.md`, carte des intentions) : poser
 * soi-même ou faire poser ; garder ses meubles, et les films sans PVC. Mêmes règles que les autres guides : aucun
 * montant, rien d'inventé, une image d'ambiance dite comme telle. Faits du fabricant : `data/faits-fabricant` (sources).
 */
const DATE = "2026-12-27";
const DATE_TEXTE = "27 décembre 2026";

export const ARTICLES_CHOISIR: BlogArticle[] = [
  {
    slug: "poser-adhesif-soi-meme-ou-faire-poser",
    title: "Adhésif pour meubles : le poser ou le faire poser ?",
    titreSeo: "Poser un adhésif soi-même ou faire poser ?",
    excerpt: "Une étagère, un tiroir : on peut essayer. Une cuisine, un plan de travail : c'est un métier. Ce qui est à votre portée, et ce qui se rate souvent.",
    category: "Déroulement",
    date: DATE_TEXTE,
    dateIso: DATE,
    dateModifiedIso: DATE,
    readTime: "3 min",
    imagePreparee: "outils-pose",
    content: {
      intro: "Oui, on peut poser un film adhésif soi-même. Sur un petit meuble plat, c'est même un bon début. Sur une cuisine entière, les angles et les découpes ne pardonnent pas. Voici comment savoir de quel côté vous êtes.",
      sections: [
        {
          title: "Ce que vous pouvez tenter",
          text: "Une étagère, une façade de tiroir, le dessus d'une commode : une surface plate, lisse, en bon état, sans rien à contourner. Si vous ratez, vous perdez un morceau de film, pas une cuisine.\n\nCover Styl' publie des tutoriels pour s'y mettre. Le fabricant conseille quand même de se former, ou de passer par un poseur.",
        },
        {
          title: "Ce qui demande la main",
          text: "Les angles et les chants, d'abord. Le film se chauffe pour en épouser la forme : pas assez, il se relève ; trop, il s'étire et le dessin se déforme.\n\nEnsuite, tout ce qu'il faut contourner : un évier, une prise, une robinetterie. Et les raccords : un veinage de bois ou de marbre doit se suivre d'une porte à l'autre, sinon on ne voit que ça.",
          image: "detail-chant",
        },
        {
          title: "Le support compte plus que le geste",
          text: "Propre, dégraissé, sec et lisse : le film montre tout ce qu'il recouvre. Un grain de poussière fait une bosse, un reste de gras fait décoller un bord. Un panneau gonflé par l'eau ne se rattrape pas.\n\nTravaillez dans une pièce tempérée, entre 15 et 25 °C : c'est la plage que donne le fabricant.",
        },
        {
          title: "Une erreur se rattrape, une fois ou deux",
          text: "Sur une surface lisse, un film posé de travers se décolle et se repose. Mais à chaque essai, la colle perd de sa force. Mieux vaut un morceau neuf qu'un troisième essai.",
        },
        {
          title: "Combien de film prévoir",
          text: "Plus que la surface à couvrir : le fabricant conseille d'ajouter environ 20 % pour les chutes. La plupart des rouleaux font 122 cm de large, et un bois se pose toujours dans le même sens. Dessinez vos morceaux sur papier avant de couper.",
        },
        {
          title: "Quand nous appeler",
          text: `Pour une cuisine complète, un plan de travail, une salle de bain, ou une pièce qui doit resservir le soir même. Nous venons avec le film, nous préparons les surfaces et nous posons : ${DUREE_POSE_TEXTE} pour une cuisine courante. Le devis est gratuit et arrive ${DELAI_REPONSE}.`,
        },
      ],
      tip: "Avant de couper dans le beau film, entraînez-vous sur l'intérieur d'une porte de placard : un angle, un chant, et vous saurez.",
      conclusion: "Un petit meuble plat : essayez. Des angles, de l'eau, des raccords, ou une pièce dont vous avez besoin tous les jours : faites poser. Dans les deux cas, choisissez la teinte sur un vrai échantillon.",
    },
    liens: [
      { href: "/blog/comment-se-passe-une-pose-de-covering", libelle: "Comment se passe une pose, étape par étape" },
      { href: "/prestations/meubles", libelle: "Le covering de meubles : ce qu'on recouvre, le prix" },
    ],
    relatedSlugs: ["comment-se-passe-une-pose-de-covering", "prix-renovation-cuisine-covering", "covering-adhesif-vs-peinture-cuisine"],
  },
  {
    slug: "garder-ses-meubles-sans-les-jeter",
    title: "Garder ses meubles au lieu de les jeter : ce que change un covering",
    titreSeo: "Garder ses meubles avec un film, même sans PVC",
    excerpt: "Recouvrir plutôt que remplacer : ce qu'on évite de jeter, de quoi est fait le film, les teintes sans PVC, et les cas où il vaut mieux changer.",
    category: "Écologie",
    date: DATE_TEXTE,
    dateIso: DATE,
    dateModifiedIso: DATE,
    readTime: "3 min",
    paire: "buffet-salle-a-manger-apres-neutre",
    content: {
      intro: "Un meuble solide part souvent à la benne pour une seule raison : il a vieilli de visage. Le recouvrir évite de le jeter. Est-ce que ça en fait un geste écologique ? En partie. Voici ce qu'on peut dire honnêtement.",
      sections: [
        {
          title: "Ce qui ne part pas à la benne",
          text: "Quand on change une cuisine, on jette les portes et le plan, et souvent des caissons qui tenaient encore. Quand on la recouvre, tout reste en place : caissons, portes, tiroirs, poignées, carrelage. Il part des chutes de film, et c'est à peu près tout.\n\nC'est là qu'est le vrai gain : le meuble le moins gourmand est celui qu'on a déjà.",
        },
        {
          title: "De quoi est fait le film",
          text: "D'un plastique, le PVC, pour la plupart des teintes. Ce n'est pas une matière naturelle, même quand elle imite le bois ou la pierre, et nous ne dirons pas le contraire. Mais c'est une feuille, le plus souvent de moins d'un demi-millimètre, à la place de panneaux entiers.",
        },
        {
          title: "Les teintes sans PVC",
          text: "Cover Styl' fait une quinzaine de teintes dans un autre plastique, le polypropylène : des bois, des unis blancs, noirs et colorés, deux marbres, deux bétons. Le dessin est celui de la teinte d'origine.\n\nDeux différences à connaître avant de choisir. Le fabricant les garantit 5 ans, contre 10 pour la plupart des autres. Et si on les retire un jour, un peu de colle peut rester sur le support.",
        },
        {
          title: "Et l'air de la maison ?",
          text: "La plupart des teintes ont été mesurées par le fabricant, avec la meilleure note : elles dégagent très peu de choses dans l'air d'une pièce. Les autres n'ont pas de mesure publiée. La fiche de chaque matière le dit, dans un sens ou dans l'autre.\n\nIl n'y a pas de peinture, donc rien à aérer pendant des jours.",
        },
        {
          title: "Quand il vaut mieux remplacer",
          text: "Un panneau gonflé par l'eau, un caisson qui ne tient plus, une porte fendue : le film ne répare rien. Changez la pièce abîmée et gardez le reste. Recouvertes de la même teinte, une façade neuve et des anciennes vont ensemble.",
        },
        {
          title: "Et dans quelques années ?",
          text: "Vous pourrez changer de teinte sans changer de meuble. Selon le support, le film se retire ou se recouvre. Le buffet de l'image d'ambiance en haut de page peut encore changer de style plus d'une fois.",
        },
      ],
      conclusion: "Si le meuble est sain, le garder est le meilleur point de départ. Le film reste un plastique, en petite quantité ; il existe en version sans PVC. Et si le meuble est fatigué, on vous le dira avant de le recouvrir.",
    },
    liens: [
      { href: "/matieres/bois/PF-AG14", libelle: "Un chêne sans PVC : Natural Oak" },
      { href: "/matieres/pierre/PF-NE31", libelle: "Un marbre blanc sans PVC : Statuary White" },
      { href: "/prestations/meubles", libelle: "Le covering de meubles : ce qu'on recouvre, le prix" },
    ],
    mentions: `Mentions du fabricant : émissions dans l'air intérieur classées A+ pour les références mesurées, marquage CE. ${FABRICANT_EN_PETIT}`,
    relatedSlugs: ["covering-peinture-remplacement-comparatif", "covering-adhesif-durabilite", "renovation-locataire-covering"],
  },
];
