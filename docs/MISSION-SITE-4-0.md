Lire docs/REPRISE-LOCAL.md, docs/SUIVI.md et docs/DESIGN.md, puis cette mission en entier, avant d'écrire la moindre ligne.

# Mission « Site 4.0 » — nouvelle direction artistique, tournée vers la conversion

> Écrite le 25/12/2026 avec Lucas, après un audit du site (code, captures de `docs/captures/site-3-0`). Les maquettes
> validées par Lucas sont dans `docs/maquettes/site-4-0/` : `maquettes.png` (sept écrans mobiles) et `maquettes.html`
> (leur source, pour les mesures et les couleurs). **Si le code réel contredit ce texte, le code a raison** : adapte, et
> note la décision.

## 1. Le but

Plus de demandes et plus de simulations. Lucas : « Je ne fais pas un simple site pour faire plaisir aux gens. C'est un
site qui doit convertir. » Chaque écran se juge à une question : est-ce que le visiteur laisse son contact, ou lance
une simulation, plus facilement qu'avant ?

Le site 3.0 (« La Revue » : papier crème à grain, grands titres à empattements, filets fins, rouge brique) est bien
fait, mais Lucas trouve qu'il « fait site IA », et il a raison : c'est devenu le style par défaut des sites générés.
On change de direction, on garde la mécanique.

## 2. Ce que Lucas a décidé (à respecter)

1. **Direction : showroom et appli mêlés.** Fond blanc, grandes photos, peu de texte, le simulateur en vedette.
2. **Le simulateur n'est jamais la seule porte.** Des personnes plus âgées, ou sans leur cuisine sous les yeux, doivent
   pouvoir en un geste demander à être rappelées, appeler, ou visiter le site comme un site classique.
3. **Simuler sans sa cuisine** : on peut choisir une cuisine modèle parmi les pièces d'exemple déjà sur le site.
4. **Toujours récupérer le contact.** Le prénom et le téléphone sont demandés pendant l'attente du rendu, dans tous
   les cas, cuisine modèle comprise. Personne ne voit un résultat sans avoir laissé son contact.
5. **Les teintes se montrent en vrai** : le carré est l'échantillon réel de la matière (le marbre avec ses veines),
   jamais un aplat qui « représente » la teinte. Un uni reste un aplat, c'est sa vraie apparence.
6. **Choisir une teinte doit être facile** : on ne noie pas le visiteur dans 497 nuances. D'abord la zone, puis la
   famille, puis quelques teintes proposées, puis « tout voir » avec une recherche et des filtres simples.
7. **Les prix.** Pas de tableau de prix. Pas de prix en haut de l'accueil. Un seul repère au mètre : « Dès 60 € le
   mètre* », toujours avec son astérisque et la note « Selon les surfaces et les quantités. Le prix exact, c'est votre
   devis, gratuit. » Une grosse fourchette peut apparaître à quelques endroits, toujours dite « estimation ». Le
   110 € et les lignes au mètre de la section « Nos prix » disparaissent du site, de ses balises et de ses données
   structurées. Un estimateur de budget viendra plus tard : prévois sa place (« Quel budget ? »), ne le code pas.
8. **L'attente du rendu devient un beau moment** : la photo se dévoile peu à peu, un temps restant, et la demande de
   contact posée là, simplement.

## 3. La direction artistique

Repars de `maquettes.html` pour les valeurs. Les jetons restent dans le bloc `@theme` de `src/app/globals.css`, seule
source (la règle et `theme.test.ts` restent).

- **Couleurs.** Blanc `#FFFFFF` (fond). Surface `#F1F1EE` (cartes, champs, puces). Encre `#141414`. Texte secondaire
  `#55554F`. Trait `#E6E6E1`. Rouge CoverSwap `#B3261E`, **réservé à l'action principale d'un écran** (règle gardée).
  Le noir sert aux actions secondaires fortes et aux états choisis. Revérifie tous les contrastes à 4,5:1 et mets les
  tests à jour.
- **Ce qui part.** Le grain, le papier crème, les titres à empattements, les filets éditoriaux, les grands numéros, les
  cartels en capitales espacées, les surtitres au-dessus des titres.
- **Typographie.** Une seule famille sans empattements, avec du caractère, hébergée par `next/font` (pas Inter, pas
  Playfair, pas Libre Franklin). Les maquettes utilisent une police provisoire : choisis-en une meilleure, montre deux
  candidates sur l'accueil en capture, garde la plus lisible à 390 px, note le choix. Titres serrés et gras, corps à
  16 ou 17 px.
