# Reprise du site

Site 4.0 (décembre 2026), énoncé : `docs/MISSION-SITE-4-0.md`. La direction artistique et les composants sont dans
`docs/DESIGN.md`, le référencement et les mesures dans `docs/SEO.md`. L'histoire du site 3.0 et de la mission 22 est dans
`docs/archives/REPRISE-SITE-3-0.md`.

Règles tenues partout : aucun appel à l'API d'images, aucun formulaire envoyé en local ou en prévisualisation, aucun nom ni
photo de client, aucun secret (dépôt public) ; « Ambiance » sur toute image générée ; téléphone d'abord (390 px), aucun
débordement à 360 px ; un seul bouton rouge par écran.

## Site 4.0, lot 1 : jetons, police, composants de base (26/12/2026)

**Fait**
- Jetons blanc, gris de surface, noir, rouge dans `globals.css` ; grain, papier crème, filets, grands numéros, cartels en
  capitales, surtitres, italiques et teintes par prestation retirés du CSS et des composants, sur toutes les pages.
- Une seule police, Radio Canada Big, au lieu de Playfair Display et Libre Franklin. Comparaison : `docs/captures/site-4-0/police-a.jpg`
  (retenue) et `police-b.jpg` (Host Grotesk) ; les raisons sont dans `docs/DESIGN.md`, « La police ».
- `components/revue/` devient `components/base/`. Nouveaux : `Puce`, `Champ`, `Carte`, `Bandeau`, `ambiances/MatieresPosees`.
  Redessinés : `Bouton` (`principal`, `fort`, `clair`, `sur-encre`, `discret`), `Lien`, `Section`, `Feuille`, `AvantApres`,
  `Etiquette`, `Cartel`, `Echantillon`. Mode d'emploi en tête de `docs/DESIGN.md`.

**Décisions**
1. `Bouton`, `Lien`, `Section`, `Feuille`, `AvantApres`, `Etiquette` restent dans `simulation/` : le simulateur et l'espace
   les importent déjà, les déplacer n'apporterait rien au visiteur.
2. `secondaire` s'appelle `clair` : c'est ce qu'on voit, et il devient blanc tout seul sur une surface grise.
3. `BandeMatiere`, `GrandNumero`, `Pastille497` et `lib/teintes-prestations.ts` supprimés : la matière se montre en
   échantillon, l'ordre d'une étape se lit dans son titre (« 1. … »).
4. Les rangées de cartes identiques (villes, autres prestations, questions) sont des listes séparées d'un trait.
5. Pas de chiffres tabulaires : dans cette police, ils élargissent aussi l'espace et la virgule d'un montant.
6. La finition d'une matière ne s'écrit que si elle sort de l'ordinaire (474 matières sur 497 sont « Standard »).
7. L'en-tête et le menu ne changent que d'habillage : leur refonte est au lot 2.
8. Fil d'Ariane sur une seule ligne : à la page courante de se couper, son titre est juste dessous.
9. Montants : l'espace des milliers est insécable et de largeur normale (`offre-legere.ts › euros`, `espace/api.ts › euros`) ;
   l'espace fine de `toLocaleString` se voyait à peine (« 1200 »).
10. `scripts/captures.mjs` attend le décodage des images : une longue page en montrait des grises.

**Tests** : 626 avant, 613 après. Réécrits pour la nouvelle direction : `theme`, `base` (ex-`revue`), `composants`, `lien`,
`gabarit`, `accueil`, et les assertions d'habillage d'une dizaine d'autres. Retirés avec ce qu'ils décrivaient : le grain (remplacé par
« ce qui est parti ne revient pas »), les titres à empattements et l'italique, le filet, le grand numéro, la bande de matière, la
pastille « 497 matières », les teintes par prestation. Honnêteté, prix, référencement, formulaires, accessibilité : aucune règle affaiblie.

**À reprendre par les lots suivants**
- L'en-tête garde un lien rouge « Simuler ma pièce » à côté du bouton rouge de la page (lot 2).
- Le prix de 110 € le mètre est encore partout (lot 3).
- Espace client : lisible, pas redessiné (tuiles du bas serrées à 390 px).
- Films, affiches, images de partage (`scripts/og.mjs`), logo PNG (`scripts/generate-assets.mjs`) : encore à l'ancien style.
- Tirets cadratins dans des titres de villes et dans les CGV.
- Le guide du prix (`data/blog-articles.ts`) annonce « le démontage des façades » dans le devis ; tout le reste du site dit « sans démontage ».
- Espaces insécables devant « : ; ? » : corrigées là où une capture montrait un signe seul en début de ligne, pas partout.
- Non vérifiable ici : le clavier réel d'un iPhone au-dessus d'une feuille.

