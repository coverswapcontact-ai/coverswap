# Direction artistique du site

Le site 4.0 remplace « La Revue » (site 3.0). La règle : on voit la cuisine, une question simple, un bouton. Une
personne de 60 ans pressée, sur son téléphone, comprend en trois secondes et sait où appuyer.

Plan : [Site 4.0, composants](#site-40-composants) (le mode d'emploi) · [Jetons](#jetons) · [La police](#la-police) ·
[Règles](#règles) · [Détail de quelques composants](#détail-de-quelques-composants) · puis les pages, encore décrites
comme au site 3.0 jusqu'à ce que leur lot les refasse.

## Site 4.0, composants

Avant d'écrire une page, prendre ces briques ; ne pas en dessiner d'autres. Les nouvelles sont dans
`src/components/base/`, celles que le simulateur et l'espace partageaient déjà dans `src/components/simulation/`.

| Besoin | Composant | À savoir |
|---|---|---|
| Une section | `simulation/Section` (`titre`, `intro`, `large`, `differee`) | Toujours blanche, même bord gauche que le logo. 32 px d'air, 64 dès 768 px. Rien au-dessus du titre. `ton="encre"` : le dernier appel seulement |
| Une action | `simulation/Bouton` (`<button>`), `simulation/Lien` (`<a>`) | 56 px, un verbe. `principal` rouge (un par écran), `fort` noir, `clair` gris, `sur-encre` sur un bloc noir, `discret` souligné |
| Un choix en un geste | `base/Puce` (`choisie`), `classesPuce()` pour un lien | Pilule de 44 px ; choisie, elle passe au noir |
| Un champ | `base/Champ` (`etiquette`, `erreur`, `aide`) | 56 px, 17 px (pas de zoom sur iPhone) ; l'étiquette reste visible. `CLASSES_CHAMP` + `CLASSES_ETIQUETTE` pour `<select>` et `<textarea>` |
| Grouper ce qui va ensemble | `base/Carte` (`href` : toute la carte est le lien) | Surface grise, 16 px, sans bordure ni ombre. Un formulaire, un avis, une porte d'entrée. **Pas de rangée de cartes identiques** : pour une suite de textes, une liste séparée d'un trait |
| Une feuille qui monte du bas | `simulation/Feuille` (`titre`, `sousTitre`, `pied`) | Vrai dialogue : focus tenu et rendu, Échap, retour arrière, glisser vers le bas ; centrée sur ordinateur |
| Plusieurs photos | `base/Bandeau` (`nom`, un enfant par vue) | On glisse au doigt, la vue suivante dépasse ; « Précédent » / « Suivant » dès 768 px. Dans une `Section large` |
| Un avant / après | `simulation/AvantApres` (`ratio` obligatoire) | Voir plus bas |
| Une matière | `base/Echantillon`, `base/Cartel`, `ambiances/MatieresPosees` | La vraie vignette du CRM, son nom, « Couleur · RM20 » |
| L'honnêteté d'une image | `simulation/Etiquette` | Voir plus bas. Jamais retirée |

- **Sur une surface** (`Carte`, ou la classe `sur-surface`), boutons clairs, puces et champs deviennent blancs tout seuls
  (jeton `--color-pose`). Rien à passer.
- **Titres** : `titre-1` (34 px, 56 dès 768), `titre-2` (25, 36), `titre-3` (19, 21). Corps : `texte` (17 px),
  `texte-2` (16 px, gris). Le nom d'un petit groupe (« Finition ») : `intertitre`, en casse normale, jamais au-dessus
  d'un titre.
- Voir le rendu de tout cela : `docs/captures/site-4-0/composants-390.jpg`, `composants-1440.jpg`, `composants-feuille-390.jpg`.
- Vérifiés par `components/base/base.test.ts`, `components/simulation/composants.test.ts` et `app/theme.test.ts`.

**Ce qui est parti, et que `theme.test.ts` empêche de revenir** : grain et papier crème, titres à empattements et
italiques, filets, grands numéros, bandes de matière, pastille « 497 matières », teintes par prestation, cartels en
capitales espacées, surtitres au-dessus des titres. L'ordre d'une étape se dit dans son titre (« 1. La photo »).

## Jetons

Une seule source : le bloc `@theme` de `src/app/globals.css`. Les composants passent par les classes (`bg-fond-2`,
`text-encre-2`…) ou `var(--color-*)`, jamais par un hexadécimal ; les scripts d'images lisent le même bloc
(`lireJetons()` de `scripts/jetons.mjs`).

| Jeton | Valeur | Rôle |
|---|---|---|
| `fond` | `#FFFFFF` | la page, et la barre du navigateur (`themeColor`) |
| `fond-2` | `#F1F1EE` | la surface : cartes, champs, puces, cadre d'une photo qui charge |
| `encre` | `#141414` | le texte ; bouton fort, puce choisie, dernier appel, pied de page |
| `encre-2` | `#55554F` | le texte secondaire ; jamais sur l'encre |
| `trait` | `#E6E6E1` | séparations de liste et survols ; jamais du texte |
| `accent`, `accent-survol` | `#B3261E`, `#8F1E18` | l'action principale, et le logo |
| `alerte-fond`, `alerte-texte` | `#FBF0E2`, `#7A3A14` | erreurs et avertissements : brun, pas rouge |
| `succes-fond`, `succes` | `#E6F0E4`, `#2E6741` | une confirmation |
| `encre-survol`, `sur-encre-2` | `#333330`, `#BDBDB6` | le bouton noir survolé ; le texte secondaire sur l'encre |
| `sombre`, `blanc` | `#0C0C0C`, `#FFFFFF` | le plein écran ; le texte sur le rouge, l'encre ou le sombre |
| `google` | `#5E5E5E` | la mention « Google Maps » des avis (gris imposé par Google) |

Rayons : 14 px (vignettes, champs), 16 px (boutons, cartes, images), 26 px (feuilles).

**Contrastes** (WCAG, calculés par `contraste()`, vérifiés par `theme.test.ts` ; seuil 4,5:1) :

| Texte | sur `fond` | sur `fond-2` | ailleurs |
|---|---|---|---|
| `encre` | 18,42 | 16,28 | |
| `encre-2` | 7,50 | 6,63 | sur l'encre 2,46 : **interdit** |
| `accent` | 6,54 | 5,78 | blanc sur l'accent 6,54 ; survolé 8,87 |
| `alerte-texte` | 8,60 | 7,60 | sur `alerte-fond` 7,64 |
| `succes` | 6,70 | 5,92 | sur `succes-fond` 5,73 |
| `sur-encre-2` | | | sur l'encre 9,75 |
| `google` | 6,48 | 5,73 | |
| blanc de l'étiquette | | | 7,34 au pire (posée sur une photo blanche) |

## La police

**Radio Canada Big**, titres et texte, chargée par `next/font` dans `src/app/layout.tsx` : un seul fichier variable
(400 à 700), servi par le site, préchargé, `swap`, police de repli ajustée.

Comparée sur l'accueil à 390 px à Host Grotesk (`docs/captures/site-4-0/police-a.jpg` et `police-b.jpg`) : ses traits
sont plus denses à 13 et 15 px, là où une vue fatiguée décroche ; ses titres tiennent en moins de lignes ; ses chiffres
sont sobres. Host Grotesk est plus légère, écarte trop les mots, et son « 1 » à empattement gêne la lecture d'un
prix ou d'un numéro de téléphone.

- Ses espaces sont serrés d'origine : `word-spacing` de 0,04 em sur le corps, 0,06 em sur les grands titres.
- Pas de `tabular-nums` : dans cette police, il élargit aussi l'espace et la virgule (« 1  000 € »).
- Pas d'italique : la police n'en a pas, le navigateur l'imiterait.

## Règles

1. **Le rouge** : une seule action par écran, la principale, plus le logo. Une sélection est noire, une erreur brune, un
   favori noir. `theme.test.ts` relit toutes les sources.
2. **Toute image générée porte son étiquette** ; une vraie réalisation passe toujours en premier.
3. **Téléphone d'abord** : 390 px, rien ne déborde à 360, 44 px au moins pour ce qui se touche.
4. **Les places sont réservées** : une image, un curseur a sa hauteur avant de charger.
5. **Les mots** : phrases courtes, vouvoiement, un bouton dit ce qui se passe. Pas de jargon de décorateur
   (`ton.test.ts`).
6. **Le focus** : contour de 3 px à l'encre, décalé de 2 px ; blanc sur un bloc encre.

## Détail de quelques composants

### L'étiquette d'honnêteté — `simulation/Etiquette.tsx`

Une pilule d'encre à 72 %, le texte en blanc, un seul dessin partout :

| Texte | Sur quoi |
|---|---|
| Réalisation | un vrai chantier (toujours montré en premier) |
| Simulation | un rendu du simulateur, rien d'autre |
| Ambiance | une image générée (photos d'ambiance, photos utiles) |
| Ambiance · avant / après | un avant / après généré |
| Démonstration | l'affiche de la démo du simulateur : l'outil filmé, ni chantier ni ambiance |
| Avant, Après | les deux côtés d'un curseur |

Les pictos n'en portent pas. Sur une image décorative (`alt=""`), l'étiquette est muette (`muette`).
`src/app/honnetete.test.ts` le vérifie sur les pages rendues, image par image.

### Le curseur avant / après — `simulation/AvantApres.tsx`

Les deux images superposées, l'« avant » découpé par le curseur ; poignée de 48 px qu'on glisse au doigt (la page
défile ailleurs), un toucher sur l'image place le curseur.

- **Au clavier** (`curseur-clavier.ts`) : ← → ↑ ↓ de 5 %, Page ↑ / Page ↓ de 25 %, Début (tout après), Fin (tout
  avant) ; ces touches ne font pas défiler la page pendant qu'on règle (`preventDefault`), les autres gardent leur
  effet. `role="slider"`, nommé « Comparer avant et après », valeur et texte de valeur annoncés.
- **Place réservée** : `ratio` obligatoire hors espace client (testé), les deux images remplissent le cadre de la même
  façon.
- Pastilles « Avant » / « Après » en haut, l'étiquette d'honnêteté en bas à gauche.
- Mission 22 (partie B), `film` : le reel avant / après de l'ouverture — un troisième bouton « Voir en 15 s » à côté de
  « Comparer » et « Plein écran » dès 768 px ; au téléphone (outils cachés), un petit bouton blanc en bas à droite de
  l'image, qui ne déplace pas le curseur. Il ouvre le film dans la visionneuse (section suivante).

### Vidéos — `base/Video.tsx`

Mission 22, partie B (énoncé, § 6). Quatre films motion design, muets, dans `public/videos/` (`lib/videos.ts` : fichier,
empreinte, dimensions, durée, affiche, étiquette, titre, description), plus la boucle courte du présentoir. Un seul
composant serveur, `Video`, par `id` et par `mode` ; il pose le `VideoObject` de la page (docs/SEO.md) et rend :

| Mode | Ce qu'on voit | Où |
|---|---|---|
| `clic` | l'affiche (AVIF préparé, étiquette d'honnêteté, place réservée au rapport du film) ; tout le cadre est un bouton blanc centré « Voir en 30 s » | « Comment on travaille » (accueil, au-dessus des étapes) ; le bloc de tête de `/comment-ca-marche` (`priorite` : l'affiche est le LCP) ; la démo du simulateur dans un cadre de téléphone (`cadre="telephone"`, bord d'encre de 6 px, coins 28 px) |
| `boucle` | l'affiche, puis le film en boucle muette par-dessus, en fondu, dès qu'il est à l'écran et que le visiteur a fait un premier geste ; bouton « Pause » / « Lire » (44 px, en bas à droite, l'état réel) | le présentoir, à droite du titre de `/matieres` dès 1 024 px (420 px), sous le titre au téléphone |
| `lien` | un lien de texte souligné, sans affiche | « Voir le présentoir en 20 s » (Le présentoir), « Voir la démo · 20 s » (Par où commencer ?, écran Pièce du simulateur au téléphone) |

- **La visionneuse** : le clic ouvre `PleinEcran` en mode `video` — le film centré sur le fond sombre, `controls
  autoplay playsinline`, modal (page verrouillée, focus gardé, Échap et geste retour) ; **muet par défaut**, le bouton
  « Son » de l'en-tête l'active (une voix off viendra peut-être), jamais d'office. Le plein écran et son code ne sont
  chargés qu'au premier geste vers le bouton (`BoutonVideo`, comme « Plein écran » du curseur).
- **Aucun octet de vidéo au premier affichage** : aucun `<video>` dans le HTML des pages (le mode `clic` n'en crée
  qu'au clic, dans la visionneuse ; la boucle ne monte le sien que dans le navigateur, quand son cadre est à l'écran,
  après le `load` de la page **et après le premier geste du visiteur** — défilement, souris, toucher, clavier, molette,
  ou le bouton « Lire » —, `preload="none"`) ; seules les affiches partent, en AVIF, différées sauf `priorite` /
  `immediat`. Elle se met en pause hors écran (IntersectionObserver). Pourquoi le geste : créer un lecteur vidéo coûte
  jusqu'à 600 ms de fil principal sur un navigateur sans décodage matériel (Lighthouse, Chrome sans GPU : `/matieres`
  tombait de 86 à 70) ; une page qui vient d'arriver ne le paie pas, et un visiteur qui bouge ne voit pas la
  différence (la souris bouge dès l'arrivée, le pouce défile).
- **Moins de mouvement** (`prefers-reduced-motion`) : la boucle ne joue pas ; on voit l'affiche et « Lire ».
- **Le rouge reste au bouton principal de la page** : les boutons vidéo sont blancs à l'encre (le dessin des outils du
  curseur), 44 px au moins ; `Video.tsx` est dans `base/` (jamais « use client », jamais une couleur en dur) ; ses parts
  clientes, `simulation/BoutonVideo.tsx` et `simulation/VideoBoucle.tsx`, sont sur la liste blanche de `perf.test.ts`.
