import type { Zone } from "./zones";

/**
 * Mission de décembre 2026 (lot 11) — les villes ajoutées : cinq communes de la métropole de Montpellier et du
 * Lunellois (le secteur de Pérols), et Nancy avec quatre communes du Grand Nancy, où CoverSwap a une clientèle.
 *
 * Règle d'or, comme les autres zones : rien d'inventé. Aucun chantier, client, adresse ni avis dans ces villes ; les
 * quartiers et l'habitat cités sont des repères connus de chaque commune ; délais et garanties viennent de lib/offre
 * ({NB}, {DELAI}). À Nancy, aucune adresse n'est donnée (la fiche Google y est en zone desservie, adresse masquée).
 */

export const ZONES_HERAULT_AJOUTS: Zone[] = [
  {
    slug: "palavas-les-flots",
    ville: "Palavas-les-Flots",
    codePostal: "34250",
    distanceKm: 6,
    lat: 43.5286,
    lng: 3.9281,
    quartiers: ["Rive gauche", "Rive droite", "Les Quatre-Canaux", "Le port de plaisance", "Le front de mer"],
    intro:
      "À Palavas-les-Flots, beaucoup de cuisines sont celles d'appartements de vacances ou de résidences secondaires : petites, très utilisées l'été, exposées au sel et à l'humidité de l'air marin. Le covering adhésif Cover Styl' est fait pour ce cas : on garde les caissons, on recouvre les façades, le plan de travail et la crédence, et la cuisine change d'allure en une journée, sans travaux à organiser entre deux locations.\nLe film résiste à l'eau et se nettoie comme une façade classique. Pour un appartement loué en saison, la pose se cale hors saison ou entre deux séjours. Vous lancez la simulation en ligne avec une photo, vous recevez le devis {DELAI}, et la date de pose se choisit avec vous.",
    pourquoi:
      "Palavas est à quelques minutes de Pérols : la visite, la prise de mesures et la pose se font sans frais de déplacement à prévoir en plus. Nous connaissons les contraintes des résidences du bord de mer (accès, stationnement en saison, copropriétés).",
    habitat: "Studios et deux-pièces de résidences de vacances, appartements face à la mer, maisons de la rive gauche, locaux commerciaux du front de mer",
    faqLocale: [
      {
        q: "Le revêtement tient-il dans un appartement en bord de mer ?",
        a: "Oui. Le film Cover Styl' est étanche et ne craint ni l'humidité de l'air ni le sel ; il se nettoie au savon doux ou avec un nettoyant au pH neutre. Comme pour toute rénovation, on évite simplement de le poser juste au-dessus d'une source de chaleur directe sans protection.",
      },
      {
        q: "Peut-on rénover la cuisine d'une location saisonnière entre deux séjours ?",
        a: "Oui : une cuisine courante se pose en une journée, sans gravats ni odeur de peinture. La date se cale hors saison ou entre deux locations.",
      },
      {
        q: "Combien de temps pour avoir un devis à Palavas ?",
        a: "Vous recevez un devis détaillé {DELAI} à partir de vos photos ou de votre simulation en ligne. Il est gratuit et sans engagement.",
      },
    ],
  },
  {
    slug: "grabels",
    ville: "Grabels",
    codePostal: "34790",
    distanceKm: 18,
    lat: 43.6483,
    lng: 3.7986,
    quartiers: ["Le centre du village", "La Valsière", "Le secteur d'Euromédecine"],
    intro:
      "À Grabels, on rénove surtout des maisons : des villas des années 80 et 90 aux cuisines encore en chêne ou en stratifié, et des maisons plus récentes des nouveaux quartiers dont les façades blanches ont pris un ton jaune. Changer toute la cuisine coûte cher et immobilise la maison des semaines ; recouvrir les façades et le plan de travail avec un revêtement adhésif Cover Styl' garde ce qui fonctionne et change ce qui se voit, en une journée.\nLe choix se fait parmi près de {NB} finitions : bois clairs, bétons, unis mats. La simulation en ligne montre le résultat sur la photo de votre cuisine, et le devis arrive {DELAI}.",
    pourquoi:
      "Grabels est à une vingtaine de minutes de Pérols par l'ouest de Montpellier. Une visite pour les mesures est proposée quand le projet le demande ; sinon les photos suffisent pour un devis précis.",
    habitat: "Villas des années 80-90 du village, maisons récentes de La Valsière, appartements proches d'Euromédecine",
    faqLocale: [
      {
        q: "Ma cuisine en chêne des années 90 peut-elle être recouverte ?",
        a: "Oui, si les façades sont saines et bien fixées. Les moulures se recouvrent aussi, mais le rendu est plus net sur des façades planes : le devis le précise après les photos.",
      },
      {
        q: "Faut-il vider la cuisine pour la pose ?",
        a: "Il suffit de dégager le plan de travail et l'accès aux façades. La pose se fait en une journée pour une cuisine courante ; la cuisine sert le soir même.",
      },
      {
        q: "Intervenez-vous à Grabels ?",
        a: "Oui, Grabels fait partie de notre secteur autour de Montpellier. Le devis est gratuit et vous répond {DELAI}.",
      },
    ],
  },
  {
    slug: "juvignac",
    ville: "Juvignac",
    codePostal: "34990",
    distanceKm: 16,
    lat: 43.6131,
    lng: 3.8097,
    quartiers: ["Les Constellations", "La Caunelle", "Le centre-village", "Fontcaude"],
    intro:
      "Juvignac a beaucoup grandi en vingt ans : de nombreux logements y ont été livrés avec des cuisines blanches brillantes ou grises, posées par les promoteurs, qui datent aujourd'hui. Les propriétaires veulent souvent un look bois ou béton sans refaire la cuisine. Le revêtement adhésif Cover Styl' se pose directement sur les façades et le plan de travail existants : une journée, pas de démolition, et le choix parmi près de {NB} finitions.\nPour un appartement en copropriété, aucune autorisation n'est nécessaire : rien ne touche aux parties communes ni aux réseaux. Une photo dans la simulation, et vous voyez le résultat avant de décider ; le devis suit {DELAI}.",
    pourquoi:
      "Juvignac est à une vingtaine de minutes de Pérols. Les logements récents ont des façades planes, idéales pour le covering : le devis se fait le plus souvent sur photos.",
    habitat: "Appartements récents des Constellations, maisons de La Caunelle et du golf de Fontcaude, maisons du centre-village",
    faqLocale: [
      {
        q: "Peut-on recouvrir une cuisine blanche brillante ?",
        a: "Oui. Une façade laquée ou brillante se dégraisse et se prépare avant la pose ; le film adhère ensuite durablement. C'est un des cas les plus fréquents.",
      },
      {
        q: "Faut-il l'accord de la copropriété ?",
        a: "Non pour la cuisine ou la salle de bain d'un appartement : le covering ne touche ni aux parties communes, ni à l'eau, ni à l'électricité.",
      },
      {
        q: "Combien coûte un covering de cuisine à Juvignac ?",
        a: "Le prix dépend des mètres linéaires et des surfaces recouvertes ; le devis détaillé, gratuit, vous répond {DELAI} à partir de vos photos.",
      },
    ],
  },
  {
    slug: "saint-jean-de-vedas",
    ville: "Saint-Jean-de-Védas",
    codePostal: "34430",
    distanceKm: 13,
    lat: 43.5772,
    lng: 3.8257,
    quartiers: ["Le centre historique", "Roque-Fraïsse", "La Lauze"],
    intro:
      "À Saint-Jean-de-Védas cohabitent le vieux village, des lotissements des années 70 à 2000 et les logements neufs de Roque-Fraïsse. Les demandes vont de la cuisine en formica d'origine à la cuisine récente que l'on veut personnaliser. Le covering Cover Styl' répond aux deux : il recouvre les façades, les plans de travail et les crédences sans les démonter, et transforme la pièce en une journée.\nLes commerces et bureaux de La Lauze peuvent aussi rénover un comptoir, une banque d'accueil ou du mobilier sans fermer plusieurs jours. Lancez la simulation avec une photo ; le devis vous répond {DELAI}.",
    pourquoi:
      "Saint-Jean-de-Védas est à un quart d'heure de Pérols par l'autoroute. Nous intervenons chez les particuliers comme dans les locaux professionnels, avec une pose planifiée pour ne pas bloquer votre activité.",
    habitat: "Maisons du vieux village, pavillons des années 70 à 2000, logements neufs de Roque-Fraïsse, locaux d'activité de La Lauze",
    faqLocale: [
      {
        q: "Une cuisine en formica se recouvre-t-elle bien ?",
        a: "Oui : le formica (stratifié) est lisse et stable, c'est un très bon support une fois dégraissé. Les chants abîmés se reprennent avant la pose.",
      },
      {
        q: "Rénovez-vous aussi des locaux professionnels ?",
        a: "Oui : comptoirs, banques d'accueil, portes et mobilier. La pose est planifiée pour limiter la gêne, souvent en une journée.",
      },
      {
        q: "Comment obtenir un devis à Saint-Jean-de-Védas ?",
        a: "Avec quelques photos ou la simulation en ligne : le devis détaillé, gratuit et sans engagement, vous répond {DELAI}.",
      },
    ],
  },
  {
    slug: "lunel",
    ville: "Lunel",
    codePostal: "34400",
    distanceKm: 22,
    lat: 43.6756,
    lng: 4.1353,
    quartiers: ["Le centre ancien", "Le quartier de la gare", "Les quartiers pavillonnaires"],
    intro:
      "Entre Montpellier et Nîmes, Lunel compte beaucoup de maisons de ville anciennes dans son centre et de pavillons autour. Les cuisines y ont souvent vingt ou trente ans : solides, mais démodées. Plutôt que de tout changer, le revêtement adhésif Cover Styl' recouvre les façades, le plan de travail et la crédence en une journée, avec près de {NB} finitions au choix.\nDans une maison de ville où les accès sont étroits, c'est un avantage : rien à monter, rien à évacuer. La simulation en ligne vous montre votre cuisine rénovée ; le devis vous répond {DELAI}.",
    pourquoi:
      "Lunel est à une vingtaine de minutes de Pérols par l'autoroute. Nous regroupons visite et pose quand c'est possible pour limiter les déplacements, et les frais éventuels sont écrits dans le devis.",
    habitat: "Maisons de ville du centre ancien, pavillons des quartiers résidentiels, appartements proches de la gare",
    faqLocale: [
      {
        q: "Peut-on rénover une cuisine sans changer les meubles ?",
        a: "Oui, c'est le principe du covering : les caissons et l'électroménager restent, seules les surfaces visibles changent d'aspect.",
      },
      {
        q: "Intervenez-vous à Lunel et dans le Lunellois ?",
        a: "Oui, Lunel et ses environs font partie de notre secteur. Les frais de déplacement, s'il y en a, sont indiqués dans le devis.",
      },
      {
        q: "Combien de temps dure la pose à Lunel ?",
        a: "Une journée pour une cuisine courante ; davantage pour une grande cuisine avec îlot ou une salle de bain entière, ce que le devis précise.",
      },
    ],
  },
];