## Site 4.0, lot 2 : gabarit, barre du bas, « Être rappelé » (26/12/2026)

**Fait**
- En-tête : le logo, « Appeler » (`tel:`), « Menu ». Le lien rouge est parti ; sur ordinateur, « Simulateur » est la première entrée et
  le numéro s'écrit en entier dès 1 280 px.
- Barre du bas (`components/BarreDuBas.tsx`), sous 768 px, sur tout le site hors simulateur, espace client et désinscription. Elle
  s'efface devant un bouton rouge de la page, un formulaire, un champ ou une saisie. Elle remplace le bouton collé de l'accueil.
- « Être rappelé » : deux champs, un moment déjà choisi, « Rappelez-moi », puis « C'est noté » avec le numéro relu.
- `Feuille` : le sous-titre prend toute la largeur (il se serrait à gauche de « Fermer »).

**Décisions**
1. Un seul rouge par écran, tenu par le code : `Bouton` et `Lien` en `principal` se signalent (`data-principal`), la barre leur laisse
   la place. Un bouton d'ouverture qui double la barre prend `doubleBarre` (accueil, Comment ça marche, zones, villes, guides).
2. Créneaux : les trois du circuit (« Ce soir 18 h », « Demain 10 h », « Demain 18 h » ; lundi le week-end). Le CRM ignore tout autre code :
   « dès que possible », « ce matin », « cet après-midi » demandent d'abord un ajout côté CRM (`rappelDuCreneau`), puis `lib/rappel.ts`.
3. Origine : `depuis=barre` pour la demande et pour le simulateur. `depuis` est un texte libre côté CRM : rien à y ajouter. Le reste de
   l'envoi (route, `formulaire`, source, consentement, anti-robot, événements) est celui d'avant.
4. « Rappelez-moi » est noir, comme dans la maquette.
5. L'usage des données et la case des e-mails (jamais cochée) se déplient sous les champs ; « jamais vendu » reste sous le bouton.
6. La règle du numéro (9 à 15 chiffres) est partagée par la feuille et la route (`lib/telephone.ts`).

**Tests** : 613 avant, 617 après. Retirés avec ce qu'ils décrivaient : le lien rouge de l'en-tête, le bouton collé de l'accueil et ses
cibles, la réserve `RESERVE_BOUTON_COLLE_MOBILE`, l'attribut `data-feuille-ouverte` (une feuille recouvre la barre). Ajoutés : la barre,
« Appeler », le rouge absent de l'en-tête (le test du rouge ne le permet plus), les deux champs et la confirmation, le numéro plausible.

**À reprendre**
- « Simuler ma cuisine » s'affiche aussi sur les pages salle de bain, meubles et pro (énoncé § 4) : à revoir au lot 6 si besoin.
- Un « : » (page Zones, « sur devis : la simulation ») et un « ; » (CGV, article 12) commencent une ligne à 390 px : espace insécable à poser.
- Vérifié avec le moteur d'Edge, pas sur un iPhone : la barre au-dessus de l'indicateur d'accueil et le clavier réel restent à regarder.

## Site 4.0, lot 3 : l'accueil, et le retrait des prix au mètre (26/12/2026)