- **L'étiquette d'honnêteté sur chaque affiche** : « Ambiance » (reel, présentoir, « Comment ça marche » : des ambiances
  générées), « Démonstration » (la démo du simulateur). `honnetete.test.ts` le tient sur les pages rendues.
- **Cache** : `/videos/*` immuable un an (`next.config.ts`), chaque adresse avec l'empreinte de son fichier (`?v=`,
  vérifiée par `videos.test.ts` : une vidéo remplacée sans nouvelle empreinte fait échouer le test).

---

**À partir d'ici, le document décrit encore le site 3.0, page par page.** La mécanique (données, ordre des preuves, règles de
référencement, accessibilité, performance) reste vraie ; l'habillage (papier, filets, teintes, grands numéros, bandes de
matière, bouton « secondaire » devenu « clair ») ne l'est plus. Le lot qui refait une page réécrit sa section.

## Le gabarit

Site 4.0, lot 2. Ce qui entoure toutes les pages (le simulateur garde son en-tête `compact` ; l'espace client et la
désinscription n'ont rien de tout cela). Testé par `src/components/gabarit.test.ts`.

**Un seul rouge par écran** : le bouton rouge de la page, ou celui de la barre du bas. L'en-tête n'en a pas (hors logo).

### L'en-tête — `EnteteSite.tsx` (serveur)

- Collé en haut, **60 px**, blanc, un trait fin dessous. Le lien d'évitement « Aller au contenu » est le premier arrêt du
  clavier.
- Le logo, puis deux pilules grises de 44 px (`classesPuce`) : **« Appeler »** (`tel:`) et **« Menu »**.
- Dès 1 024 px, les entrées remplacent « Menu » : Simulateur, puis `ENTREES_MENU` (`lib/navigation.ts`, seule liste lue
  par l'en-tête, le menu et le pied). Dès 1 280 px, le numéro s'écrit en entier à la place de « Appeler ».

### Le menu — `MenuMobile.tsx` (client)

Une `Feuille` : les cinq entrées et le contact, une ligne de 56 px chacune, puis « Simuler ma cuisine »
(`depuis=entete`). Chaque lien ferme la feuille avant de naviguer (`useLiensDeFeuille`). L'espace client reste au pied.

### La barre du bas — `BarreDuBas.tsx` (client)

Sous 768 px : « Être rappelé » (clair) et « Simuler ma cuisine » (rouge), `depuis=barre`. Montée une fois, dans
`layout.tsx` : **ne pas en remettre une dans une page**. Elle s'efface toute seule :

| Quand | Comment |
|---|---|
| un bouton rouge de la page est à l'écran | `Bouton` et `Lien` en `principal` portent `data-principal` |
| un formulaire ou un champ arrive à sa hauteur, ou l'on écrit dans la page | rien à faire |

- Un bouton de page qui dit la même chose qu'elle (« Simuler ma cuisine » dans une ouverture) prend `doubleBarre` sur
  `Lien` : il ne s'affiche qu'à partir de 768 px. Un bouton plus précis (« Essayer chez moi » d'une fiche) reste, la barre
  lui laisse la place.
- Le pied de page garde 7,5 rem sous ses derniers liens au téléphone.
- L'écran des matières du simulateur a son propre bouton collé (`simulation/BoutonColle.tsx`).

### « Être rappelé » — `accueil/FormulaireRappel.tsx` et `FeuilleRappel.tsx` (client)

Le bouton, puis la feuille (chargée au premier geste) : prénom, téléphone, un moment déjà choisi, « Rappelez-moi » en
noir. Un champ vide ou un numéro incomplet se dit sous le champ, sans envoi. L'usage des données et la case des e-mails
sont sous « Vos données et nos e-mails ». Puis « C'est noté » : le moment, le numéro relu, comment corriger.

### Le pied de page — `PiedDePage.tsx` (serveur)

`<footer id="pied-de-page">` en ton encre (`ton-encre bg-encre text-fond`, sans grain). « Une question ? » en
Playfair, le téléphone et l'e-mail au papier (15,42:1) ; les liens (inchangés : `LIENS_PIED`, réseaux, pages
légales) et le secondaire en `sur-encre-2` (6,69:1), au papier et soulignés au survol ; jamais le gris chaud
(2,92:1) ni l'encre en texte ; filets au papier à 20 %. Le focus passe au papier (`.ton-encre :focus-visible`).
Chaque lien fait au moins 44 × 44 px (`min-h-[44px] min-w-[44px]` : « Pro » et « CGV » étaient plus étroits).

### Le fil d'Ariane — `Breadcrumb.tsx` (serveur, lot F4)

Au-dessus du `h1` de toute page intérieure (14 px, gris chaud, la page courante en encre, `/` en séparateur muet,
chaque lien de 44 px de haut et de large au moins — lot F6 : « Bois » mesurait 29 px) ; il pose aussi le `BreadcrumbList` de la page à partir des mêmes éléments. Exceptions :
l'accueil n'en a pas ; le simulateur l'a **sous l'outil** (au-dessus de « Comment ça marche »), le premier écran
reste à l'outil. Le dernier élément d'un guide est son titre court (`titreSeo`) ; sur téléphone le fil passe alors
sur deux lignes, le bouton principal reste au premier écran.

## L'accueil

Lot B6, `src/app/page.tsx` et `src/components/accueil/`, dans l'ordre du tunnel (énoncé, § C.1). Captures de
référence : `docs/captures/site-3-0/accueil-390.jpg` et `accueil-1440.jpg`.

| Section | Ton | Ce qui la porte |
|---|---|---|
| 1. Ouverture | papier | l'avant / après en pleine largeur (1 152 px au plus, jamais plus haut que `100svh`), titre `titre-0` hors de la photo, principal + « Être rappelé » ; « Voir en 15 s » (le reel, mission 22) à côté de « Comparer » et « Plein écran », sur l'image au téléphone |
| — bande | chêne AG13 | |
| 2. Par où commencer ? | papier | douze pictos de 64 px (80 dès 768), un filet de 3 px à la teinte de la prestation au-dessus de chacun ; le lien « Voir la démo · 20 s » (mission 22) |
| 3. Des cuisines comme la vôtre | papier-2 | six curseurs, les cartels des matières sous chaque image |
| 4. Comment on travaille | papier | le film « Comment ça marche » au clic (affiche « Ambiance », « Voir en 30 s », mission 22), grands numéros à l'encre, photos étiquetées, preuve de finition, garanties entre filets d'encre, principal |
| — bande | marbre NE31 | |
| 5. Le présentoir | papier-2 | pastille « 497 matières », le lien « Voir le présentoir en 20 s » (mission 22), 8 échantillons, secondaire ; il se ferme sur la bande vert profond NF13 |
| 6. Réalisations | papier | les vraies d'abord, puis la rangée « Ambiances » (étiquette en tête de rangée et sur chaque image) |
| — bande | terracotta NH12 | |
| 7. Professionnels | encre | curseur, cartels `encre`, secondaire `sur-encre` |
| 8. Avis et prix | papier | note Google si elle existe, prix du CRM en `tabular-nums`, zone et garantie |
| — bande | bleu nuit M9 | |
| 9. Questions, dernier appel | papier-2, puis encre | `<details>` entre filets d'encre ; principal rouge + deux `sur-encre` |

- **Le titre reste hors de la photo** à toutes les largeurs : les façades vert profond occupent le tiers haut de
  l'image (meubles hauts) ; un voile d'encre les aurait noircies. Sur téléphone, la photo vient d'abord (ordre visuel),
  puis la légende, le titre et les deux boutons, tous au premier écran (390 × 660) ; dès 768 px, le titre court sur
  toute la largeur au-dessus de la photo.
- Deux bandes ne se suivent jamais : le vert profond ferme le présentoir au lieu de l'ouvrir (il aurait suivi le
  marbre).
- Une seule action principale par écran. Au téléphone, l'ouverture n'a plus de bouton : la barre du bas porte les deux.

## Le maillage des cartes d'ambiance (lot F5)

Toute carte d'ambiance (`CarteAmbiance` : accueil, prestations, `/pro`, `/inspirations`, `/realisations`, familles,
guides) mène à la fiche de chacune de ses matières — les cartels sont des liens (soulignés au survol) — et, sous les
cartels, à sa prestation : « La prestation : Covering cuisine » (`LiensAmbiance`, lien de 44 px ; le professionnel à
`/pro` ; les murs n'ont pas de page de prestation : rien, relecture D, E, F), omis sur la page de cette prestation. Même ligne sous les ambiances « Vue dans »
d'une fiche. Les cartels des ouvertures (prestations, `/pro`, comptoir de l'accueil, guide) sont aussi des liens.

