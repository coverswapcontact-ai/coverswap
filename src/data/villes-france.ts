/**
 * Mission de décembre 2026 (lot 11) — les grandes villes de France : une page par ville, /renovation-cuisine/<ville>,
 * qui présente la rénovation de cuisine par revêtement adhésif et mène au simulateur et au formulaire.
 *
 * Règles strictes (pas de pages « portes d'entrée ») : un contenu propre à chaque ville (son habitat, ce qu'on y
 * rénove, ses questions), aucune fausse adresse, aucun avis, aucune réalisation inventée dans la ville. Les faits sur
 * l'offre (prix, délais, garantie) viennent de lib/offre ({NB}, {DELAI}). `secteur` : la ville est dans le secteur où
 * CoverSwap intervient lui-même (moins de 300 km de Pérols, ou la Côte d'Azur) ; ailleurs, le devis précise les
 * conditions d'intervention.
 *
 * Ajouter une ville : une entrée ici (choisie par sa population), avec un habitat et des questions qui lui sont
 * propres ; le sitemap, llms.txt et la page /zones la reprennent seuls. Vingt villes au départ.
 */

import { GARANTIE_DETAIL, PRODUIT_ENTRETIEN } from "@/lib/offre-legere";

export type VilleFrance = {
  slug: string;
  ville: string;
  region: string;
  /** Population de la commune (ordre de grandeur, Insee), pour l'ordre des pages. */
  population: number;
  secteur: boolean;
  /** Ce qui fait l'habitat de la ville (2-3 phrases propres à la ville). */
  habitat: string;
  /** Les trois rénovations les plus demandées là-bas. */
  renovations: string[];
  faq: { q: string; a: string }[];
};