/** Nancy et le Grand Nancy : la distance est donnée depuis Nancy (aucune adresse : zone desservie). */
export const ZONES_NANCY: Zone[] = [
  {
    slug: "nancy",
    ville: "Nancy",
    codePostal: "54000 / 54100",
    distanceKm: 0,
    secteur: "NANCY",
    lat: 48.6921,
    lng: 6.1844,
    quartiers: ["Ville-Vieille", "Ville-Neuve (Charles III)", "Saurupt", "Rives de Meurthe", "Haussonville", "Boudonville"],
    intro:
      "Nancy a un habitat à part : appartements anciens à hauts plafonds autour de la place Stanislas et de la Ville-Vieille, immeubles et maisons Art nouveau, appartements des années 60-70 et maisons de faubourg. Les cuisines y sont souvent petites, posées il y a longtemps, parfois dans des pièces qu'on ne peut pas agrandir. Le covering adhésif Cover Styl' change leur aspect sans travaux lourds : façades, plan de travail, crédence, portes et même carrelage mural, recouverts en une journée.\nDans un immeuble ancien, c'est un vrai avantage : pas de gravats dans l'escalier, pas de livraison de meubles neufs à monter. Vous lancez la simulation avec une photo de votre cuisine, et le devis détaillé vous répond {DELAI}.",
    pourquoi:
      "Nous intervenons à Nancy et dans le Grand Nancy, où nous avons une clientèle. Les photos et la simulation permettent de préparer le projet à distance ; la pose se fait sur place, en une journée pour la plupart des cuisines.",
    habitat: "Appartements anciens de la Ville-Vieille et de Charles III, maisons Art nouveau de Saurupt, appartements des années 60-70, maisons de faubourg",
    faqLocale: [
      {
        q: "Intervenez-vous vraiment à Nancy ?",
        a: "Oui. Nous intervenons à Nancy et dans les communes du Grand Nancy. Le devis, gratuit, précise la date de pose possible.",
      },
      {
        q: "Peut-on rénover la cuisine d'un appartement ancien sans travaux ?",
        a: "Oui : le revêtement se pose sur les façades et le plan de travail existants, sans démontage ni gravats. C'est souvent la solution la plus simple dans un immeuble ancien sans ascenseur.",
      },
      {
        q: "Le revêtement résiste-t-il au chauffage et à la vapeur ?",
        a: "Oui, dans les conditions normales d'une cuisine. Comme toute finition, il ne se pose pas au contact direct d'une source de chaleur ; une protection est prévue près de la plaque si besoin.",
      },
      {
        q: "Combien de temps pour avoir un devis à Nancy ?",
        a: "Vous recevez un devis détaillé {DELAI} à partir de vos photos ou de votre simulation en ligne. Il est gratuit et sans engagement.",
      },
    ],
  },
  {
    slug: "vandoeuvre-les-nancy",
    ville: "Vandœuvre-lès-Nancy",
    codePostal: "54500",
    distanceKm: 4,
    secteur: "NANCY",
    lat: 48.6575,
    lng: 6.1711,
    quartiers: ["Les Nations", "Brabois", "Le Vélodrome", "Le village"],
    intro:
      "Vandœuvre-lès-Nancy, c'est à la fois de grands ensembles d'appartements construits dans les années 60 et 70, des maisons individuelles et le pôle hospitalier et universitaire de Brabois. Beaucoup de cuisines y sont d'origine ou presque : façades en stratifié, carrelage mural daté. Le covering Cover Styl' permet de les moderniser sans démolir, en une journée, que l'on soit propriétaire occupant ou bailleur qui veut relouer plus vite.\nLe choix se fait parmi près de {NB} finitions, de l'uni mat au bois clair. La simulation en ligne vous montre le résultat avant de décider ; le devis vous répond {DELAI}.",
    pourquoi:
      "Vandœuvre est aux portes de Nancy : nous y intervenons comme dans tout le Grand Nancy, avec une pose en une journée pour une cuisine courante.",
    habitat: "Appartements des années 60-70 des Nations, maisons individuelles du village, logements proches de Brabois",
    faqLocale: [
      {
        q: "Je suis bailleur : le covering vaut-il le coup avant une relocation ?",
        a: "Souvent oui : une cuisine datée recouverte en une journée change la première impression d'une visite, pour une fraction du prix d'une cuisine neuve. Le devis détaille le coût surface par surface.",
      },
      {
        q: "Peut-on recouvrir le carrelage mural de la cuisine ?",
        a: "Oui, si le carrelage est bien fixé : le film se pose dessus, les joints sont lissés avant. Le rendu est celui d'une crédence pleine.",
      },
      {
        q: "Intervenez-vous à Vandœuvre ?",
        a: "Oui, comme dans tout le Grand Nancy. Le devis est gratuit et vous répond {DELAI}.",
      },
    ],
  },
  {
    slug: "villers-les-nancy",
    ville: "Villers-lès-Nancy",
    codePostal: "54600",
    distanceKm: 4,
    secteur: "NANCY",
    lat: 48.6731,
    lng: 6.1525,
    quartiers: ["Le vieux Villers", "Clairlieu", "Les abords de Brabois"],
    intro:
      "À Villers-lès-Nancy, l'habitat est surtout résidentiel : maisons individuelles, pavillons des années 70 et 80, résidences arborées. Les cuisines y sont souvent spacieuses, en bois massif ou plaqué, de bonne facture mais d'un autre temps. Le covering adhésif Cover Styl' garde leur solidité et change leur aspect : façades, plan de travail, crédence, en une journée, sans démonter.\nUne cuisine en chêne foncé peut passer à un bois clair, un vert sauge ou un béton doux. Testez la teinte sur la photo de votre cuisine avec la simulation ; le devis vous répond {DELAI}.",
    pourquoi:
      "Villers-lès-Nancy fait partie de notre secteur du Grand Nancy. Une visite est proposée quand la cuisine est grande ou très moulurée ; sinon les photos suffisent.",
    habitat: "Maisons et pavillons des années 70-80, résidences arborées de Clairlieu, maisons du vieux Villers",
    faqLocale: [
      {
        q: "Une cuisine en bois massif se recouvre-t-elle ?",
        a: "Oui, si le bois est sain et sec. Les façades très moulurées se recouvrent aussi, avec un rendu un peu différent des façades planes : le devis le précise.",
      },
      {
        q: "Combien de temps dure la pose d'une grande cuisine ?",
        a: "Une journée pour une cuisine courante ; un à deux jours pour une grande cuisine avec îlot. Le devis indique la durée prévue.",
      },
      {
        q: "Intervenez-vous à Villers-lès-Nancy ?",
        a: "Oui. Le devis, gratuit et sans engagement, vous répond {DELAI}.",
      },
    ],
  },
  {
    slug: "laxou",
    ville: "Laxou",
    codePostal: "54520",
    distanceKm: 3,
    secteur: "NANCY",
    lat: 48.6847,
    lng: 6.1492,
    quartiers: ["Laxou village", "Les Provinces", "Champ-le-Bœuf"],
    intro:
      "Laxou mêle un village ancien, des quartiers d'immeubles comme les Provinces ou Champ-le-Bœuf, et des maisons sur les hauteurs. On y rénove beaucoup d'appartements : cuisines équipées des années 90 et 2000, salles de bain au carrelage daté. Le covering Cover Styl' les remet au goût du jour sans travaux : il se pose sur l'existant, en une journée, sans poussière.\nC'est aussi une solution pour une salle de bain : le carrelage mural et le meuble vasque se recouvrent, la douche et la baignoire restent. La simulation en ligne vous montre le résultat ; le devis vous répond {DELAI}.",
    pourquoi:
      "Laxou est à quelques minutes du centre de Nancy : nous y intervenons comme dans tout le Grand Nancy, avec un devis gratuit sur photos.",
    habitat: "Maisons de Laxou village, appartements des Provinces et de Champ-le-Bœuf, maisons des hauteurs",
    faqLocale: [
      {
        q: "Peut-on rénover une salle de bain avec du revêtement adhésif ?",
        a: "Oui pour le carrelage mural hors zone de projection directe, les meubles et les portes. Pour l'intérieur d'une douche, le devis indique ce qui est possible selon votre installation.",
      },
      {
        q: "Combien de temps pour avoir un devis à Laxou ?",
        a: "Vous recevez un devis détaillé {DELAI} après vos photos ou votre simulation en ligne.",
      },
      {
        q: "La pose fait-elle de la poussière ?",
        a: "Non : pas de ponçage ni de démolition, seulement un nettoyage et un dégraissage des surfaces avant la pose.",
      },
    ],
  },
  {
    slug: "essey-les-nancy",
    ville: "Essey-lès-Nancy",
    codePostal: "54270",
    distanceKm: 4,
    secteur: "NANCY",
    lat: 48.7072,
    lng: 6.2242,
    quartiers: ["Le centre d'Essey", "Mouzimpré", "Les bords de la Meurthe"],
    intro:
      "À l'est de Nancy, Essey-lès-Nancy est une commune surtout résidentielle : maisons individuelles, petits immeubles, et un secteur commercial autour de Mouzimpré. Les cuisines de maison y sont souvent d'origine, avec des façades encore solides. Le revêtement adhésif Cover Styl' les rénove en une journée, en gardant les caissons, les tiroirs et l'électroménager.\nLes commerces peuvent aussi rafraîchir un comptoir ou un présentoir sans fermer. Testez une teinte sur la photo de votre pièce avec la simulation ; le devis vous répond {DELAI}.",
    pourquoi:
      "Essey-lès-Nancy fait partie de notre secteur du Grand Nancy. La pose est planifiée avec vous, en une journée pour une cuisine courante.",
    habitat: "Maisons individuelles du centre, petits immeubles résidentiels, commerces du secteur de Mouzimpré",
    faqLocale: [
      {
        q: "Garde-t-on son électroménager ?",
        a: "Oui : le covering ne change que les surfaces visibles. L'électroménager, l'évier et les caissons restent en place.",
      },
      {
        q: "Rénovez-vous aussi des commerces ?",
        a: "Oui : comptoirs, présentoirs, portes, mobilier. La pose est planifiée pour limiter la fermeture.",
      },
      {
        q: "Intervenez-vous à Essey-lès-Nancy ?",
        a: "Oui. Le devis est gratuit et sans engagement ; il vous répond {DELAI}.",
      },
    ],
  },
];