- **Formes.** Boutons hauts (56 à 58 px), coins de 14 à 16 px. Puces en pilule. Photos en grand, bord à bord sur
  mobile. Feuilles qui montent du bas pour les choix. Pas de carte ombrée répétée, pas de dégradé décoratif.
- **Mouvement.** Seulement en réponse à un geste, plus un seul moment mis en scène : le dévoilement pendant
  l'attente. `prefers-reduced-motion` respecté.
- **Ton.** Phrases courtes, mots simples, à la deuxième personne du pluriel. Un bouton dit ce qui se passe. Fini les
  séries « sans X, sans Y, sans Z » et les arguments passe-partout.

## 4. Les écrans

**Partout (gabarit)**
- En-tête : le logo, « Appeler » (lien `tel:`), « Menu » écrit en toutes lettres.
- Sur mobile, une barre fixe en bas : « Être rappelé » (clair) et « Simuler ma cuisine » (rouge). Elle ne recouvre
  jamais un champ ni le bouton d'un formulaire ; elle s'efface dans le simulateur, qui a ses propres boutons.
- **« Être rappelé »** : une feuille, deux champs (prénom, téléphone), un choix en un geste (dès que possible, ce
  matin, cet après-midi : repars des créneaux existants), un bouton « Rappelez-moi », puis un écran qui confirme.
  Elle part par le circuit de demande existant, avec la bonne origine pour le suivi du parcours.

**L'accueil** (écrans 1 et 1 bis)
- Ouverture : une cuisine refaite en plein écran, un titre, une phrase, trois repères courts sans prix, la barre.
- Puis, dans cet ordre, court : « Pas votre cuisine sous les yeux ? » (un champ téléphone, « Rappelez-moi », le numéro
  en clair) ; « Découvrir » (Réalisations, les matières, « Quel budget ? », Comment ça marche) ; une preuve (voir
  plus bas) ; trois questions fréquentes ; le dernier appel.
- L'accueil actuel fait douze sections et répète le même bouton partout : vise la moitié. Les six cartes
  avant-après deviennent un seul bandeau qu'on fait défiler. La section « Nos prix » part.
- **La preuve.** « Nos réalisations arrivent » ne doit plus être un titre. S'il existe de vraies réalisations
  publiables, elles passent en premier. Sinon, pas de section vide : garde les ambiances, étiquetées comme
  aujourd'hui, et liste dans le rapport ce qu'il manque à Lucas (photos de chantiers, avis).

**Le simulateur** (écrans 2 à 5)
- Étape 1, « Quelle cuisine voulez-vous voir refaite ? » : « La mienne » (prendre ou choisir une photo), ou une
  cuisine modèle parmi les pièces d'exemple. Les tuiles pièce et élément de « Par où commencer » restent, Lucas les
  aime : reprends-les dans la nouvelle forme.
- Étape 2, la teinte : la photo reste visible en grand, le choix se fait dans une feuille en bas. Onglets de zone
  (repars de `lib/simulateur/zones.ts`), puis les familles du catalogue, puis quatre teintes proposées et « Tout
  voir ». Le bouton reprend le nom de la teinte choisie.
- « Tout voir » : une recherche par mot, les familles, trois filtres (clair, moyen, foncé) s'ils se calculent depuis
  les données du catalogue, de grands carrés à deux par ligne, « Les plus choisies » en tête. Les plus choisies sont,
  au départ, une sélection écrite dans le code, à faire confirmer par Lucas ; n'invente pas de statistique.
- L'attente : le dévoilement progressif est une animation, pas le calcul en direct ; ne laisse jamais croire le
  contraire, et ne montre jamais un faux résultat. Le temps restant vient de l'estimation existante. Le formulaire :
  prénom, téléphone, un bouton. Garde tout ce que la loi demande (information sur l'usage des données, consentement
  séparé et facultatif pour la prospection) mais sorti du chemin : une ligne sous le bouton, le reste après.
  La phrase « vous pouvez quitter cette page » reste. Vérifie comment le contact est demandé aujourd'hui (avant le
  rendu) et garde la garantie : pas de résultat sans contact.
- Le résultat : l'avant-après en grand, la fourchette avec son astérisque et « Une estimation, pas un prix », le
  rappel en un geste, deux boutons (« Autre teinte », « Recevoir mon devis »). Le long formulaire actuel (cinq
  champs, deux cases, trois créneaux) disparaît de cet écran : ville, code postal et e-mail se demandent à l'étape du
  devis, pas avant.
- Les étiquettes d'honnêteté restent (« Ambiance », « Simulation », « Réalisation ») et `honnetete.test.ts` aussi.