**Fait**
- Accueil : six sections au lieu de douze (`docs/DESIGN.md` § L'accueil). Le premier écran tient en entier de 360 × 640 à 430 × 932.
- « Dès que possible » (`des-que-possible`) : premier et choisi d'avance dans la feuille et sur l'accueil, la règle du CRM recopiée dans
  `lib/rappel.ts`. `creneauxRappel` n'a pas bougé : l'écran de rappel du simulateur le lit encore.
- Prix au mètre : plus aucun, nulle part (pages, guides, FAQ, villes, balises, JSON-LD, `llms.txt`). Reste « Dès 60 € le mètre* » dans
  « Découvrir », avec sa note. Les autres montants sont des « estimations ». `src/app/prix.test.ts` l'empêche de revenir.
- Images de partage, logo et icône refaits par script, sans coût. Les deux ponctuations du lot 2 corrigées, et d'autres vues en
  regardant les captures (titres des villes, CGV, montants, « 30 % »).

**Décisions**
1. L'étiquette de l'ouverture dit « Ambiance » et rien d'autre. Celle de la maquette (« même cuisine, une journée plus tard ») se lirait
   comme un chantier ; `honnetete.test.ts` la refuse.
2. L'accueil demande le numéro d'abord ; la feuille s'ouvre ensuite et ne demande plus que le prénom. Rien ne part avant.
3. La preuve : deux moitiés d'image, sans curseur (il se battait avec le défilement). Chaque vue mène à sa carte d'/inspirations, ou à
   /realisations pour un vrai chantier.
4. Le choix de la pièce et des éléments quitte l'accueil : le simulateur le fait déjà.
5. « 80 €/m² » (vitrages) retiré avec les prix au mètre. « 250 € par meuble » reste, dit « estimation ».
6. Données structurées : `priceRange` dit « Sur devis », `priceSpecification` est parti.
7. Les pages ne lisent plus les tarifs du CRM ; seul le simulateur les lit, pour son estimation.
8. « Quel budget ? » mène à `/comment-ca-marche#prix`. C'est la place de l'estimateur, non codé.
9. La note Google ne s'affiche que si le CRM en lit une. Aucun avis inventé, aucune place vide.
10. La photo du téléphone prend la hauteur que laissent le texte et la barre : à hauteur fixe, les repères passaient sous la barre
   (390 × 660) et la barre s'effaçait sur les grands écrans (430 × 932), le formulaire étant déjà à sa hauteur.
11. Les six cuisines vont du changement le plus net au plus discret.
12. `logo.svg` et `og-image.svg` (sous-produits de l'ancien script, cités nulle part) supprimés ; `og-image.jpg` garde son adresse.

**Tests** : 617 avant, 618 après. Retirés avec ce qu'ils décrivaient : les pictos de « Par où commencer », les six curseurs, le
présentoir, le bloc des professionnels et « Avis et prix » de l'accueil, ses films, les tarifs du CRM affichés sur les prestations, les
réalisations, Comment ça marche et les guides. Remplacés par `prix.test.ts` et par la règle « un montant est une estimation ». Le
maillage de l'accueil (matières, prestation) se vérifie maintenant sur sa carte d'/inspirations. Honnêteté : inchangé.

**Ce qu'il manque, à fournir par Lucas**
- Des photos de chantiers (avant et après, même angle, accord du client) publiées depuis le CRM : elles prennent la place des ambiances
  dans l'ouverture, « Découvrir » et la preuve, sans toucher au code.
- Des avis Google : la note apparaît dès que le CRM en lit une.

**À reprendre**
- Films et affiches à l'ancien style : `/comment-ca-marche` (affiche « Rénover sa cuisine, sans travaux. », papier crème et Playfair),
  `/matieres` (affiche et boucle « 497 matières. »), la démo du simulateur. `reel-avant-apres.mp4` et `presentoir.mp4` ne sont plus
  montrés nulle part : les garder ou les retirer est à décider.
- `/realisations` dit encore « Les premières réalisations arrivent » (lot 6).
- « Démontage des façades » : le guide du prix le compte dans le devis, d'autres pages disent que rien n'est démonté. Fait non tranché.
- /contact annonce le téléphone de 8 h à 17 h ; les créneaux de rappel vont de 9 h à 19 h. À accorder par Lucas.
- Clavier réel d'un iPhone et anti-robot : non vérifiables ici.

## Site 4.0, lot 4 : le simulateur (26/12/2026)

**Fait**
- Les écrans 2 à 5 des maquettes : votre photo ou une cuisine modèle, la teinte, toutes les teintes, l'attente avec les
  coordonnées, le résultat, le devis. Le tableau des écrans est dans `docs/DESIGN.md`, « Le simulateur ».
- `Simulateur.tsx` ne fait plus que relier : la génération est dans `useGeneration.ts`, les demandes dans `useDemande.ts`, le
  jeton anti-robot dans `useJeton.ts`, les teintes dans `useTeintes.ts`.
- `scripts/parcours-simulateur.mjs` : huit parcours au navigateur (photo, modèle, reprise, échec, faire à la main, zone refusée,
  retour du navigateur, clavier), toute requête autre que GET interceptée. À chaque écran : rien ne
  dépasse en largeur, une seule action rouge, aucune cible sous 44 px.

**La garantie : pas de résultat sans contact**
1. La génération part une fois le contact donné, pas avant. « Voir ma cuisine en … » ouvre l'attente avec le formulaire ; « Recevoir
   mon résultat » envoie le contact au CRM, puis `prepare`, puis `simulate`. Si le contact n'est pas enregistré, rien ne se génère.
2. Pourquoi pas dès l'attente : chaque image est payante et le quota du jour est partagé ; une personne qui part sans laisser son
   numéro coûterait une image sans rien donner ; le jeton anti-robot ne sert qu'une fois et doit couvrir le contact d'abord.
   Prix à payer : environ 1 min 30 d'attente après la saisie, au lieu d'une attente entamée pendant la saisie.
3. Un seul endroit lance la génération (`useGeneration.ts › lancer`), et il exige un téléphone. Les cuisines modèles y passent aussi.
4. Le contact reste sur l'appareil avec le parcours (7 jours au plus) : recharger, revenir en arrière ou essayer une autre teinte ne
   le redemande pas. Fermer la page avant de l'avoir donné ne laisse aucun résultat à retrouver, puisqu'il n'y en a pas.
5. Un résultat ouvert sur un autre appareil par le lien du CRM (`?reprise=`) s'affiche : le contact est déjà au CRM.

**Décisions**
1. « Où vous joindre ? » au lieu de « Où vous envoyer le résultat ? » : le résultat s'affiche sur la page, il ne part pas par SMS.
2. La case commerciale n'est qu'à l'étape du devis ; avant, le CRM reçoit « non demandé », jamais un oui déduit.
3. La même teinte sur la même photo rouvre le résultat déjà fait, sans nouvelle image.
4. « Les plus choisies » : une sélection écrite dans `lib/simulateur/teintes-proposees.ts`. **À confirmer par Lucas** : le titre affirme
   un fait qu'aucune mesure ne prouve ; à défaut, l'appeler « Notre sélection ».
5. Les après de la bibliothèque ne s'affichent plus dans le simulateur : voir une cuisine modèle refaite demande aussi le contact.
6. « Quelle taille ? » est dans la feuille du devis, et seulement quand elle change le chiffre.
7. Le zoom et « Appliquer aussi à… » de l'ancienne feuille des matières ne sont pas repris.
8. « Ouvrir l'appareil photo » reste sur les écrans tactiles : certains Android ne le proposent pas dans le choix d'un fichier.
9. La démo de 20 secondes n'est plus qu'un lien : elle montre les anciens écrans, elle est à refaire.
10. Les créneaux de rappel viennent de `creneauxRappel()` : « Dès que possible » apparaîtra avec la fusion, sans reprise ici.

**Tests** : 613 avant, 627 après. Réécrits : écrans, coordonnées, reprise, attente, résultat, exemples, tunnel. Retirés avec ce qu'ils
décrivaient : les exemples visibles sans coordonnées (l'énoncé demande l'inverse), les versions 1 et 2 d'un exemple, les pictos des zones,
les schémas de l'écran Photo, `titrePiece`, les dimensions de la photo, l'écran « matières sans photo », l'ancien ordre des écrans.
Honnêteté, prix, accessibilité, référencement, formulaires : aucune règle affaiblie.

**À essayer par Lucas sur le site en ligne**
- Une vraie génération, sur une photo prise au téléphone puis sur une cuisine modèle : durée, qualité, image dans le CRM.
- Le contrôle anti-robot : aucune clé sur ce poste, il n'a jamais été affiché dans les nouveaux écrans.
- L'appareil photo et une photo HEIC d'iPhone ; le geste de retour d'iOS entre les étapes ; le clavier au-dessus de la feuille du devis.
- « Me prévenir par e-mail quand c'est prêt », puis le lien du mail sur un autre appareil.
- Un créneau de rappel et un devis, puis la fiche dans le CRM : une seule fiche, dans l'ordre.

**Reste**
- Les textes d'échec du CRM et le mail « simulation prête » n'ont pas changé.

## Site 4.0, lot 5 : les pages Matières (26/12/2026)

**Fait**
- `/matieres`, les sept pages de famille et les 497 fiches ont les teintes du simulateur : puces, recherche, clair / moyen /
  foncé, grands carrés deux par ligne, vrais échantillons. Le détail est dans `docs/DESIGN.md`, « Les matières ».
- Un seul jeu de pièces (`simulation/ElementsCatalogue.tsx`, `lib/simulateur/teintes-proposees.ts`) pour « Tout voir » du
  simulateur, `/matieres` et les familles. `FeuilleTeintes` a été réécrite avec.
- La recherche comprend les mots français : vert, bleu, blanc, terre cuite, unis, pierres, bois clair, pailleté.
- Ménage : la variante `compact` d'`EnteteSite`, les branches d'échec d'`EcranAttente` (et leurs propriétés dans
  `EtapeSimulations`), les tiroirs, l'affinage, la bande des teintes, les vedettes de famille.
- Adresses, titres, descriptions, données structurées, plan du site, 52 fiches indexées, valeurs `depuis` : inchangés.

**Décisions**
1. Une recherche qui commence ouvre « Tout » : « chêne » tapé sous « Unis » ne trouvait rien. Vaut aussi dans le simulateur.
2. 20 teintes d'abord, puis 32 par 32 : la suite de la page reste à portée de pouce.
3. Les listes « teinte » et « finition » et la case « Vue dans une ambiance » sont parties : la recherche et clair / moyen /
   foncé font le même travail en un geste.
4. « Uni » remplace « Couleur » sous le nom d'une matière, partout. Le titre « Couleurs », son adresse et son fil d'Ariane
   restent, pour Google.
5. Le code couleur, la pastille et l'écart chiffré entre deux teintes ne s'affichent plus : ils ne disent rien à un client.
6. Dans la matière en grand, le cœur est à côté du nom ; le second bouton devient « La voir en vrai chez moi ».
7. Sur une page de famille, au téléphone, le rouge est celui de la barre du bas : les teintes montent d'autant.
8. « Les plus choisies » est écrit une seule fois (`TITRE_CHOISIES`). **Toujours à confirmer par Lucas** ; à défaut, « Notre
   sélection ».

**Tests** : 631 avant, 633 après. Réécrits avec la page qu'ils décrivaient : `matieres`, `familles`, `fiches`, une partie de `perf`.
Quatre retirés avec ce qu'ils décrivaient : les sept tiroirs, l'affinage par teinte et finition, la bande des teintes, les vedettes
de famille. Six ajoutés : clair / moyen / foncé, les mots français, « Tout » à la recherche, le premier lot, les familles. Honnêteté, référencement,
accessibilité, maillage : aucune règle affaiblie.

**À essayer par Lucas sur le site en ligne**
- Au téléphone : une famille, « Foncé », « Voir plus de teintes », puis un carré en grand et le geste de retour.
- « La voir en vrai chez moi » depuis une matière : la référence arrive bien dans la demande, puis dans le CRM.

**Reste**
- Le film de « Choisir sans se tromper » a l'ancienne charte (papier crème, empattements) et son étiquette « Ambiance » couvre son
  titre. Gardé parce qu'il porte une donnée structurée (`VideoObject`) : à refaire, ou à retirer si Lucas préfère.
- Les notes des 52 fiches indexées disent « on l'a posé sur… » à propos d'images d'ambiance. Textes indexés, non touchés ici :
  Lucas dira s'il faut écrire « on l'a essayé sur… ».
- La feuille des matières de l'espace client (`FeuilleCatalogue`) garde ses anciens mots : lot 7 n'a changé aucun texte.

## Site 4.0, lot 7 : l'espace client (26/12/2026)

**Fait**
- Tous les écrans de `/e/…` (accueil, projets, photos, projet, simulations, création, devis, paiement, avis, coordonnées,
  documents, contact, favoris, vérification, liens expirés, hors réseau) ont le style du site. Mêmes textes, mêmes étapes, mêmes
  boutons, mêmes appels au CRM. Le détail est dans `docs/DESIGN.md`, « L'espace client ».
- Comparé avant et après sur 72 situations simulées, au téléphone : textes, boutons, images décrites et requêtes identiques, à deux
  écarts près, voulus (décisions 3 et 4).
- Corrigé au passage : cinq boutons ou liens faisaient moins de 44 px de haut, des textes étaient à 12 px, et « Composer mon
  mélange » montrait deux boutons rouges.
- Ménage : `BoutonPrincipal`, `BoutonSecondaire`, `LienPrincipal`, `Surtitre`, `Carte` et `FOCUS` de l'espace ; `--espace-1` à
  `--espace-4` ; l'attribut `data-theme` ; la grande taille de `TuileFilm` ; les réexportations de `FeuilleCatalogue`.

**Décisions**
1. « Catalogue, Documents, Contact » étaient trois tuiles serrées : c'est une liste, une ligne chacun.
2. « Envoyer ma demande » (avis de CoverSwap) est noir : le rouge reste à « Valider mon mélange ».
3. Dans le devis, le mot du champ reste visible au-dessus de ce qu'on tape (il disparaissait).
4. Un code postal faux est annoncé aux lecteurs d'écran ; les chevrons « › » sont des dessins, plus des caractères.
5. L'espace devant « : ; ? ! » est insécable dans les titres et les messages : plus de ligne qui commence par « : »
   (`lib/typographie.ts`, que les guides et les matières utilisent aussi).

**Tests** : 633 avant, 634 après. Réécrits parce qu'ils décrivaient l'ancien dessin : les boutons rouges de l'espace (`theme`),
le cadre des pictogrammes (`relecture-def`), la vignette de `TuileFilm` (`perf`). Ajouté : aucun ancien rayon, aucune ombre, rien à
toucher sous 44 px de haut dans `components/espace/`. Aucune règle affaiblie.

**Mots notés, pas changés** (l'énoncé demandait de ne toucher à aucun texte)
- « Créer une autre simulation » s'affiche aussi quand il n'y en a encore aucune.
- La feuille des matières dit « échantillon » là où le simulateur dit « teinte », et son exemple de recherche n'est pas le même.
- « Vérifiez vos coordonnées » et « À compléter » disent deux fois la même chose sur l'accueil du projet.

**À essayer par Lucas**
- Sur son téléphone, avec un vrai lien d'espace : envoyer une photo, ouvrir une simulation, signer au doigt sur un devis d'essai.

**Reste**
- La page d'entrée « Espace client » est un encart de `/contact` : elle suit le lot 6.

## Site 4.0, lot 6 : les pages de lecture (26/12/2026)

**Fait**
- `/realisations`, `/inspirations`, `/comment-ca-marche`, les quatre `/prestations/<slug>`, `/pro`, `/zones` et les deux gabarits de
  ville, les guides, `/contact`, les pages légales, la 404 et la désinscription : le gabarit et les titres de l'accueil. Le détail par
  page est dans `docs/DESIGN.md`, « Les pages de lecture ».
- « Simuler… » et « Être rappelé » dès le premier écran partout. Au téléphone, la barre du bas les porte, et son bouton rouge suit la page
  (`ACTIONS_DES_PAGES`).
- Piles de cartes devenues des bandeaux ; sections qui redisaient l'accueil retirées. À 390 px : prestation cuisine 13 500 → 7 200 px,
  comment ça marche 13 300 → 9 600 px, réalisations 4 900 → 3 000 px.
- `/realisations` : « Les premières réalisations arrivent » a disparu. Le CRM ne rend aucune réalisation aujourd'hui : la page s'ouvre sur
  les quatre avant / après, dits « Ambiance ».

**Référencement** : 67 pages comparées au site en ligne (titre, description, `h1`, adresse canonique, liens internes, types de données
structurées). Plan du site identique (129 adresses), aucun lien interne perdu. Les écarts de description et `UnitPriceSpecification` viennent
du retrait des prix (lot 3). Au lot 6, un seul écart : le `h1` des pages `/zones/<ville>` n'a plus son tiret, ses mots sont les mêmes.

**Mesures** : tableau avant / après dans `docs/SEO.md`. `/realisations` perd trois points (91 → 88), les autres pages en gagnent.

**Décisions**
1. Le film de `/comment-ca-marche` reste, au clic, derrière la photo de la pose. Son affiche d'origine ne sert plus qu'au balisage `VideoObject`.
2. Pas de curseur dans un bandeau : le doigt sert à faire défiler. Le curseur reste à l'ouverture et sur `/inspirations`.
3. Le bandeau cache « Précédent » et « Suivant » quand tout tient à l'écran, et se mesure par `ResizeObserver` (`base/Bandeau`).
4. `/contact` : le rouge est « Envoyer ma demande » ; le numéro et « Être rappelé » sont clairs.
5. Pages légales : les mots n'ont pas changé, sauf la ponctuation et « Article N. » dans les titres.
6. `/comment-ca-marche` garde les quatre avantages du devis en ligne : ces textes de l'ancienne `/devis` sont protégés par un test.
7. Les vitrages n'ont pas d'image : la bibliothèque n'en contient aucune, et rien n'est montré à la place.

**Tests** : 632 avant, 633 après (un ajouté : l'action de la barre du bas selon la page). Aucun retiré. Réécrits parce qu'ils décrivaient
l'ancienne page : `autres-pages`, `donnees-structurees`, `maillage`, `inspirations`, `metadonnees` (le fil d'Ariane passe par `OuverturePage`,
qui est vérifiée à son tour), `videos`, `tunnel`, `accueil`. Honnêteté, prix, accessibilité, formulaires : règles inchangées.

**À trancher par Lucas** (rien n'a été changé)
- Horaires : 8 h – 17 h vient de `src/lib/entreprise.ts` (page contact, `llms.txt`, horaires envoyés à Google) ; 9 h – 19 h vient de
  `src/lib/rappel.ts` (créneaux du CRM).
- Démontage : `data/prestations.ts` (meubles) et le guide du prix disent que les façades se démontent et que les placards n'ont pas à être
  vidés ; `/comment-ca-marche` et `/realisations` disent « sans démontage », et de vider les tiroirs.
- Mentions légales : deux « [À compléter …] » sont publics (assureur, médiateur de la consommation). Le lien vers la plateforme européenne de
  règlement des litiges est à vérifier.
- `reel-avant-apres.mp4` et `presentoir.mp4` ne sont montrés nulle part (`git grep`) ; ils sont toujours dans le dépôt.

**Reste**
- L'intérieur du film `comment-ca-marche.mp4` est à l'ancien style.
- Non vérifiable ici : un vrai iPhone (clavier, bandeaux au doigt), l'anti-robot, un envoi réel de formulaire.

## Site 4.0, vérification finale (27/12/2026)

Relu par un agent qui n'avait rien codé, sur le site construit, avec un faux CRM : 574 adresses, 145 pages à 360, 390 et 1 440 px, les
boutons de 26 gabarits, le simulateur, les quatre formulaires, l'espace client (72 situations). Aucun défaut bloquant.

**Corrigé**
- « Favoris » s'affichait sur les pages de famille et menait à une page introuvable : la puce ne reste que sur `/matieres`.
- Après un envoi depuis `/contact` ou `/pro`, « Message envoyé » était hors de l'écran : il y revient, avec le focus.
- Un numéro trop court est signalé avant l'envoi sur ces deux pages, comme dans « Être rappelé ».
- Pages de ville : la première image se charge tout de suite (82 → 89 à l'essai, `BandeauCuisines` `immediat`).
- Pages de ville : la phrase sur les photos de chantiers redit que des ambiances y figurent aussi, étiquetées.
- L'accueil a de nouveau un lien vers `/prestations/cuisine`.
- Neuf notes de matières disaient « posé sur… » sans préciser « en ambiance ».
- En-tête sur deux lignes quand le texte du navigateur est très agrandi : « Menu » sortait de l'écran.

**Mesures** (téléphone, médiane de 3, avant → après, poste chargé : lire les écarts) : accueil 74 → 93, simulateur 81 → 87, matières
71 → 81, fiche NF13 83 → 92, guide du prix 82 → 89, contact 82 → 84, prestation cuisine 82 → 77, Montpellier 83 → 81 avant la correction
ci-dessus. Accessibilité, bonnes pratiques, SEO : 100 partout. Les trois points perdus par `/realisations` au lot 6 ne se confirment pas
(87 → 88 en alternance).

**À arbitrer par Lucas** : le titre de l'accueil ne dit plus « transformée en une journée », sa FAQ passe de six à trois questions et son texte
de 1 366 à 506 mots. C'est voulu par la maquette, mais Google lit moins de choses : à regarder dans la Search Console d'ici un mois.

## Exactitude des textes (27/12/2026)

Les phrases que rien ne confirme sont corrigées partout : pages, FAQ, guides, villes, conditions de vente, données structurées,
`/llms.txt`, image de partage. Les règles sont dans `docs/DESIGN.md`, « Ce qu'on affirme » ; les phrases communes vivent dans
`src/lib/offre-legere.ts` ; `src/app/affirmations.test.ts` interdit le retour des anciennes, dans les sources et dans les pages rendues.

- Garantie : 10 ans, le film, par son fabricant, hors sol et extérieur. Plus aucune durée annoncée pour la pose ; les garanties légales restent.
- Chaleur, retrait, rayures, entretien : une formule nuancée, la même partout. Acompte : 40 % minimum à la signature.
- Adresse publique : `coverswap.contact@gmail.com`. L'expéditeur technique des alertes (`noreply@coverswap.fr`, Resend) ne change pas : une
  adresse Gmail y serait refusée.
- Mentions légales : la rubrique d'assurance et les deux textes entre crochets sont retirés.
- Les nombres par famille se comptent dans `revetements.json` ; « Voir toutes les matières » remplace le nombre sur les prestations.
- `node scripts/generate-assets.mjs partage-matieres` refait une seule image de partage.

**À confirmer par Lucas** : le nom du médiateur de la consommation (aucun n'est affiché) ; s'il veut annoncer une durée pour sa pose ; la
valeur de `LEAD_FALLBACK_EMAIL` sur Vercel, qui peut encore porter l'ancienne adresse.

**Reste** : le film `presentoir-boucle.mp4` et son affiche montrent un nombre de matières incrusté.

## Le parcours : contact, rappel, devis (27/12/2026)

- **Avant le rendu** : « Voir ma cuisine en … » ouvre une petite fenêtre sur la photo (`FenetreContact.tsx`) : prénom, téléphone, e-mail,
  curseur dans la première case. Rien n'est lancé avant ; la fermer ramène aux teintes.
- **« Être rappelé »** : « Choisir un autre moment » (`lib/rappel.ts`, `ChoixCreneau.tsx`), sans week-end, jour férié ni moment passé. Les
  créneaux du résultat du simulateur n'ont pas changé.
- **Le devis** : code postal et ville seulement ; taille, données et case des e-mails repliées.
- `scripts/parcours-simulateur.mjs` a un scénario de plus, `fenetre` (focus, Échap, clavier du téléphone).
- Captures avant / après : `docs/captures/mission-2027/`.

**Fait dans le CRM depuis** : le moment choisi est daté, et des coordonnées laissées avant le rendu ne valent plus une demande de devis.

## Le catalogue des matières, relevé officiel (27/12/2026)

**Fait** (mode d'emploi : `docs/SUIVI.md` § 13)
- 454 références au lieu de 497 : 130 ajoutées, 173 arrêtées et gardées (`horsCatalogue`), 104 noms et 7 familles corrigés. Nouvelle
  famille « Liège et végétal » (`/matieres/liege-vegetal`).
- La fiche dit la gamme, la finition, la disponibilité, la largeur, la garantie du film, les versions (renforcée, sans PVC, grande
  largeur) ; pour quelques références, l'eau, le retrait, l'entretien.
- Garantie : 10 ans pour 413 références, 5 ans pour 41. La phrase courte reste ; les textes qui détaillent le disent.
- 180 redirections calculées (`scripts/redirections-catalogue.mjs`) : 173 fiches vers leur famille, 7 vers leur nouvelle famille.
- Tous les nombres se comptent ; l'image de partage des matières est refaite avec Natural Oak AG14.
- `/api/catalogue` : nouveaux champs, et les arrêtées à part.

**Décisions**
1. Une ambiance montre une vraie matière : son nom ne change pas quand la référence s'arrête, on écrit « (référence arrêtée) » et
   « Essayer sur ma photo » remplace « Essayer cette composition » dès qu'une de ses matières est arrêtée.
2. Une version (renforcée, sans PVC, grande largeur) n'est pas une « teinte voisine » : même dessin, elle est citée à part.
3. Le film du présentoir quitte `/matieres` : le nombre incrusté (497) est faux. Il reste dans `lib/videos.ts`, prêt à revenir refait.
4. Les photos et couleurs des 324 références déjà au site sont gardées.
5. Un échantillon que le CRM n'a pas encore laisse voir la couleur mesurée, sans icône cassée (`VignettesManquantes`, dans le gabarit).

**À confirmer par Lucas** : pour une trentaine de références, la photo actuelle du fabricant n'a plus tout à fait la teinte de la
nôtre (NH61, AA05, NF83, F7, NH11, Q50 d'abord) : comparer avec l'échantillon physique avant de changer la photo et la couleur.
Quelques noms officiels portent une coquille (NF78 « Gilged Oak », NE55 « Caffee Latte », NK24 « Suede Champage ») : gardés tels quels.

**Fait dans le CRM depuis** : il lit les nouveaux champs et la clé `horsCatalogue`. Une référence arrêtée reste lisible, elle n'est plus proposée.

## Les contenus, l'air et le feu, la FAQ (27/12/2026)

**Fait**
- Sept guides enrichis, deux créés (`articles-choisir.ts`) : poser soi-même ou faire poser, garder ses meubles. Qui porte quel sujet, et
  les sources : `docs/SEO.md`. Dans un guide, une ligne vide sépare deux paragraphes.
- Fiches : « L'air de la maison » et « En cas de feu » en mots simples ; les mentions officielles en petit, tout en bas.
- FAQ de `/comment-ca-marche` : sept questions de plus. Prestations : le plan de travail, les matières à éviter dans une salle de bain.
- Les questions posées deux fois avec deux réponses sont renommées ou réunies (testé).

**Décisions**
1. Une référence sans mesure de l'air le dit ; elle ne montre jamais A+.
2. Nous ne recouvrons toujours pas l'intérieur d'une douche, même si le fabricant l'admet : c'est notre pratique, elle ne change pas.
3. Délai « sur commande » : celui des fiches du fabricant (2 à 3 semaines), sa FAQ annonce une fourchette plus large.
4. Retiré du guide location : « le logement se reloue plus vite ».

**À confirmer par Lucas**
- Démonte-t-on les façades ? Le site dit « sans démontage » presque partout, mais la FAQ des meubles et le guide du prix disent que nous
  les démontons. Laissé tel quel : lui seul sait.
- Le silicone au bord des films, près de l'eau, et le délai de 2 à 3 semaines sur commande.
- « Jusqu'à cinq fois moins cher qu'une rénovation classique » (guide du prix) : d'où vient ce chiffre ?

## Vérification finale en ligne, et le nouvel accueil (27/12/2026)

- Relu sur coverswap.fr : les 127 pages du plan, les 627 adresses du catalogue (454 fiches, 173 redirections), contact, mentions légales, CGV.
- « Choisir un autre moment » joué de bout en bout à 320, 390, 430 et 1440 px, réponse du serveur simulée dans le navigateur : aucun formulaire envoyé.
- **Le nouvel accueil (avant / après à faire glisser, présentation des matières) est publié depuis le 28/12/2026, avec le oui de Lucas.** Captures :
  `docs/captures/accueil-a-valider/`. Pour revenir en arrière : annuler les fichiers de `src/components/accueil/`, `src/app/page.tsx` et les images d'ouverture.