## Les pages de prestation

Lot C1, `src/components/ContenuPrestation.tsx`, données `src/data/cas-prestations.ts` (énoncé, § C.2). Captures de
référence : `docs/captures/site-3-0/prestation-cuisine-390.jpg` et `prestation-cuisine-1440.jpg`. La page porte la
teinte de sa prestation (`styleTeinte`) : le trait devant le surtitre, les filets des cas et des villes, le filet des
cartels et des échantillons, la bande de matière de la teinte (RM20, M6, NH12) après les cas. Les « autres
prestations » portent chacune la leur. Vitrages : aucune teinte, ni image, ni cas, ni vedettes (page inchangée).

| Section | Ton | Ce qui la porte |
|---|---|---|
| 1. Ouverture | papier | téléphone : l'image, la légende, le titre, les boutons, l'accroche, les cartels ; dès 1 024 px, le texte à gauche (5/12) et l'image à droite (7/12), les cartels sous l'image |
| 2. Les cas | papier-2 | « Nos chantiers » (réalisations publiées de la pièce) d'abord, puis l'étiquette « Ambiance » et les cas en colonnes (1, 2 puis 3), séparés par un filet à la teinte |
| — bande | la teinte | |
| 3. Les matières | papier | 8 échantillons (`Echantillon`, filet à la teinte), « Voir les 497 matières » |
| 4. Présentation, surfaces | papier-2 | les textes de `data/prestations.ts`, cartes des surfaces et des atouts |
| 5. Déroulement | papier | |
| 6. Prix | papier-2 | le texte de la page, puis les tarifs du CRM de la famille (`ContenuPrix`, `familles`), « Estimer sur ma photo » |
| 7. Villes | papier | huit villes, de la plus proche, entre filets |
| 8. Questions | papier-2 | |
| 9. Autres prestations | papier | pastilles à la teinte de chacune |
| 10. Dernier appel | encre | principal rouge, « Être rappelé » et « Demander un devis » en `sur-encre` |