**Les autres pages.** Matières et fiches (la nouvelle navigation par famille), réalisations, inspirations, comment ça
marche, prestations, pro, zones et pages de ville, blog, contact, pages légales : même gabarit, mêmes composants,
textes resserrés. L'espace client passe aux nouveaux jetons sans changer de fonctionnement.

## 5. Ce qui ne bouge pas

- Les adresses des pages, les redirections, les balises, les données structurées, le plan du site : le référencement
  ne doit rien perdre. Seuls les prix affichés changent (§ 2.7).
- La mécanique du simulateur, les appels au CRM, la mesure du parcours, la protection anti-robot.
- Les règles du dépôt : aucun appel à l'API d'images, aucun formulaire envoyé en local ou en prévisualisation, aucun
  nom ni photo de client, aucun secret, téléphone d'abord (390 px), aucun débordement à 360 px.
- Les performances : refais Lighthouse avant et après, ne perds rien.

## 6. Conduite

- Branche `site-4-0` (elle existe, avec ce texte). Un lot = un commit qui passe `npm test`, `npx eslint .` et
  `npm run build`, puis `git push origin site-4-0` : prévisualisation Vercel.
- **Mise en ligne à la fin** (décision de Lucas du 25/12) : quand tous les lots sont finis et que la vérification du
  § 7 est passée sur la prévisualisation, fusionne dans `main` et pousse. Puis vérifie le site réel ; un défaut se
  corrige tout de suite, ou tu reviens au commit précédent de `main` et tu le notes. Pas de mise en ligne partielle.
- Captures à 390 et à 1440 de chaque page touchée, dans `docs/captures/site-4-0/`. Regarde-les : compare à
  `maquettes.png`, corrige avant de passer au lot suivant.
- Lots, dans l'ordre : 1. jetons, police, composants de base ; 2. gabarit, barre du bas, « Être rappelé » ;
  3. l'accueil ; 4. le simulateur (les quatre écrans) ; 5. matières ; 6. les autres pages ; 7. l'espace client ;
  8. `docs/DESIGN.md` réécrit pour le site 4.0, la reprise, le rapport.
- Arrête-toi à la fin d'un lot vert plutôt que d'en bâcler un. Note chaque décision prise seul.
- Le rapport final, quinze lignes au plus : ce qui est fait et en ligne, Lighthouse avant et après,
  les décisions à faire confirmer par Lucas (la police, les teintes « les plus choisies », les fourchettes
  affichées), et ce qu'il doit fournir (photos de vrais chantiers, avis).

## 7. La vérification finale (demandée par Lucas)

À la fin de tout le codage, vérifie que **tout fonctionne**, et répare ce qui ne fonctionne pas avant de rendre le
rapport. Ce n'est pas une relecture : c'est un passage réel, au navigateur (Playwright), à 390 px puis à 1440 px.

- **Chaque bouton et chaque lien** de chaque page : il mène quelque part, ou il fait ce qu'il dit. Aucun bouton
  mort, aucun lien cassé, aucune erreur dans la console.
- **Le simulateur, de bout en bout**, deux fois : avec une photo (une image d'essai du dépôt), et avec une cuisine
  modèle. Choix de la zone, de la famille, de la teinte, « tout voir », la recherche, l'attente, la demande de
  contact, le résultat, « Autre teinte », « Recevoir mon devis », la reprise après avoir quitté la page, l'échec et
  « Réessayer ». La règle du dépôt tient : **aucun appel payant à l'API d'images** ; sers-toi de l'état simulé
  existant (`scripts/captures.mjs --etat-resultat`) et d'une réponse interceptée.
- **Les demandes** : « Être rappelé » (la feuille, le bloc de l'accueil, la barre du bas), le contact, le devis. La
  règle du dépôt tient aussi : aucun formulaire réellement envoyé en local ni en prévisualisation. Intercepte la
  requête et vérifie ce qui partirait : la bonne adresse du CRM, les bons champs, l'origine, le consentement. Vérifie
  les erreurs de saisie (téléphone faux, champ vide) et l'écran de confirmation.
- **Le reste** : « Appeler » ouvre bien le numéro ; le menu ; le retour arrière du navigateur dans le simulateur ; le
  clavier seul (tabulation, focus visible) ; aucun débordement à 360 px ; `prefers-reduced-motion`.
- Suite complète, `eslint`, build, Lighthouse.
- Tout défaut trouvé est corrigé, puis le parcours concerné est rejoué. Ce que tu ne peux pas vérifier sans envoi
  réel ni appel payant va dans le rapport, sous « À essayer par Lucas sur le site en ligne » : une vraie
  simulation avec sa photo, et une vraie demande de rappel, pour voir le contact arriver dans le CRM.
