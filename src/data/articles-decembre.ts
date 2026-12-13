import { DELAI_REPONSE, DUREE_POSE_TEXTE, GARANTIE_ANS } from "@/lib/offre";
import { lienSimuler } from "@/lib/liens-simulateur";
import type { BlogArticle } from "./blog-articles";

/**
 * Mission de décembre 2026 (lot 11) — quatre guides sur les cuisines que les gens veulent changer sans tout casser,
 * avec leurs mots (cuisine en chêne, en formica, « chapeau de gendarme », Ikea Faktum). Mêmes règles que les autres
 * guides : aucun montant écrit à la main (les prix viennent du CRM), les images sont des ambiances dites comme telles,
 * rien n'est inventé.
 */
const DATE = "2026-12-14";
const DATE_TEXTE = "14 décembre 2026";
const SIMULER = lienSimuler({ projet: "cuisine", depuis: "blog" });

export const ARTICLES_DECEMBRE: BlogArticle[] = [
  {
    slug: "cuisine-en-chene-moderniser-sans-changer",
    title: "Cuisine en chêne : la moderniser sans la changer",
    titreSeo: "Moderniser une cuisine en chêne sans la changer",
    excerpt: "Une cuisine en chêne massif ou plaqué des années 80-90 : la garder, la repeindre ou la recouvrir ? Ce qui marche, ce qui ne marche pas.",
    category: "Cuisine",
    date: DATE_TEXTE,
    dateIso: DATE,
    dateModifiedIso: DATE,
    readTime: "3 min",
    paire: "cuisine-merisier-apres-couleur",
    projet: "cuisine",
    content: {
      intro: "Les cuisines en chêne posées dans les années 1980 et 1990 sont souvent solides : caissons épais, façades en bois massif ou plaqué, quincaillerie qui tient. Ce qui a vieilli, c'est le style : le chêne doré ou orangé, les moulures, les vitrines à croisillons. Faut-il tout changer pour une cuisine qui fonctionne encore ?",
      sections: [
        {
          title: "Ce qui compte : l'état du bois, pas sa couleur",
          text: "Avant tout, regardez si le bois est sain : pas de partie qui gonfle sous l'évier, pas de placage qui se décolle en grand, des portes qui ferment bien. Une cuisine en chêne qui a simplement pris une teinte datée est un très bon support pour une rénovation légère.",
        },
        {
          title: "Repeindre du chêne : possible, mais long",
          text: "Le chêne est un bois ouvert et souvent verni : il faut le poncer, poser une sous-couche qui bloque les tanins, puis deux couches de finition, avec un séchage entre chaque. Les veines restent souvent visibles sous la peinture, et les arêtes s'usent vite près des poignées.",
        },
        {
          title: "Recouvrir : le choix le plus rapide",
          text: "Un revêtement adhésif se pose à chaud sur les façades nettoyées et préparées, sans démontage. On peut passer à un bois clair, à un uni mat, à un vert sauge ou à un aspect béton. Les façades planes donnent le rendu le plus net ; les moulures marquées se recouvrent aussi, avec un aspect un peu différent, ce que le devis précise sur vos photos.",
        },
        {
          title: "Ce qu'on garde, ce qu'on change",
          text: "Les caissons, les tiroirs, l'évier et l'électroménager restent. On change ce qui se voit : façades, plan de travail, crédence, et souvent les poignées. Sur l'image d'ambiance en haut de page, une cuisine en bois des années 1990 passe à une teinte unie, le plan de travail suit.",
        },
        {
          title: "Comment se fait le prix",
          text: `On facture au mètre linéaire de film posé, fourni et posé. Le devis est gratuit et arrive ${DELAI_REPONSE} après vos photos. Voici les prix que nous publions.`,
          prix: ["CUISINE"],
        },
      ],
      tip: "Photographiez une façade de face, une moulure de près et le dessous de l'évier : on voit tout de suite si le chêne peut être recouvert tel quel.",
      conclusion: `Une cuisine en chêne qui tient n'a pas besoin d'être remplacée. Si le bois est sain, un revêtement adhésif lui donne un autre style en ${DUREE_POSE_TEXTE}, garanti ${GARANTIE_ANS} ans.`,
    },
    liens: [
      { href: "/prestations/cuisine", libelle: "Le covering de cuisine : ce qu'on recouvre, nos prix" },
      { href: SIMULER, libelle: "Essayer une teinte sur la photo de ma cuisine" },
    ],
    relatedSlugs: ["cuisine-blanche-jaunie-que-faire", "covering-peinture-remplacement-comparatif", "quelle-finition-choisir"],
  },
  {
    slug: "cuisine-en-formica-que-faire",
    title: "Cuisine en formica : que faire avant de la changer ?",
    titreSeo: "Cuisine en formica : la rénover sans la changer",
    excerpt: "Le formica d'une cuisine des années 70-80 est un très bon support à recouvrir. Ce qu'il faut vérifier, et les trois options possibles.",
    category: "Cuisine",
    date: DATE_TEXTE,
    dateIso: DATE,
    dateModifiedIso: DATE,
    readTime: "3 min",
    paire: "cuisine-u-pavillon-apres-bois",
    projet: "cuisine",
    content: {
      intro: "On dit « formica » pour les cuisines en stratifié des années 1970 et 1980 : façades lisses, souvent colorées ou imitation bois, chants en aluminium ou en plastique. Elles sont increvables, mais leur couleur date. Bonne nouvelle : c'est l'une des surfaces qui se rénovent le mieux.",
      sections: [
        {
          title: "Pourquoi le formica est un bon support",
          text: "Le stratifié est lisse, stable et ne bouge pas avec l'humidité. Une fois bien dégraissé, un revêtement adhésif y accroche très bien. C'est l'inverse d'un bois brut ou d'une peinture qui s'écaille.",
        },
        {
          title: "Ce qu'il faut vérifier",
          text: "Les chants : s'ils se décollent, ils se recollent avant la pose. Les angles cassés et les éclats se reprennent souvent. Le plan de travail : un stratifié gonflé autour de l'évier ne se recouvre pas, il faut changer la partie abîmée.",
        },
        {
          title: "Trois options",
          text: "Peindre le formica demande une sous-couche d'accroche spéciale et tient mal aux endroits qu'on touche. Changer la cuisine est le chantier le plus lourd. Recouvrir les façades et le plan de travail d'un film garde les meubles et change tout ce qui se voit, en une journée pour une cuisine courante.",
        },
        {
          title: "Une idée pour une cuisine des années 80",
          text: "Sur l'image d'ambiance en haut de page, une cuisine en U de pavillon garde ses meubles ; les façades passent à un bois clair et le plan de travail suit. Un uni mat, un vert ou un aspect pierre se posent de la même façon.",
        },
        {
          title: "Comment se fait le prix",
          text: `On facture au mètre linéaire de film posé, fourni et posé. Le devis est gratuit et arrive ${DELAI_REPONSE} après vos photos. Voici les prix que nous publions.`,
          prix: ["CUISINE"],
        },
      ],
      tip: "Passez la main sur les chants et regardez autour de l'évier : ce sont les deux endroits qui disent si la cuisine se recouvre telle quelle.",
      conclusion: `Une cuisine en formica qui tient est une bonne candidate au covering : on garde ce qui fonctionne et on change l'allure, en ${DUREE_POSE_TEXTE}.`,
    },
    liens: [
      { href: "/prestations/cuisine", libelle: "Le covering de cuisine : ce qu'on recouvre, nos prix" },
      { href: SIMULER, libelle: "Essayer une teinte sur la photo de ma cuisine" },
    ],
    relatedSlugs: ["cuisine-blanche-jaunie-que-faire", "covering-adhesif-vs-peinture-cuisine", "prix-renovation-cuisine-covering"],
  },
  {
    slug: "cuisine-chapeau-de-gendarme-moderniser",
    title: "Cuisine « chapeau de gendarme » : la moderniser",
    titreSeo: "Moderniser une cuisine chapeau de gendarme",
    excerpt: "Les façades en arc dites « chapeau de gendarme » : peut-on les recouvrir, faut-il changer les portes, quelles teintes choisir ?",
    category: "Cuisine",
    date: DATE_TEXTE,
    dateIso: DATE,
    dateModifiedIso: DATE,
    readTime: "3 min",
    paire: "cuisine-maison-de-village-apres-neutre",
    projet: "cuisine",
    content: {
      intro: "On appelle « chapeau de gendarme » les façades de cuisine dont le panneau central forme un arc, très à la mode dans les années 1980 et 1990, souvent en chêne ou en imitation bois. C'est le style qui date le plus une cuisine. Trois questions reviennent : peut-on les recouvrir, faut-il changer les portes, et que choisir ?",
      sections: [
        {
          title: "Peut-on recouvrir une façade en arc ?",
          text: "Oui : le film épouse les reliefs à chaud. Mais l'arc et les moulures resteront visibles sous la nouvelle teinte : on change la couleur et la matière, pas la forme. Si c'est la forme qui vous gêne, il faut changer les portes.",
        },
        {
          title: "Changer seulement les portes",
          text: "Une solution intermédiaire : remplacer les portes cintrées par des portes planes aux mêmes dimensions, garder les caissons, puis recouvrir l'ensemble d'une même teinte. Le devis compare les deux chemins sur vos photos et vos mesures.",
        },
        {
          title: "Les teintes qui vont avec",
          text: "Sur une façade à moulures, les unis mats (vert sauge, beige, gris doux) et les bois clairs adoucissent l'arc ; les couleurs brillantes le soulignent. Sur l'image d'ambiance en haut de page, une cuisine de maison de village passe à une teinte neutre.",
        },
        {
          title: "Comment se fait le prix",
          text: `On facture au mètre linéaire de film posé, fourni et posé ; le changement de portes, s'il est choisi, est chiffré à part. Le devis est gratuit et arrive ${DELAI_REPONSE} après vos photos. Voici les prix que nous publions.`,
          prix: ["CUISINE"],
        },
      ],
      tip: "Envoyez une photo de face et une de biais d'une porte : on voit la profondeur de l'arc, et si le film suffit.",
      conclusion: "Une cuisine « chapeau de gendarme » se modernise sans tout casser : recouverte telle quelle pour changer de style, ou avec des portes planes si c'est la forme qui gêne.",
    },
    liens: [
      { href: "/prestations/cuisine", libelle: "Le covering de cuisine : ce qu'on recouvre, nos prix" },
      { href: SIMULER, libelle: "Essayer une teinte sur la photo de ma cuisine" },
    ],
    relatedSlugs: ["cuisine-en-chene-moderniser-sans-changer", "quelle-finition-choisir", "covering-peinture-remplacement-comparatif"],
  },
  {
    slug: "cuisine-ikea-faktum-renover",
    title: "Cuisine Ikea Faktum : la rénover sans tout changer",
    titreSeo: "Rénover une cuisine Ikea Faktum sans la changer",
    excerpt: "La gamme Faktum n'est plus vendue : pièces introuvables, façades usées. Recouvrir les façades existantes évite de tout changer.",
    category: "Cuisine",
    date: DATE_TEXTE,
    dateIso: DATE,
    dateModifiedIso: DATE,
    readTime: "3 min",
    paire: "cuisine-grise-brillante-apres-bois",
    projet: "cuisine",
    content: {
      intro: "Faktum a été la gamme de cuisines d'Ikea pendant des années, avant d'être remplacée. Beaucoup de foyers en ont une : les caissons tiennent, mais une façade abîmée ne se remplace plus à l'identique, et les nouvelles portes n'ont pas les mêmes dimensions. Que faire d'une cuisine Faktum qui fonctionne mais qu'on ne supporte plus ?",
      sections: [
        {
          title: "Le problème des pièces",
          text: "Les façades Faktum ont des dimensions propres à la gamme : les portes actuelles ne s'y adaptent pas sans bricolage. Changer une seule façade abîmée est donc compliqué, et changer toute la cuisine pour une porte, disproportionné.",
        },
        {
          title: "Recouvrir les façades existantes",
          text: "Un revêtement adhésif se pose sur les façades Faktum telles quelles, laquées, brillantes ou mates, après nettoyage et préparation. Toutes les façades prennent la même teinte, y compris celles qu'on n'aurait pas pu remplacer. Les caissons, les charnières et les tiroirs restent.",
        },
        {
          title: "Le plan de travail et la crédence",
          text: "Le plan de travail stratifié d'origine se recouvre aussi, s'il n'a pas gonflé autour de l'évier. La crédence peut passer à un aspect pierre ou béton. Sur l'image d'ambiance en haut de page, une cuisine grise brillante passe au bois.",
        },
        {
          title: "Comment se fait le prix",
          text: `On facture au mètre linéaire de film posé, fourni et posé. Le devis est gratuit et arrive ${DELAI_REPONSE} après vos photos. Voici les prix que nous publions.`,
          prix: ["CUISINE"],
        },
      ],
      tip: "Une façade cassée ou un chant qui part se répare souvent avant la pose : montrez-la sur une photo, le devis le précise.",
      conclusion: `Une cuisine Faktum dont les caissons tiennent n'a pas besoin d'être remplacée : recouverte, elle change de style en ${DUREE_POSE_TEXTE}, garantie ${GARANTIE_ANS} ans.`,
    },
    liens: [
      { href: "/prestations/cuisine", libelle: "Le covering de cuisine : ce qu'on recouvre, nos prix" },
      { href: SIMULER, libelle: "Essayer une teinte sur la photo de ma cuisine" },
    ],
    relatedSlugs: ["cuisine-blanche-jaunie-que-faire", "renovation-locataire-covering", "prix-renovation-cuisine-covering"],
  },
];