- **L'ouverture** : la première réalisation publiée de la pièce qui a ses deux photos (« Réalisation, <ville> »), sinon
  la paire d'ambiance de la page (« Ambiance · avant / après », sa légende, ses cartels) ; c'est le seul couple en
  `fetchPriority="high"`, et son « avant » est préchargé comme à l'accueil. Sur téléphone, l'accroche passe sous les
  boutons : le principal tient au premier écran (390 × 660 : 573-621 px).
- **Une seule action principale** : le simulateur de la pièce (`depuis=prestation-<slug>`), en haut et au dernier
  appel ; « Demander un devis » toujours visible en secondaire ; chaque cas a son lien « Essayer cette composition
  chez moi ».
- **Les cas** (`components/ambiances/CarteAmbiance.tsx`, partagé avec « Des cuisines comme la vôtre ») : titre,
  curseur ou photo seule étiquetés, cartels (2 colonnes au téléphone, 1 dans une colonne de cas), lien. Aucune image
  n'est à la fois l'ouverture et un cas ; l'après d'une paire est celui au plus petit ΔE affiché (sauf la bordeaux).

## La page Pro

Lot C2, `src/app/pro/page.tsx`, ce qu'elle montre dans `src/app/pro/vue.ts` (pur, testé), textes dans `contenu.ts`
(énoncé, § C.2). Captures de référence : `docs/captures/site-3-0/pro-390.jpg` et `pro-1440.jpg`. La page porte les
**deux teintes du professionnel** : Black Mat K1 (`--teinte`) sur les filets, Classic Walnut D1 (`--teinte-2`) sur le
filet des cartels et la bande de matière ; le trait du surtitre est double (K1 puis D1).

| Section | Ton | Ce qui la porte |
|---|---|---|
| 1. Ouverture | papier | la grille des prestations : téléphone, l'image, la légende, le titre, le bouton, la ligne ; dès 1 024 px, le texte à gauche (5/12), l'image et les cartels à droite (7/12) |
| 2. Des lieux comme le vôtre | papier-2 | « Nos chantiers » (réalisations PRO publiées), puis le bar en paire (4xl au plus), l'hôtel, la boutique, les bureaux en trois colonnes, chacun sous un filet K1 |
| — bande | Classic Walnut D1 | |
| 3. Trois arguments | papier | titres en Playfair, entre filets K1 |
| 4. Le formulaire | papier-2 | `FormulairePro`, inchangé |
| 5. En détail | papier | les textes de l'ancienne page, `BlocsPrestation` |
| 6. Dernier appel | encre | « Demander un devis pro » (principal, vers le formulaire) et « Être rappelé » (`sur-encre`, `depuis=pro`) |

- **Les vraies d'abord** : la première réalisation PRO publiée qui a ses deux photos prend l'ouverture (« Réalisation,
  <ville> »), les autres suivent sous « Nos chantiers » ; le comptoir descend alors en tête des lieux. Sans
  réalisation : le comptoir d'accueil avant → après bois (D1 + K1, le même que sur l'accueil), seul couple en
  `fetchPriority="high"`, son « avant » préchargé.
- **Aucun lien vers le simulateur** : les lieux sont des `CarteAmbiance sansLien` (titre, image étiquetée, cartels, une
  ligne). « Ambiance » sur l'hôtel, la boutique et les bureaux ; « Ambiance · avant / après » sur le comptoir et le bar.
  La section le dit dans son intro, sans pastille de tête (trois « Ambiance » exactement, testé).
- Une seule action : le devis pro. Sur téléphone, la ligne passe sous le bouton pour qu'il tienne au premier écran
  (390 × 660 : 591-639 px).
- Lot F5 (maillage) : le même comptoir dans son autre direction (vert sauge RM20, dessus marbre NE31) suit le bar,
  en paire (trois avant / après sur la page, jamais l'image de l'ouverture répétée) ; les cartels de l'ouverture et
  des lieux mènent aux fiches ; après « En détail », « Les matières de ces lieux » (huit échantillons, papier foncé,
  vers leur fiche) puis « Où nous intervenons » (les villes, `VillesIntervention`, le bloc des prestations), avant le
  dernier appel.

## La page Réalisations

Lot C5, `src/app/realisations/page.tsx`, paires dans `src/app/realisations/paires.ts` (pur, testé). Les vraies d'abord,
les images d'ambiance ensuite, dans une section à part :

| Section | Ton | Ce qui la porte |
|---|---|---|
| 1. Titre | papier | « Ce que ça donne », une phrase qui dit ce que la page montre vraiment |
| 2. Nos chantiers | papier | les réalisations publiées (`CarteRealisation`), puis « Simuler ma pièce » ; sans réalisation, « Les premières réalisations arrivent », Instagram et le même bouton |
| 3. Avant / après en ambiance | papier-2 | l'étiquette « Ambiance · avant / après » en tête, quatre paires en deux colonnes (une au téléphone), chacune `<article>` sous un filet à la teinte de sa prestation |
| 4. Avis clients | papier | s'il y en a |
| 5. Ce que nous recouvrons | papier ou papier-2 | les cinq pièces, les textes de l'ancien index `/prestations` |

- Les quatre paires sont les ouvertures des pages de prestation (cuisine bordeaux → NF13, salle de bain → NF13,
  buffet → NH29 + AA14) et le comptoir de `/pro` : une paire raconte la même histoire partout.