export const VILLES_FRANCE: VilleFrance[] = [
  {
    slug: "paris",
    ville: "Paris",
    region: "Île-de-France",
    population: 2_100_000,
    secteur: false,
    habitat:
      "À Paris, la cuisine est souvent une petite pièce en longueur ou un coin ouvert sur le séjour, dans un immeuble haussmannien ou des années 30, au cinquième sans ascenseur ou avec une cabine minuscule. Remplacer une cuisine y coûte cher en manutention autant qu'en meubles. Le covering évite tout ce qui se porte dans l'escalier : on garde les caissons et on recouvre ce qui se voit.",
    renovations: ["Façades de cuisine étroite, du sol au plafond", "Plan de travail et crédence d'une cuisine ouverte", "Portes de placard et de dressing"],
    faq: [
      { q: "Peut-on rénover une cuisine dans un immeuble sans ascenseur ?", a: "Oui : le revêtement arrive en rouleaux, rien d'encombrant ne monte ni ne descend, et il n'y a pas de gravats à évacuer." },
      { q: "Faut-il prévenir la copropriété ?", a: "Non pour la cuisine d'un appartement : le covering ne touche ni aux parties communes, ni aux réseaux d'eau ou d'électricité." },
      { q: "Intervenez-vous à Paris ?", a: "Nous traitons les demandes de toute la France. Envoyez vos photos ou faites la simulation : le devis vous répond {DELAI} et précise les conditions d'intervention à Paris." },
    ],
  },
  {
    slug: "marseille",
    ville: "Marseille",
    region: "Provence-Alpes-Côte d'Azur",
    population: 870_000,
    secteur: true,
    habitat:
      "À Marseille, on rénove aussi bien la cuisine d'un « trois-fenêtres marseillais » du centre que celle d'un appartement des grandes résidences des années 60-70, avec vue sur la mer ou les collines. Les cuisines d'origine y ont souvent trente ans et plus. Le covering les modernise en une journée, sans travaux bruyants dans l'immeuble.",
    renovations: ["Cuisine des années 70-80 en formica ou en bois", "Plan de travail carrelé, à recouvrir d'un aspect pierre ou béton", "Salle de bain au carrelage daté"],
    faq: [
      { q: "Peut-on recouvrir un plan de travail carrelé ?", a: "Oui, si les carreaux sont bien fixés : les joints sont lissés, puis le film est posé. Le résultat est un plan uni, plus facile à nettoyer." },
      { q: "Le revêtement supporte-t-il la chaleur de l'été ?", a: "Oui dans une cuisine habitée ; seule la proximité directe d'une source de chaleur se protège." },
      { q: "Intervenez-vous à Marseille ?", a: "Oui, Marseille fait partie du secteur où nous intervenons nous-mêmes. Le devis, gratuit, vous répond {DELAI}." },
    ],
  },
  {
    slug: "lyon",
    ville: "Lyon",
    region: "Auvergne-Rhône-Alpes",
    population: 520_000,
    secteur: true,
    habitat:
      "Lyon compte beaucoup d'appartements anciens : les grands volumes des immeubles de canuts à la Croix-Rousse, les immeubles de la Presqu'île, et des copropriétés plus récentes vers Part-Dieu ou Gerland. Dans un ancien à hauts plafonds, la cuisine monte souvent haut, et la changer demande échafaudage et menuisier. Le covering garde les meubles et habille les façades, même les plus hautes.",
    renovations: ["Cuisine haute d'appartement ancien", "Façades blanches jaunies d'une cuisine des années 2000", "Portes et placards intégrés"],
    faq: [
      { q: "Peut-on recouvrir des façades très hautes ?", a: "Oui : le film se pose en lés continus ; les façades hautes demandent seulement plus de temps de pose, indiqué dans le devis." },
      { q: "Une cuisine blanche qui a jauni se rattrape-t-elle ?", a: "Oui, c'est l'un des cas les plus fréquents : le film recouvre la façade jaunie d'une couleur neuve, unie ou bois." },
      { q: "Intervenez-vous à Lyon ?", a: "Oui, Lyon est dans notre secteur d'intervention. Le devis est gratuit et vous répond {DELAI}." },
    ],
  },
  {
    slug: "toulouse",
    ville: "Toulouse",
    region: "Occitanie",
    population: 510_000,
    secteur: true,
    habitat:
      "À Toulouse, la brique rose des maisons toulousaines côtoie de nombreux logements récents en périphérie. Dans une maison toulousaine, la cuisine est souvent dans une pièce de l'arrière, rénovée il y a vingt ou trente ans ; dans les résidences récentes, ce sont des cuisines de promoteur blanches ou grises qu'on veut personnaliser. Le covering répond aux deux en une journée.",
    renovations: ["Cuisine de maison toulousaine en bois foncé", "Cuisine de promoteur à personnaliser (bois clair, vert, béton)", "Îlot et plan de travail"],
    faq: [
      { q: "Peut-on recouvrir un îlot central ?", a: "Oui : façades, côtés et plan de l'îlot se recouvrent comme le reste de la cuisine." },
      { q: "Combien de teintes sont disponibles ?", a: "{NB} finitions Cover Styl' : bois, pierre, béton, métal, unis mats ou brillants. La simulation en ligne les essaie sur votre photo." },
      { q: "Intervenez-vous à Toulouse ?", a: "Oui, Toulouse est dans notre secteur d'intervention. Le devis vous répond {DELAI}." },
    ],
  },
  {
    slug: "nice",
    ville: "Nice",
    region: "Provence-Alpes-Côte d'Azur",
    population: 345_000,
    secteur: true,
    habitat:
      "À Nice, beaucoup d'appartements sont dans des immeubles Belle Époque ou des résidences des années 60 et 70, souvent avec des cuisines compactes. Les résidences secondaires y sont nombreuses : on veut une cuisine refaite sans y passer des semaines de travaux. Le covering se pose en une journée et résiste à l'air marin.",
    renovations: ["Cuisine compacte d'appartement", "Cuisine de résidence secondaire à rafraîchir entre deux séjours", "Salle de bain et meuble vasque"],
    faq: [
      { q: "Le revêtement tient-il en bord de mer ?", a: "Oui : il est étanche et ne craint ni l'humidité de l'air ni le sel ; il se nettoie comme une façade classique." },
      { q: "Peut-on rénover sans être sur place tous les jours ?", a: "Oui : la pose d'une cuisine courante tient en une journée, et le devis se prépare à distance sur photos." },
      { q: "Intervenez-vous à Nice et sur la Côte d'Azur ?", a: "Oui, toute la Côte d'Azur fait partie de notre secteur d'intervention. Le devis vous répond {DELAI}." },
    ],
  },
  {
    slug: "nantes",
    ville: "Nantes",
    region: "Pays de la Loire",
    population: 325_000,
    secteur: false,
    habitat:
      "Nantes mêle immeubles anciens en tuffeau du centre, maisons de ville nantaises et quartiers neufs comme l'île de Nantes. Les maisons de ville ont souvent une cuisine refaite dans les années 90, en chêne ou en stratifié, solide mais démodée. Le covering change son aspect sans toucher aux caissons.",
    renovations: ["Cuisine en chêne des années 90", "Crédence et plan de travail", "Placards et portes intérieures"],
    faq: [
      { q: "Une cuisine en chêne peut-elle devenir claire ou colorée ?", a: "Oui : le film recouvre le chêne d'un bois clair, d'un uni mat ou d'un vert, au choix. Les moulures marquées se recouvrent aussi, avec un rendu un peu différent." },
      { q: "Combien de temps dure la pose d'une cuisine à Nantes ?", a: "Une journée pour une cuisine courante, sans poussière ni gravats." },
      { q: "Intervenez-vous à Nantes ?", a: "Nous traitons les demandes de toute la France ; le devis, gratuit, vous répond {DELAI} et précise les conditions d'intervention à Nantes." },
    ],
  },
  {
    slug: "strasbourg",
    ville: "Strasbourg",
    region: "Grand Est",
    population: 290_000,
    secteur: false,
    habitat:
      "À Strasbourg, on rénove des appartements dans les maisons à colombages du centre, dans les immeubles de la Neustadt aux grandes pièces, et dans des copropriétés plus récentes. Les cuisines anciennes y sont souvent en bois massif. Le covering les modernise sans démontage, ce qui compte dans un immeuble ancien aux escaliers étroits.",
    renovations: ["Cuisine en bois massif d'appartement ancien", "Façades et plan de travail de cuisine ouverte", "Meubles et portes"],
    faq: [
      { q: "Le bois massif se recouvre-t-il ?", a: "Oui, s'il est sain, sec et bien fixé. Un léger égrenage prépare parfois la surface : le devis le précise." },
      { q: "Peut-on garder l'électroménager ?", a: "Oui : seules les surfaces visibles changent, l'électroménager et les caissons restent." },
      { q: "Intervenez-vous à Strasbourg ?", a: "Nous traitons les demandes de toute la France ; le devis vous répond {DELAI} et précise les conditions d'intervention." },
    ],
  },
  {
    slug: "bordeaux",
    ville: "Bordeaux",
    region: "Nouvelle-Aquitaine",
    population: 260_000,
    secteur: false,
    habitat:
      "Bordeaux, c'est l'échoppe bordelaise, maison de plain-pied tout en longueur, et les immeubles en pierre blonde du centre. Dans une échoppe, la cuisine est souvent au fond, ouverte sur le jardin ; on veut la moderniser sans casser. Le covering recouvre façades, plan de travail et crédence en une journée.",
    renovations: ["Cuisine d'échoppe ouverte sur le jardin", "Cuisine d'appartement en pierre", "Plan de travail aspect bois ou béton"],
    faq: [
      { q: "Le covering convient-il à une cuisine ouverte sur le séjour ?", a: "Oui : on peut accorder la cuisine aux autres meubles de la pièce, avec la même finition sur les portes ou un buffet." },
      { q: "Quel entretien ensuite ?", a: `Le même qu'une façade classique : un chiffon doux et ${PRODUIT_ENTRETIEN}.` },
      { q: "Intervenez-vous à Bordeaux ?", a: "Nous traitons les demandes de toute la France ; le devis, gratuit, précise les conditions d'intervention à Bordeaux." },
    ],
  },
  {
    slug: "lille",
    ville: "Lille",
    region: "Hauts-de-France",
    population: 235_000,
    secteur: false,
    habitat:
      "À Lille et dans la métropole, la maison mitoyenne en brique est la règle : maisons de courée, maisons 1930, maisons de ville sur deux niveaux. La cuisine est souvent une petite pièce à l'arrière, refaite plusieurs fois. Le covering permet de lui donner un coup de neuf sans travaux, et de choisir une teinte qui éclaire la pièce.",
    renovations: ["Petite cuisine de maison mitoyenne", "Façades foncées à éclaircir", "Escalier et portes intérieures"],
    faq: [
      { q: "Une petite cuisine sombre peut-elle paraître plus claire ?", a: "Oui : un uni clair mat ou un bois clair sur les façades et la crédence change beaucoup la lumière de la pièce." },
      { q: "Peut-on recouvrir les portes intérieures ?", a: "Oui, les portes et les placards se recouvrent comme les façades de cuisine." },
      { q: "Intervenez-vous à Lille ?", a: "Nous traitons les demandes de toute la France ; le devis vous répond {DELAI} et précise les conditions d'intervention." },
    ],
  },
  {
    slug: "rennes",
    ville: "Rennes",
    region: "Bretagne",
    population: 225_000,
    secteur: false,
    habitat:
      "Rennes a un centre historique de maisons à pans de bois, beaucoup d'appartements étudiants et des quartiers récents. Les propriétaires bailleurs y rénovent souvent des cuisines de studio entre deux locations : il faut aller vite et sans gros budget. Le covering refait une kitchenette en quelques heures.",
    renovations: ["Kitchenette de studio entre deux locations", "Cuisine de maison de ville", "Salle d'eau et meuble vasque"],
    faq: [
      { q: "Le covering est-il adapté à un logement loué ?", a: "Oui : il rafraîchit une cuisine rapidement, et il est aussi la solution des locataires, avec l'accord du propriétaire, quand les façades sont en stratifié ou en mélaminé en bon état." },
      { q: "Combien de temps pour une kitchenette ?", a: "Quelques heures pour une kitchenette de studio ; une journée pour une cuisine courante." },
      { q: "Intervenez-vous à Rennes ?", a: "Nous traitons les demandes de toute la France ; le devis précise les conditions d'intervention à Rennes." },
    ],
  },
  {
    slug: "toulon",
    ville: "Toulon",
    region: "Provence-Alpes-Côte d'Azur",
    population: 180_000,
    secteur: true,
    habitat:
      "À Toulon, les appartements des immeubles du centre ancien et des résidences tournées vers la rade ont souvent des cuisines d'origine. Beaucoup de logements sont loués ou servent de résidences secondaires. Le covering les remet au goût du jour en une journée, sans les rendre inutilisables pendant des semaines.",
    renovations: ["Cuisine d'appartement de résidence", "Plan de travail et crédence", "Salle de bain"],
    faq: [
      { q: "Peut-on rénover une salle de bain avec ce revêtement ?", a: "Oui pour le carrelage mural hors projection directe, les meubles et les portes ; le devis précise ce qui est possible dans la douche." },
      { q: "Le film résiste-t-il à l'humidité ?", a: "Oui, il est étanche ; une salle de bain bien ventilée lui convient." },
      { q: "Intervenez-vous à Toulon ?", a: "Oui, Toulon est dans notre secteur d'intervention. Le devis vous répond {DELAI}." },
    ],
  },
  {
    slug: "reims",
    ville: "Reims",
    region: "Grand Est",
    population: 180_000,
    secteur: false,
    habitat:
      "Reims a été en grande partie reconstruite après 1918 : maisons et immeubles Art déco, maisons rémoises de briques et de pierre, puis des quartiers des années 60-70. Les cuisines y sont souvent étroites. Le covering les rénove sans changer la distribution, et permet de jouer avec les teintes de l'époque, comme les verts ou les bois clairs.",
    renovations: ["Cuisine étroite de maison rémoise", "Façades Art déco à rafraîchir", "Plan de travail aspect pierre"],
    faq: [
      { q: "Peut-on choisir une teinte « rétro » ?", a: "Oui : parmi {NB} finitions, on trouve des verts, des terracotta, des bois blonds et des unis qui vont avec un intérieur ancien." },
      { q: "Le résultat se voit-il avant la pose ?", a: "Oui, la simulation en ligne applique la teinte sur la photo de votre cuisine." },
      { q: "Intervenez-vous à Reims ?", a: "Nous traitons les demandes de toute la France ; le devis précise les conditions d'intervention à Reims." },
    ],
  },
  {
    slug: "saint-etienne",
    ville: "Saint-Étienne",
    region: "Auvergne-Rhône-Alpes",
    population: 175_000,
    secteur: true,
    habitat:
      "Saint-Étienne compte beaucoup d'immeubles du XIXe siècle aux appartements spacieux, et des logements des années 60 et 70. Les cuisines y ont souvent vieilli sans être abîmées : le cas idéal pour le covering, qui garde les meubles et ne change que ce qui se voit, pour un budget bien inférieur à une cuisine neuve.",
    renovations: ["Cuisine d'appartement ancien à hauts plafonds", "Cuisine des années 70", "Portes et placards"],
    faq: [
      { q: "Le covering coûte-t-il moins cher qu'une cuisine neuve ?", a: "En général oui, car les caissons, l'électroménager et la plomberie restent ; le devis détaille le prix surface par surface." },
      { q: "Combien de temps pour avoir un devis ?", a: "Vous recevez un devis détaillé {DELAI} à partir de vos photos ou de votre simulation." },
      { q: "Intervenez-vous à Saint-Étienne ?", a: "Oui, Saint-Étienne est dans notre secteur d'intervention." },
    ],
  },
  {
    slug: "le-havre",
    ville: "Le Havre",
    region: "Normandie",
    population: 165_000,
    secteur: false,
    habitat:
      "Le centre du Havre, reconstruit par Auguste Perret après la guerre, offre des appartements en béton aux volumes réguliers, avec des cuisines souvent d'origine ou refaites dans les années 80. Le covering s'accorde bien à cette architecture : bétons, unis mats et bois clairs, posés en une journée sur les meubles existants.",
    renovations: ["Cuisine d'appartement de la reconstruction", "Façades et plan de travail aspect béton", "Placards intégrés"],
    faq: [
      { q: "Peut-on avoir un aspect béton sans béton ?", a: "Oui : plusieurs finitions Cover Styl' reproduisent le béton ciré ou brut, au toucher comme à l'œil." },
      { q: "Le film se pose-t-il sur des placards intégrés ?", a: "Oui, sur les portes de placard comme sur les façades de cuisine." },
      { q: "Intervenez-vous au Havre ?", a: "Nous traitons les demandes de toute la France ; le devis précise les conditions d'intervention." },
    ],
  },
  {
    slug: "grenoble",
    ville: "Grenoble",
    region: "Auvergne-Rhône-Alpes",
    population: 155_000,
    secteur: true,
    habitat:
      "À Grenoble, une grande partie des logements date des années 60 et 70 : copropriétés, grands ensembles, appartements d'étudiants et de chercheurs. Les cuisines y sont souvent fonctionnelles mais datées. Le covering les modernise vite, ce que les propriétaires bailleurs apprécient entre deux locations.",
    renovations: ["Cuisine de copropriété des années 70", "Kitchenette de studio", "Salle de bain"],
    faq: [
      { q: "Combien de temps la pose immobilise-t-elle la cuisine ?", a: "Une journée pour une cuisine courante ; la cuisine sert le soir même." },
      { q: "Faut-il l'accord de la copropriété à Grenoble ?", a: "Non : rien ne touche aux parties communes ni aux réseaux." },
      { q: "Intervenez-vous à Grenoble ?", a: "Oui, Grenoble est dans notre secteur d'intervention. Le devis vous répond {DELAI}." },
    ],
  },
  {
    slug: "dijon",
    ville: "Dijon",
    region: "Bourgogne-Franche-Comté",
    population: 160_000,
    secteur: false,
    habitat:
      "Dijon a un centre ancien de maisons à pans de bois et d'hôtels particuliers, entouré de quartiers résidentiels plus récents. Dans les appartements anciens, la cuisine a souvent été installée dans une pièce qui n'était pas prévue pour : la changer est compliqué. Le covering transforme l'existant, sans démonter.",
    renovations: ["Cuisine d'appartement ancien", "Façades en bois à moderniser", "Crédence et plan de travail"],
    faq: [
      { q: "Peut-on recouvrir une crédence carrelée ?", a: "Oui, si le carrelage est bien fixé : les joints sont lissés, puis le film donne une crédence pleine, sans joints à nettoyer." },
      { q: "Quelle durée de vie pour le revêtement ?", a: `Sa tenue dépend surtout d'un usage normal et d'un entretien simple. ${GARANTIE_DETAIL}` },
      { q: "Intervenez-vous à Dijon ?", a: "Nous traitons les demandes de toute la France ; le devis précise les conditions d'intervention à Dijon." },
    ],
  },
  {
    slug: "angers",
    ville: "Angers",
    region: "Pays de la Loire",
    population: 157_000,
    secteur: false,
    habitat:
      "À Angers, les maisons de tuffeau et d'ardoise voisinent avec des pavillons et des appartements récents. Les cuisines de maison y ont souvent une vingtaine d'années, en chêne ou en stratifié imitation bois. Le covering garde leur solidité et change leur style : unis doux, bois clairs, verts.",
    renovations: ["Cuisine de maison en chêne", "Cuisine en stratifié imitation bois", "Portes intérieures"],
    faq: [
      { q: "Un stratifié imitation bois se recouvre-t-il ?", a: "Oui, c'est un très bon support une fois dégraissé ; les chants abîmés sont repris avant la pose." },
      { q: "Combien de finitions au choix ?", a: "{NB} finitions Cover Styl', à essayer sur la photo de votre cuisine avec la simulation." },
      { q: "Intervenez-vous à Angers ?", a: "Nous traitons les demandes de toute la France ; le devis précise les conditions d'intervention." },
    ],
  },
  {
    slug: "clermont-ferrand",
    ville: "Clermont-Ferrand",
    region: "Auvergne-Rhône-Alpes",
    population: 147_000,
    secteur: true,
    habitat:
      "Le centre de Clermont-Ferrand, bâti en pierre de Volvic sombre, abrite des appartements anciens aux pièces hautes ; autour, maisons et résidences plus récentes. Dans un intérieur à la lumière parfois rare, les teintes claires du covering font beaucoup pour une cuisine.",
    renovations: ["Cuisine d'appartement ancien du centre", "Façades foncées à éclaircir", "Plan de travail"],
    faq: [
      { q: "Quelle teinte pour une cuisine peu lumineuse ?", a: "Un uni clair mat, un bois blond ou un blanc cassé renvoient la lumière ; la simulation permet de comparer sur votre photo." },
      { q: "La pose abîme-t-elle les meubles ?", a: "Non : le film se pose sur la façade préparée, sans démontage ni perçage." },
      { q: "Intervenez-vous à Clermont-Ferrand ?", a: "Oui, Clermont-Ferrand est dans notre secteur d'intervention." },
    ],
  },
  {
    slug: "aix-en-provence",
    ville: "Aix-en-Provence",
    region: "Provence-Alpes-Côte d'Azur",
    population: 147_000,
    secteur: true,
    habitat:
      "À Aix-en-Provence, on rénove la cuisine d'un appartement du centre ancien, d'une maison de campagne aixoise ou d'une résidence récente. Les intérieurs y appellent souvent des teintes pierre, sable, bois naturel. Le covering les apporte sans travaux, en une journée.",
    renovations: ["Cuisine de maison provençale", "Plan de travail aspect pierre", "Cuisine d'appartement du centre"],
    faq: [
      { q: "Existe-t-il des finitions pierre et bois naturel ?", a: "Oui, de nombreuses finitions Cover Styl' imitent la pierre, le travertin, le chêne ou le noyer." },
      { q: "Combien de temps pour un devis ?", a: "Le devis détaillé vous répond {DELAI}, à partir de vos photos ou de votre simulation." },
      { q: "Intervenez-vous à Aix-en-Provence ?", a: "Oui, Aix-en-Provence est dans notre secteur d'intervention." },
    ],
  },
  {
    slug: "brest",
    ville: "Brest",
    region: "Bretagne",
    population: 140_000,
    secteur: false,
    habitat:
      "Brest a été reconstruite après 1944 : immeubles de la reconstruction aux appartements réguliers, puis quartiers des années 60 et 70. Le climat y est humide : on cherche des finitions faciles à entretenir. Le revêtement Cover Styl' est étanche et se nettoie comme une façade classique.",
    renovations: ["Cuisine d'appartement de la reconstruction", "Salle de bain humide", "Placards"],
    faq: [
      { q: "Le revêtement convient-il à un climat humide ?", a: "Oui : il est étanche ; une cuisine ou une salle de bain ventilée normalement lui convient." },
      { q: "Faut-il démonter les meubles ?", a: "Non : le film se pose sur place, sur les façades existantes." },
      { q: "Intervenez-vous à Brest ?", a: "Nous traitons les demandes de toute la France ; le devis précise les conditions d'intervention à Brest." },
    ],
  },
];

export function villeFrance(slug: string): VilleFrance | undefined {
  return VILLES_FRANCE.find((v) => v.slug === slug);
}