- Chaque paire : titre, curseur, cartels (filet à la teinte ; D1 pour le pro), **le tarif de sa famille lu au CRM**
  (`tarifDeLaFamille` de `BlocPrix.tsx` : « Notre tarif : 110 €/ml, fourni et posé », « dès … » quand la famille a
  plusieurs prix, « Sur devis » quand le CRM n'en publie aucun, la plage au mètre linéaire sans le CRM ; jamais le prix
  d'un chantier), « Essayer cette composition chez moi » (`depuis=realisations`). Relecture des lots B et C : les
  fourchettes d'`offre.ts` (« Prix habituel : … ») contredisaient l'accueil ; plus aucune page ne les affiche, et une
  carte de chantier sans prix publié n'en montre aucun (la durée habituelle reste).
- « Simuler ma pièce » de la page part avec `depuis=realisations` (il partait sans).

## La page Comment ça marche

Lot C3, `src/app/comment-ca-marche/page.tsx`, textes dans `contenu.ts` (énoncé, § C.2). La page qui rassure : le procédé,
les délais, ce qui reste en place, l'entretien, le prix, les objections ; une seule action, « Simuler ma pièce »
(`depuis=comment-ca-marche`), sous le titre (relecture des lots B et C : elle n'était au premier écran ni à 390 ni à
1 440 px), sous les étapes et au dernier appel. Captures de référence :
`docs/captures/site-3-0/comment-ca-marche-390.jpg` et `comment-ca-marche-1440.jpg`.

| Section | Ton | Ce qui la porte |
|---|---|---|
| 1. Titre | papier | « Comment ça marche », une phrase, le principal, puis le film « Comment ça marche » au clic (mission 22 : son affiche est l'image prioritaire de la page) |
| 2. De la photo à la pose (`#comment-ca-marche`) | papier | `CommentOnTravaille enTete video={false}` : les quatre étapes de l'accueil (photo de la première en `immediat`, section non différée), la ligne « pas de démontage… », la preuve de finition `detail-chant`, les garanties, le principal |
| 3. Le déroulé, et ses délais (`#deroule`) | papier-2 | six moments entre filets d'encre : le quand en petites capitales, le titre en Playfair, `mesure-visite` à la visite, `outils-pose` au jour de la pose (à droite dès 1 024 px) |
| 4. Ce qui reste en place (`#en-place`) | papier | quatre choses qui ne bougent pas, puis « Ce que vous préparez » |
| 5. L'entretien (`#entretien`) | papier-2 | quatre gestes, le guide ; puis la bande de chêne AG13 |
| 6. Le prix (`#prix`) | papier | les tarifs du CRM (`ContenuPrix`, ceux de l'accueil, quatre familles, chiffres en `tabular-nums`) ; le tableau des ordres de grandeur d'`offre.ts`, qui les contredisait, est retiré |
| 7. Vos questions (`#objections`, `#faq`) | papier-2 | les objections entre filets, puis la FAQ repliée ; un seul `FAQPage` |
| 8. Quand rénover ? (`#quand-renover`) | papier | l'encart entre deux filets d'encre : `usure-detail`, les signes, et quand le film ne suffit pas |
| 9. Le devis en ligne (`#devis`) | papier-2 | étapes à grand numéro et atouts sous filets |
| 10. Pour aller plus loin (`#guides`) | papier | les guides entre filets |
| 11. Dernier appel | encre | principal rouge, « Être rappelé » en `sur-encre` |

- **Chaque photo une fois** : les six photos utiles (« Ambiance ») et la capture du simulateur (« Simulation ») ; les
  photos du déroulé et de l'encart sont décrites (texte de la bibliothèque), celles des étapes sont décoratives. La
  capture (`etape-simulation`) est recadrée sur le curseur avant / après (538 × 359) : l'écran entier montrait une
  fourchette de prix écrite dans l'image.
- **Aucun délai inventé** : ceux d'`offre.ts` (rendu, devis, validité, acompte, pose) ; le temps entre la commande et la
  pose n'est pas promis (la date se fixe avec le client).

### Les blocs aux filets — `BlocsPrestation.tsx`

Les cartes blanches encadrées des pages de prestation, de `/pro` et de `/comment-ca-marche` (surfaces, atouts, étapes,
questions) détonnaient avec les filets : chaque bloc se pose désormais **sous un filet** (`.filet`, la teinte de la
page, l'encre sans teinte), sans fond ni cadre ; les étapes portent leur **grand numéro** (comme « Comment on
travaille ») ; les questions se replient entre des filets, comme celles de l'accueil. Restent en carte blanche, pour
l'instant : les formulaires (`DevisForm`, `FormulairePro`), les avis, les cartes de réalisation et les pages hors
tunnel (zones, CGV). Les guides du blog les ont quittées au lot C7.

## La page Inspirations

Lot C4, `src/app/inspirations/page.tsx`, ordre dans `_components/ordre.ts`, filtres et suite dans
`_components/FiltresInspirations.tsx` (énoncé, § C.2). Toutes les ambiances : la série 1, les 36 « après » de la série
2, les 2 ambiances ; jamais un « avant » seul (il n'apparaît que dans le curseur de ses « après »).

- **La carte** est celle des pages de prestation (`CarteAmbiance`) : titre (`h2`), curseur « Ambiance · avant / après »
  si c'est une paire, sinon la photo « Ambiance », les cartels de sa composition (chacun mène à sa matière),
  « Essayer cette composition chez moi » (`depuis=inspirations`). Sous un filet d'encre.
- **Une grille dense** : 1 colonne, 2 dès 640 px, 3 dès 1 024 px (en colonnes : les images portrait ne laissent pas
  de trou).
- **Les pièces mêlées** (`ordreInspirations`) : une photo seule de cuisine en tête (la seule image prioritaire ; une
  paire ne l'est jamais), puis une pièce après l'autre ; les deux « après » d'un même avant ne se suivent jamais.
- **Praticable** : les 12 premières du choix en cours, puis « Voir toutes les ambiances » (bouton secondaire, avec ce
  qu'il reste : « 40 de plus »). Le tout sans JavaScript : une case à cocher et des règles CSS écrites par le serveur
  (`reglesSuite`), comme les filtres. Les 52 sont dans la page (référencement) ; la suite est masquée, ses images ne se
  chargent pas. Une ambiance visée par l'adresse (`#<id>`, `:target`) se montre toujours : les liens qui y mènent
  sont des liens de page (pas `Link`, dont la navigation ne pose pas `:target` ; le « Vue dans » de `/matieres` en est
  un depuis le lot D2). La page passe de 18 800 à 3 700 px de haut à
  1 440 px de large, et mesure 8 800 px à 390 px.
- **L'action principale** (relecture des lots B et C : la page n'en avait pas) : « Simuler ma pièce »
  (`depuis=inspirations`) après la grille, « Voir les matières » à côté en secondaire.

## Le présentoir — `/matieres`

Lot D2, `src/app/matieres/page.tsx` (serveur) et `_components/Matieres.tsx` (client) ; règles pures dans `lib/matieres`
(`tiroirs`, `choixFinitions`, `filtrerMatieres`, `etatListeMatieres`) et `lib/teintes` (énoncé, phase D). Un meuble
d'échantillons, pas une grille de produits.

- **Les tiroirs** : « Tout », les sept familles de la plus fournie à la moins fournie (bois 267, couleurs 89, textiles
  41, pierres 36, métaux 31, bétons et stucs 17, paillettes 16), « Favoris ». Une pastille chacun : quatre teintes de
  son nuancier en disques CSS (le `hex` du catalogue, aucune image), son nom au pluriel, son nombre. Le tiroir ouvert
  est à l'encre pleine ; la barre est collée sous l'en-tête, elle défile au téléphone et passe sur deux rangées dès
  1 024 px.
- **Les filtres** : teinte (les neuf de /inspirations, `teinteDe`), finition (seulement Structurée, Rustique,
  Pailletée : 474 matières sur 497 sont « Standard »), « Vue dans une ambiance » (49), combinables avec le tiroir et
  la recherche par nom ou référence ; « Effacer les filtres » quand l'un est choisi. Le compte les dit (« 7 matières
  dans Bois (Bois clair, vues dans une ambiance) »).
- **L'échantillon** : `VignetteEchantillon` (la vraie vignette du CRM en `?l=320`, carrée, coin arrondi, ombre légère,
  posée sur la couleur de la matière, qui reste si la vignette ne répond pas) et son `Cartel` « Nom · RÉF · famille ·
  finition » (balise `span` : il est dans le bouton). 2 colonnes au téléphone, 3 dès 640 px, 5 dès 1 024 px
  (`GRILLE_ECHANTILLONS`) ; le cœur des favoris dans le coin.
- **Rangé par teinte, comme un nuancier** (`trierParTeinte`, hors du filtre) : les couleurs case de teinte après case
  (15°), du clair au foncé, puis les neutres du blanc au noir. Le serveur rend les 30 premières (la première rangée en
  chargement immédiat, le reste à la demande), puis 30 par 30.
- **La matière en grand** : l'échantillon entier, son cartel, « Vue dans » (liens de page vers `/inspirations#<id>` :
  une ambiance de la suite masquée s'ouvre), « Essayer sur ma photo » (le seul bouton principal, `depuis=matieres`),
  les favoris.
- Une **bande de matière** (chêne Original Oak AA14) ferme le présentoir, avant le pied de page : en tête, elle aurait
  repoussé la première rangée d'échantillons hors du premier écran du téléphone.

## Les pages de famille — `/matieres/<famille>`

Lot D3, `src/app/matieres/[famille]/page.tsx` (serveur, statique), textes dans `src/data/textes-familles.ts`, règles
pures dans `src/lib/pages-familles.ts` (énoncé, phase D). Sept pages : `bois`, `couleur`, `textile`, `pierre`, `metal`,
`beton`, `paillettes` (les identifiants du catalogue, stables). Captures de référence :
`docs/captures/site-3-0/matieres-bois-390.jpg` et `matieres-bois-1440.jpg`.

| Section | Ton | Ce qui la porte |
|---|---|---|
| 1. Ouverture | papier | fil d'Ariane, « Matières · N références », le nom du tiroir en `h1`, l'accroche, le principal (« Essayer un bois sur ma photo », `depuis=matiere-famille`) et « Les voir en vrai chez moi » (secondaire), puis la **bande de toutes ses teintes** |
| 2. Le texte | papier | quatre `h2` : ce que c'est, où ça se pose, l'entretien, les limites ; 300 mots au moins, largeur de lecture |
| — bande | sa première vedette | `BandeMatiere` |
| 3. Où on les voit | papier-2 | trois `CarteAmbiance` (« Ambiance », cartels vers leur matière), une pièce chacune tant que possible ; **omise** sans ambiance (textiles, métaux, paillettes) ; deux pour les bétons |
| 4. Nos vedettes | papier | `Echantillon` (vignette du CRM), huit au plus ; « Pour commencer » quand aucune vedette n'existe (quatre teintes prises dans le nuancier) |
| 5. Les N références | papier-2 | toutes, dans l'ordre du nuancier : pastille de couleur, nom, référence ; repliées (`<details>`) au-delà de 41 (bois, couleurs) |
| 6. Plus loin | papier | où on les pose (pages de prestation), les six autres familles en pastilles, « Tout le présentoir » |
| 7. Dernier appel | encre | le même principal, « Les voir en vrai chez moi » en `sur-encre` |

- **La bande des teintes** : un seul `linear-gradient` à arrêts francs (`degradeDeTeintes`), une bande égale par
  teinte, dans l'ordre du présentoir ; aucune image (rien à charger, jamais le LCP), 64 px de haut, 96 px dès 768 px,
  `role="img"` nommé « Les N teintes, rangées comme un nuancier, de … à … ».
- **Aucune image prioritaire** : le titre est le LCP ; toutes les sections après le texte sont `differee`.
- Les pastilles de famille (quatre teintes en disques CSS, comme les tiroirs) servent aussi à la section « Les
  familles, une par une » de `/matieres`, entre le présentoir et la bande AA14 ; un tiroir ouvert y ajoute « Tout
  savoir sur les bois ».

## La fiche d'une matière — `/matieres/<famille>/<REF>`

Lot D4, `src/app/matieres/[famille]/[ref]/page.tsx` (serveur, 497 pages statiques revalidées à 300 s pour les
réalisations publiées), règles pures dans `src/lib/fiches-matieres.ts`, notes et repères dans
`src/data/notes-matieres.ts` (énoncé, phase D). Une matière comme un échantillon qu'on vous tend : son nom, la matière
en grand, et deux gestes, l'essayer sur sa photo ou la voir chez soi. Captures de référence :
`docs/captures/site-3-0/matiere-fiche-390.jpg` et `matiere-fiche-1440.jpg` (Deep Green NF13).

| Section | Ton | Ce qui la porte |
|---|---|---|
| 1. Ouverture | papier | fil d'Ariane (Accueil › Matières › famille › « Nom RÉF »), « Couleur · NF13 » en surtitre, le nom du fabricant en `h1` ; la **grande vignette** ; « Essayer chez moi » (principal) et « La voir en vrai chez moi » (secondaire) ; le cartel ; Teinte, Finition, Famille, Référence |
| 2. Ce qu'on en dit | papier | la note (les 52 fiches indexées seulement), largeur de lecture ; dessous, en gris, la phrase propre à la fiche (`resumeFiche` : teinte, finition, ambiance, deux voisines) |
| 3. « Nom » chez vous | papier-2 | quatre blocs aux filets : où la poser (ses pages de prestation), l'entretien, à savoir, la voir en vrai |
| 4. Vue dans | papier | les réalisations publiées qui la portent d'abord (`CarteRealisation`), puis **toutes** ses ambiances : la photo « Ambiance », le titre, « Ici : » (ses surfaces), « Avec : » (les autres matières, vers leur fiche), « Voir l'ambiance », « Essayer cette composition chez moi » ; puis ses **photos de pose** (`photosUtilesDeLaFiche` : « Sur nos photos de pose », photo « Ambiance », « Ici : », « Voir comment on pose » → `/comment-ca-marche`) ; **omise** sans ambiance, photo de pose ni réalisation |
| 5. Les teintes voisines | papier-2 (papier sans « Vue dans ») | six `Echantillon`, « Écart 1,1 » sous chacun (ΔE CIEDE2000 sur la couleur moyenne) |
| 6. Plus loin | papier | sa famille (pastilles, nombre), les six autres, « Tout le présentoir » |
| 7. Dernier appel | encre | « Voir Nom sur votre photo », les deux mêmes actions (`sur-encre`) |

- **La grande vignette** : l'échantillon entier du CRM (`/api/site/echantillons/<REF>`, 595 × 790), la seule image
  prioritaire (`fetchPriority="high"`, `preconnect` vers le CRM) ; coin arrondi, ombre de l'échantillon, posée sur la
  couleur de la matière tant qu'elle charge. Recadrée en 4/3 au téléphone (le premier écran garde le titre et les
  actions), entière (595/790) dès 768 px. À 1 024 px et plus : deux colonnes, la vignette à gauche, le titre, les
  actions et le cartel à droite.
- **Le titre est le nom du fabricant** (« Deep Green ») : c'est lui qu'on lit sur l'échantillon. La famille et la
  finition sont dites en français (`lib/cartel`).
- **Teinte** : une pastille de sa couleur, la teinte du filtre (`teinteDe`) et la couleur moyenne en hexadécimal ;
  **Finition** : le mot du cartel et ce qu'il veut dire (`GLOSES_FINITIONS`).
- Une fiche non indexée a tout le reste, sans la note (`noindex, follow`) ; aucune n'est vide : repères de sa famille,
  voisines, liens.

## Les guides du blog

Lot C7, `src/app/blog/[slug]/page.tsx`, images dans `illustration.ts`, textes dans `src/data/blog-articles.ts` (énoncé,
§ C.2). Une page qu'on lit : le titre sur le papier, puis une colonne de lecture (768 px au plus) et, dès 1 024 px, une
colonne de 300 px à droite ; au téléphone, la colonne passe sous l'article.

- **Sans carte blanche** : le papier du gabarit (son grain), des filets d'encre en tête des blocs de la colonne
  (« Envie de tester ? », le catalogue, les articles similaires) et de « Pour aller plus loin » ; l'astuce reste un
  encart `fond-2` à filet gauche d'encre.
- **L'ouverture** : la photo de fond des premiers guides (une vraie photo, décorative, sans étiquette), ou, pour les
  guides écrits avec la bibliothèque, le curseur « Ambiance · avant / après » de leur paire (prioritaire, « Comparer »
  seul au téléphone) avec sa phrase, les cartels de sa composition et « Essayer cette composition chez moi », ou une
  photo utile « Ambiance » décrite par le texte de la bibliothèque.
- **Dans le texte** : une section peut porter une image de plus (le second « après » de la paire en `CarteAmbiance`,
  une photo utile) et les prix publiés de la cuisine (`ContenuPrix`, sans intro : la section dit déjà comment on
  facture). Aucun montant écrit dans le texte (testé). Relecture des lots B et C : aucun guide ne chiffre plus une
  pièce à la main (les anciens écrivaient les fourchettes d'`offre.ts`) ; ceux qui parlent du prix montrent les tarifs
  publiés. Le texte qui commente une image le dit : « ces deux images d'ambiance », jamais « sur cette cuisine, on a
  essayé ».
- **Une seule action principale** : « Simuler ma cuisine » (guide de cuisine) ou « Simuler ma pièce », dans la
  colonne, `depuis=blog`, et la même sous le titre jusqu'à 1 024 px (`lg:hidden` : au téléphone, la colonne arrive
  après l'article) ; le reste en liens de texte entre filets (prestation, simulateur, guides voisins).
- **Typographie** : l'espace devant « : ; ? ! » est insécable dans tout ce que la page affiche (`insecables`) : jamais
  un deux-points en début de ligne d'un titre.

## L'espace client

Lot C6, `src/components/espace/` (énoncé, § C.2) : **les écrans prennent les jetons, rien d'autre ne change** (formes,
tailles, textes et logique de la mission 18 intacts : étapes, `devisASigner`, `prochainPas`, paiement). Testé par
`theme.test.ts` (« lot C6 ») : aucune valeur hexadécimale ni couleur de la palette Tailwind dans le dossier (aucune
exception à ce jour), le rouge sur les boutons principaux seulement.

### La table de correspondance

| Valeur d'avant | Jeton | Où |
|---|---|---|
| `#1A1A1A` | `encre` | texte, contours, boutons et pastilles pleins à l'encre, focus |
| `#333` (appui sur l'encre) | `encre-survol` | |
| `#111` | `sombre` | le plein écran d'une simulation |
| `#3F3B36` | `encre` | texte des annonces, quasi noir |
| `#4F4A44`, `#5F5A53`, `#6B665F` | `encre-2` | texte secondaire (6,14:1 sur le blanc, 4,78 sur fond-2) |
| `#8A857E` | `encre-2` | texte, placeholder, contour des cases à cocher, pastille du cadenas (blanc dessus : 6,14:1) — l'ancien gris tenait 3,6:1 |
| `#9A958E` | `encre-2/70` | libellé d'un onglet pas encore ouvert (3,16:1 au lieu de 2,9) |
| `#BDB8B0` | `trait` (soulignés, contours des pastilles de coche), `encre-2` (placeholder) | |
| `#C9C4BC`, `#CFCAC2`, `#D3CFC8`, `#E2DFD9`, `#E3DFD8`, `#E6E3DD`, `#ECE9E3`, `#EEEBE6` | `trait` | bordures, séparateurs, étoiles vides |
| `#DDD9D2`, `#D9D6D0` | `trait` | appui sur fond-2, bouton principal désactivé (comme `Bouton`) |
| `#F5F4F1`, `#F6F5F2`, `#F7F6F3`, `#FAF9F7` | `fond` | le fond de l'espace, cadres des pictogrammes, appuis légers |
| `#ECEAE5`, `#F1EFEA`, `#F2F0EC`, `#E9E6E0`, `#EEEBE6` (fond) | `fond-2` | pastilles, bulles, appuis |
| `#FFFFFF`, `white` | `blanc` | les cartes, le texte sur l'encre ou le vert |
| `#1F7A4D`, `#17563A`, `#1F6B45`, `#2F5E46`, `#3F5F4E` | `succes` | validé, payé, signé (blanc dessus : 6,70:1) |
| `#E7F3EC`, `#F3FAF6` ; `#BFDCCB` | `succes-fond` ; `border-succes/30` | |
| `#FFF1C7`, `#FFF4DB`, `#FFF4E0`, `#FFF8EC`, `#FBEFD9`, `#F2EADB` | `alerte-fond` | avertissements (coordonnées à compléter, aperçu, en cours) |
| `#5C4200`, `#6B4A00`, `#8A4B00`, `#E08A00` ; `#F0C98A` | `alerte-texte` ; `border-alerte-texte/40` | |
| `#FBE9E7` ; `#8F1D12`, `#A5281B`, `#8A2A00`, `#C0392B` | `alerte-fond` ; `alerte-texte` | erreurs : le brun, jamais le rouge |
| `#CC0000`, `#A80000` sur un **bouton principal** | `TEINTE_PRINCIPALE` (`accent`, `accent-survol`) | `BoutonPrincipal`, `LienPrincipal`, « Réessayer » |
| `#CC0000`, `#B00000` ailleurs | `encre` | icône du téléphone, trait de l'onglet actif, point « prochaine étape », puces, étoiles, « Ouvrir », lien du PDF, pastilles « Nouveau », surtitres (ton `fort`), « Copier » |
| `#CC0000` sur le « à éviter » des conseils photo | `alerte-texte` | la croix d'un mauvais exemple (blanc dessus : 8,60:1) |
| `#FDECEC` / `#9E1A1A` (« À vous », « Nouveau ») | `bg-encre text-blanc` | |
| `#EEF0F7` / `#2F3D6B` (« CoverSwap ») | `bg-fond-2 text-encre` | |
| `black/10`, `black/55` | `encre/10`, `sombre/55` | liserés des vignettes, bandeau d'envoi sur une photo |

Restent en `rgba()` : les ombres portées (`rgba(26,26,26,…)`) et le reflet blanc du « contre-jour » d'un conseil photo,
des effets, pas des couleurs d'interface. La signature trace à la couleur calculée de sa toile (`text-encre`).

### Ce qui a bougé avec la règle du rouge

- Une action principale rouge par écran : sur « Contact », « Envoyer mon message » reste rouge et « Appeler » passe à
  l'encre pleine (les deux étaient rouges).
- Le surtitre `ton="rouge"` devient `ton="fort"` (l'encre) : « Donner mon accord », « Acompte à régler »…
- Les montants (devis, lignes, acompte, solde, paiement) passent en `font-sans tabular-nums` (comme `BlocPrix`), les
  totaux gardent leur taille ; dans une phrase, le montant est en `tabular-nums`.

### Les pictogrammes

- Les cartes de pièce sans photo (`CartesPieces`, l'espace) montrent le pictogramme de la famille (`DessinFamille
  enSvg`) au lieu du dessin au trait ; « Quelles photos prendre » (cuisine) montre le pictogramme de la cuisine, celui du
  plan de travail pour la prise du plan, à 96 px dans le cadre d'avant.
- Les dessins de la salle de bain, du mobilier, du local professionnel et des murs sont supprimés ; `CuisineDeFace`
  aussi depuis le lot E2 (voir « Les pictos du simulateur »).

## Les pictos du simulateur

Lot E2 (énoncé, phase E point 1) : les pictos de la série 1 (5 familles, 4 plans) et de la série 2 (7 éléments, la
cuisine en couloir) remplacent tout dessin au trait dans le choix de la pièce, de l'élément et de la forme. Images
détourées, AVIF puis WebP en 128 et 256 px (`Picto`, `espace/Illustrations`), décoratives (`alt=""`), **64 px au
moins** partout, jamais d'étiquette d'honnêteté.

| Écran | Ce qui porte le picto | Taille |
|---|---|---|
| 1. Pièce | une carte sans photo prête : le picto de la pièce (`pictoDeLaPiece`, `lib/simulateur/projets`) | la largeur de la carte |
| 1. Pièce | « Un élément précis ? » : sept boutons (portes, placards, plan de travail, meuble vasque, commode, porte d'entrée, réfrigérateur), 4 colonnes au téléphone, 7 dès 640 px | 64 px |
| 2. Photo | le conseil « Toute la zone visible » : le picto de la pièce choisie | 64 px, 128 dès 640 px |
| 3. Matières | chaque zone sans matière (`pictoDeZone` : la table `PICTO_DE_ZONE`, sinon le picto de la pièce) ; la vignette du film prend sa place une fois choisie, rangées de 64 px dans les deux états | 64 px |
| 4. Estimation | le plan vu de dessus de chaque format de cuisine publié par le CRM (`plan-parallele` seulement si le CRM publie `parallele`), le picto de la famille sinon | 64 px |

- Un élément est un raccourci : il choisit sa pièce et ouvre d'abord sa zone à l'écran des matières, sans état
  « choisi » à lui. La porte d'entrée (portes du dressing) et le réfrigérateur (façades de cuisine) sont rattachés côté
  site ; le moteur et les consignes du CRM ne changent pas.
- Les libellés des éléments passent à la ligne avec une coupure de mot (`hyphens-auto`, la page est en `lang="fr"`) ;
  « Réfrigérateur » tient sur une ligne à 360 px.
- « De face » et « Lumière du jour » restent deux schémas d'interface (pas des pièces), à la couleur du texte
  (`currentColor`) et aux jetons : plus aucune couleur écrite dans `EcranPhoto.tsx`.

## Les pièces d'exemple du simulateur

Lot E3 (énoncé, phase E point 2) : « Pas de photo sous la main ? », sous les trois conseils de l'écran Photo, et un
lien souligné vers lui dans le cadre des boutons (« Pas de photo sous la main ? Prenez une pièce d'exemple »).

- **Les 18 avants de la série 2** (`lib/exemples-simulateur.ts`, côté serveur, passés par la page) : cuisine 11, salle
  de bain 3, meubles 3, pro 1 ; aucun pour les murs (la cuisine s'ouvre alors). Choisis par pièce (pastilles à
  l'encre, `aria-pressed`, le nombre d'exemples) puis par **aspect**, écrit à la main avec la forme : « Hêtre · Cuisine
  en L », « Blanc jauni · Cuisine sur un mur », « Bordeaux brillant », « Merisier »…
- **Vignettes** : 2 colonnes au téléphone, 3 dès 640 px, au rapport 3 / 2 (un avant portrait y est recadré),
  `loading="lazy"`, la pastille « Ambiance » (muette : l'image est décorative, le bouton porte l'aspect et la forme).
- **Un exemple choisi** (état local, rien ne part) : son titre reçoit le focus ; « Version 1 / Version 2 »
  (`aria-pressed`, le titre de l'après à côté) ; le curseur avant / après « Ambiance · avant / après » (un portrait
  plafonné à `max-w-sm`) ; les cartels de l'après, chacun lien vers sa fiche (sans préchargement : choisir un exemple
  ne fait aucune requête hors ses images) ; « Voir les autres pièces ».
- **« Essayer d'autres matières sur cette pièce »** : bouton **secondaire** pleine largeur (le principal de l'écran
  reste « Prendre une photo »), avec dessous « Le résultat reste une image d'ambiance : la pièce n'est pas la vôtre. »
  Il charge l'avant en pleine taille et suit le chemin d'une photo du visiteur jusqu'à l'écran des matières.
- **Le résultat** d'une pièce d'exemple porte « Ambiance · avant / après », jamais « Simulation » ; le rendu sur la
  photo du visiteur porte désormais « Simulation » (pastille en bas à gauche, aussi pendant le chargement).
- L'étiquette d'honnêteté du curseur passe au-dessus de son trait blanc (`AvantApres`) : à 390 px le trait la
  coupait quand le curseur était près de la moitié.

Captures de référence (lot G1) : `docs/captures/site-3-0/simulateur-exemples-390.jpg` et `-1440.jpg` (l'écran Photo,
cuisine choisie : `/simulateur?projet=cuisine&choix=1`).

## Après le rendu

Lot E4 (énoncé, phase E point 3), sous l'image du résultat, dans cet ordre :

- **La composition** (`CartelComposition.tsx`) : un cadre blanc par film posé, la vignette du CRM, la zone, le nom et
  la référence réels du rendu (`TuileFilm`), puis en petites capitales la famille et la finition (`.cartel`) quand la
  sélection de la zone est bien ce film, et « Voir la fiche » : le cadre entier mène à la fiche
  (`/matieres/<famille>/<REF>`, le présentoir ouvert sur la référence si la famille n'est pas connue). 1 colonne au
  téléphone, 2 dès 640 px.
- **« Recevoir ces échantillons chez moi »** : un lien souligné (jamais un bouton, encore moins le principal) vers
  `#demande`, qui coche la case « Recevoir les échantillons de ces matières chez moi » de la demande (les zones et
  références écrites dessous). La demande l'écrit dans son message : « Souhaite recevoir les échantillons : NF13
  (Façades), AG13 (Plan de travail) ». Le lien disparaît une fois la demande envoyée.
- Puis, sans changement : la note sur le rendu, « Essayer d'autres matières », « Télécharger », « Partager »,
  l'estimation, la demande et son **seul** bouton principal, « Recevoir mon devis ».

Captures de référence (lot G1) : `docs/captures/site-3-0/simulateur-resultat-390.jpg` et `-1440.jpg`, faites **sans
aucune génération** par `node scripts/captures.mjs --etat-resultat` : la mémoire locale du simulateur reçoit l'avant
« bordeaux » de la bibliothèque comme photo et son après « couleur » (NF13, AG13) comme rendu, la pièce d'exemple
posée, puis « Reprendre ». L'image porte donc « Ambiance · avant / après », et la note dit « Image d'ambiance : une
pièce d'exemple, générée par une intelligence artificielle avec vos matières. »

## Performance et accessibilité (lot F6)

- **Images du dépôt** (`ImagePreparee`) : AVIF (série plafonnée à 960 px pour le téléphone, série entière ailleurs) et
  JPEG de repli dans l'`<img>` ; plus de WebP ni de série JPEG du téléphone à côté d'un AVIF (trois séries au lieu de
  six). Les photos du CRM, en WebP seulement, gardent leurs deux sources WebP.
- **Préchargement de l'image du premier écran** : par `components/Prechargements.tsx`, un composant **client** (accueil,
  prestations, `/pro`, fiche d'une matière). Jamais `preload()`, `<link rel="preload">` ni `<img>` non différé hors
  `<picture>` dans un composant serveur : React en fait un indice de la charge RSC, et le routeur de Next le suit dès
  qu'il précharge la page depuis un lien visible (le logo mène à « / » partout : toutes les pages téléchargeaient
  l'image de l'accueil). La grande vignette de la fiche est posée dans un `<picture>` pour cette raison.
- **Cibles** : 44 × 44 px au moins pour tout lien ou bouton hors d'une phrase (questions repliables, fil d'Ariane, lien
  de famille de la fiche corrigés au lot F6 ; relevé à 390 px sur le build, sur 21 pages). Les liens dans une phrase
  (« Avec : Black Mat K1, … ») relèvent de l'exception « en ligne » du WCAG.
- **Noms** : un lien ou un bouton fait d'un cartel est nommé par son texte, sans `aria-label` qui le double (échantillons
  liés, tuiles du présentoir avec « voir en grand » pour les lecteurs d'écran) ; le champ piège des formulaires est
  hors de l'ordre du clavier (`tabIndex={-1}`).

## Le JavaScript du démarrage (lot F7)

- **Liens** : tout lien interne passe par `components/LienSite.tsx` (seul import de `next/link`), une simple fonction qui
  pose `prefetch={false}`. Le préchargement est fait une fois pour la page par `PrechargementDiffere` (gabarit) : au
  survol, au toucher ou au focus d'un lien tout de suite, puis les liens visibles à partir du premier geste ou trois
  secondes après `load` (`lib/prechargement-liens.ts`). Un `prefetch={false}` écrit dans le code reste « jamais ».
- **Aucun composant client par une donnée** : un module lu par toutes les pages (`lib/partage.ts`, `metadonneesPage`,
  le gabarit) n'importe jamais un fichier qui importe un composant client — `resoudreCas` vit dans
  `components/ambiances/cas.ts`, pas à côté de `CarteAmbiance`. Un composant envoyé au navigateur n'importe ni le
  manifeste des images (`lib/sources-image.ts` pour le `<picture>`, `CadrePhoto` avec des sources résolues) ni les
  données des ambiances (`Pastilles` avec des matières résolues, `lib/photos-cartes.ts`) ni le client de la
  génération (`lib/simulateur/adresses-crm.ts`). `perf.test.ts` suit les imports et le vérifie.
- **À la demande** : le plein écran du curseur (au survol ou au clic de « Plein écran »), la feuille « Être rappelé »
  et son captcha (au premier geste vers le bouton), les écrans du simulateur qui ne sont jamais le premier (attente,
  échec, résultat, demande, feuille du catalogue : `ecrans-differes.ts`, préchargés dès l'écran Photo). Le rendu ne
  change pas (captures identiques au pixel près, avant / après le lot).
- **Images décoratives** : les pastilles de 22 px des cartes en `fetchPriority="low"` (sinon le navigateur les hisse
  devant la photo de la carte). L'icône de l'onglet en 64 px (`icone-64.png`, 2 Ko) ; le logo de 512 px reste celui de
  l'écran d'accueil.
- **Polices** : l'italique de Playfair en graisse 400 seulement (22 Ko au lieu de 38), le nom du cartel en
  `font-normal`.

## Ce qu'on a jeté de la maquette

Tout ce qui fait « faux magazine » (énoncé, phase B) :

- « N° 01 », « Automne 2026 », « La revue des intérieurs qui changent » et son titre de 250 px ;
- le sommaire et ses grands numéros rouges (« 04 », « 12 »… renvoyant à des pages) ;
- « Dossier », « En couverture », « Grand format · Salon », « Le nuancier du numéro », « Et si votre pièce faisait la
  couverture ? » ;
- le surtitre rouge « Entretien » et la lettrine du paragraphe d'ouverture ;
- le grain posé sur toute la page, photos comprises (ici : le papier seulement) ;
- le code-barres, et le bloc rouge du dernier appel (ici : encre, avec un bouton principal rouge).

`src/app/ton.test.ts` relit toutes les sources (pages, composants, données, articles, hors tests) et échoue sur un
numéro de revue, une saison, « la revue », « sommaire », « ce numéro » / « du numéro », « à la une », « en
couverture », « faisait la couverture », « grand format » ou un code-barres. « Dossier » reste permis : l'espace
client l'emploie au sens propre (le dossier d'un client). Ce qu'on garde : la grammaire (titres serif très grands
posés sur une photo pleine largeur, filets fins, grands numéros, cartels, blocs papier et encre), les jetons, le
lien rouge « Simuler », la pastille.
