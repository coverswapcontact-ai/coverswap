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

### Vidéos — `base/Video.tsx`

Mission 22, partie B (énoncé, § 6). Quatre films motion design, muets, dans `public/videos/` (`lib/videos.ts` : fichier,
empreinte, dimensions, durée, affiche, étiquette, titre, description), plus la boucle courte du présentoir. Un seul
composant serveur, `Video`, par `id` et par `mode` ; il pose le `VideoObject` de la page (docs/SEO.md) et rend :

| Mode | Ce qu'on voit | Où |
|---|---|---|
| `clic` | l'affiche (AVIF préparé, étiquette d'honnêteté, place réservée au rapport du film) ; tout le cadre est un bouton blanc centré « Voir en 30 s » | le bloc de tête de `/comment-ca-marche` (`priorite` : l'affiche est le LCP) ; la démo du simulateur dans un cadre de téléphone (`cadre="telephone"`, bord d'encre de 6 px, coins 28 px) |
| `boucle` | l'affiche, puis le film en boucle muette par-dessus, en fondu, dès qu'il est à l'écran et que le visiteur a fait un premier geste ; bouton « Pause » / « Lire » (44 px, en bas à droite, l'état réel) | le présentoir, à droite du titre de `/matieres` dès 1 024 px (420 px), sous le titre au téléphone |
| `lien` | un lien de texte souligné, sans affiche | « Voir la démo · 20 s » (écran Pièce du simulateur au téléphone) |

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
`layout.tsx` : **ne pas en remettre une dans une page**. Le bouton rouge suit la page quand elle ne parle pas de cuisine
(`ACTIONS_DES_PAGES`, par exemple « Simuler mes meubles »). Elle s'efface toute seule :

| Quand | Comment |
|---|---|
| un bouton rouge de la page est à l'écran | `Bouton` et `Lien` en `principal` portent `data-principal` |
| un formulaire ou un champ arrive à sa hauteur, ou l'on écrit dans la page | rien à faire |

- Un bouton de page qui dit la même chose qu'elle (« Simuler ma cuisine » dans une ouverture) prend `doubleBarre` sur
  `Lien` : il ne s'affiche qu'à partir de 768 px. Un bouton plus précis (« Essayer chez moi » d'une fiche) reste, la barre
  lui laisse la place.
- Le pied de page garde 7,5 rem sous ses derniers liens au téléphone.
- Le simulateur a sa propre barre d'action, dans `_components/Cadre.tsx`.

### « Être rappelé » — `accueil/FormulaireRappel.tsx` et `FeuilleRappel.tsx` (client)

Le bouton, puis la feuille (chargée au premier geste) : prénom, téléphone, trois moments au plus (`ChoixCreneau.tsx`,
« Dès que possible » choisi d'avance ; les pilules passent à la ligne à 360 px), « Rappelez-moi » en noir. Un champ vide ou un numéro incomplet se dit sous le champ, sans envoi. L'usage des données et la case des e-mails
sont sous « Vos données et nos e-mails ». Puis « C'est noté » : le moment (« dès que possible » aux heures d'appel, sinon « lundi à 9 h »), le numéro relu,
comment corriger. L'accueil a le même choix posé dans la page (`RappelAccueil.tsx`) : le numéro d'abord, la feuille ne
demande plus que le prénom.

### Le pied de page — `PiedDePage.tsx` (serveur)

`<footer id="pied-de-page">` en ton encre (`ton-encre bg-encre text-fond`, sans grain). « Une question ? »,
le téléphone et l'e-mail en blanc ; les liens (inchangés : `LIENS_PIED`, réseaux, pages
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

Site 4.0, lot 3 : `src/app/page.tsx`, `src/components/accueil/`, écrans 1 et 1 bis des maquettes. Six sections, dans
l'ordre de `SECTIONS_ACCUEIL` ; la moitié de ce qu'il y avait. Captures : `docs/captures/site-4-0/accueil-390.jpg`, `-1440.jpg`.

| Section | Ce qu'on voit |
|---|---|
| 1. Ouverture (`Ouverture.tsx`) | une cuisine refaite, bord à bord ; « Voyez votre cuisine refaite avant de décider. », une phrase, trois repères sans prix |
| 2. « Pas votre cuisine sous les yeux ? » (`RappelAccueil.tsx`) | trois créneaux, le numéro, « Rappelez-moi » en noir, le téléphone en clair |
| 3. Découvrir (`Decouvrir.tsx`) | deux images (réalisations ; matières en vraies vignettes : un uni, un bois, un marbre), deux cartes grises (« Quel budget ? », « Comment ça marche »), la note de l'astérisque |
| 4. La preuve (`Preuve.tsx`) | un seul bandeau d'avant / après : les réalisations publiées d'abord, puis six cuisines « Ambiance » ; la note Google si le CRM en lit une |
| 5. Trois questions (`QuestionsAccueil.tsx`) | une liste séparée de traits, « Toutes les questions » |
| 6. Dernier appel (`DernierAppel.tsx`) | le seul bloc noir : « Simuler ma cuisine », « Être rappelé », WhatsApp |

- **Au téléphone, le premier écran se tient en entier** : la photo prend la hauteur que laissent le titre, la phrase, les
  repères et la barre du bas (`min-height: 100svh - 108px`, la photo en `flex-1`, 240 px au moins). Vu de 360 × 640 à
  430 × 932. L'en-tête est posé sur la photo, logo blanc sur un voile d'encre (`data-photo-en-tete`, `globals.css`) ;
  dès qu'on défile, il redevient blanc.
- **Dès 768 px**, la photo remplit l'écran sous l'en-tête et le texte est sur une feuille blanche posée dessus.
- **Un voile d'encre** (dégradé) n'existe que là où du texte blanc est posé sur une photo : l'en-tête de l'ouverture et les
  deux images de « Découvrir ». `theme.test.ts` refuse tout autre dégradé.
- **Deux cadrages** de la même photo : en hauteur au téléphone (`ouverture-accueil-telephone`, pris dans l'original), en
  largeur ailleurs. C'est le LCP : AVIF, `fetchpriority="high"`, préchargé ; aucune autre image prioritaire.
- **L'avant / après de la preuve n'a pas de curseur** : deux moitiés d'une même image. Le doigt sert à faire défiler.
- **Un seul repère au mètre dans tout le site**, « Dès 60 € le mètre* », avec sa note, dans « Découvrir ». Ailleurs, un
  montant est une « estimation » (`ESTIMATIONS`). `src/app/prix.test.ts` lit les sources, les pages, le JSON-LD et `llms.txt`.
- Aucun film. « Quel budget ? » mène à `/comment-ca-marche#prix`, où l'estimateur viendra.

### Le logo, l'icône, les images de partage

`node scripts/generate-assets.mjs` compose en HTML et photographie, avec les jetons et la police du site : `logo.png`,
`icone-64.png` (le losange seul), les cinq `images/partage/partage-*.jpg` et `og-image.jpg` (l'adresse d'avant, que de
vieux partages citent). `npm run og` recompose les 33 avant / après. Rien de payant ; à relancer après un changement de jeton.

## Les pages de lecture

Site 4.0, lot 6 : `/realisations`, `/inspirations`, `/comment-ca-marche`, `/prestations/<slug>`, `/pro`, `/zones`, les pages
de ville, les guides, `/contact`, les pages légales, la 404 et la désinscription. Un seul gabarit : une ouverture, du blanc,
des bandeaux, des listes, un dernier appel noir. Captures : `docs/captures/site-4-0/<page>-390.jpg` et `-1440.jpg`.

**Les briques**

| Composant | Ce qu'il fait |
|---|---|
| `OuverturePage` | le fil d'Ariane, le `h1`, une phrase, « Simuler… » en rouge et « Être rappelé » **dès 768 px** (au téléphone, la barre du bas les porte) ; `media` : une image à droite dès 1 024 px |
| `AppelFinal` | le dernier écran, en encre : le bouton rouge, « Être rappelé », un lien de plus au besoin |
| `ambiances/VueBandeau` | l'avant / après en deux moitiés de l'accueil et son titre, d'un seul lien ; `Moities` seul dans les cartes |
| `BandeauCuisines` | « La même cuisine, avant et après » : les six cuisines de l'accueil, dites « Ambiance », pour les pages de ville |
| `ambiances/CarteAmbiance` | l'image d'abord, le titre dessous, les matières, le lien. `bandeau` : deux moitiés au lieu du curseur |
| `BlocsPrestation` | étapes, surfaces, atouts, questions repliées, villes : du texte sur du blanc, sans carte ni filet de couleur ; `BandeauMatieres` : les échantillons |

**Les règles**

- **Un bandeau plutôt qu'une pile** : cas, lieux, matières et avant / après défilent au doigt. Jamais de curseur dans un
  bandeau (le doigt sert à faire défiler) : le curseur reste à l'ouverture et dans la grille de `/inspirations`.
- **Un seul rouge à la fois**, et la barre du bas dit l'action de la page (`ACTIONS_DES_PAGES`) : « Simuler ma pièce » (salle
  de bain), « Simuler mes meubles », « Demander un devis » (vitrages vers `/contact`, `/pro` vers son formulaire).
- **Une image d'ambiance est dite telle deux fois** : l'étiquette sur l'image, « Des images d'ambiance, pas des chantiers »
  dans la phrase d'introduction. Les vrais chantiers passent toujours devant, dans leur propre section.
- Un prix n'est jamais au mètre ; un montant est une « estimation » (`ESTIMATIONS`).

| Page | Ce qui lui est propre |
|---|---|
| `/prestations/<slug>` (`ContenuPrestation`) | l'ouverture est le curseur de la pièce : une réalisation publiée si elle a ses deux photos, sinon la paire d'ambiance, seul couple prioritaire. Au téléphone l'image vient avant le titre et le bouton rouge est au premier écran. Les cas (`cas-prestations.ts`), les matières, les textes, le prix (« Demander un devis » en clair), les villes, les questions. Vitrages : aucune image d'ambiance, « Demander un devis » |
| `/pro` | la même ouverture (`vue.ts`), les lieux en un bandeau, trois arguments, le formulaire (inchangé), le détail. Aucun lien vers le simulateur |
| `/realisations` | « Ce que ça donne ». Les réalisations publiées en grille ; sinon une phrase qui le dit et renvoie à Instagram, puis les quatre paires d'ambiance (`paires.ts`) : jamais une section vide ni une promesse. Avis s'il y en a, les cinq pièces |
| `/comment-ca-marche` | le film derrière la photo de pose (son affiche d'origine, à l'ancien style, ne sert plus qu'au balisage), les quatre étapes au doigt, puis le déroulé, ce qui reste en place, l'entretien, le budget, les objections et les questions repliées, le devis, les guides en liste. Ancres inchangées |
| `/inspirations` | les 52 ambiances, une grille dense (1, 2, 3 colonnes), les pièces mêlées (`ordreInspirations`), filtres et « Voir toutes les ambiances » sans JavaScript ; une ambiance visée par `#<id>` se montre toujours |
| `/zones` | une ligne par ville (code postal, distance ; l'habitat dès 640 px), les grandes villes en pilules |
| `/zones/<slug>`, `/renovation-cuisine/<ville>` | le `h1` garde tous ses mots (la seconde moitié en plus petit). Les vrais chantiers de la ville s'il y en a, le bandeau, puis ce qui la distingue : présentation, quartiers, habitat, questions |
| `/blog/<slug>` | l'image du guide (curseur, photo utile ou photo de fond), une colonne de lecture de 768 px ; dès 1 024 px, l'action suit la lecture dans la colonne de droite, sous l'article avant. Le texte n'a pas changé. Espaces insécables par `insecables` |
| `/contact` | le numéro et « Être rappelé » en deux boutons clairs, le formulaire tout de suite après ; le rouge est « Envoyer ma demande » |
| pages légales, 404, désinscription | le même titre, une colonne ; la 404 propose « Simuler ma cuisine », l'accueil et les pages du menu |

---

**À partir d'ici, le document décrit encore le site 3.0, page par page.** La mécanique (données, ordre des preuves, règles de
référencement, accessibilité, performance) reste vraie ; l'habillage (papier, filets, teintes, grands numéros, bandes de
matière, bouton « secondaire » devenu « clair ») ne l'est plus. Le lot qui refait une page réécrit sa section.

## Le maillage des cartes d'ambiance (lot F5)

Toute carte d'ambiance (`CarteAmbiance` : accueil, prestations, `/pro`, `/inspirations`, `/realisations`, familles,
guides) mène à la fiche de chacune de ses matières — les cartels sont des liens (soulignés au survol) — et, sous les
cartels, à sa prestation : « La prestation : Covering cuisine » (`LiensAmbiance`, lien de 44 px ; le professionnel à
`/pro` ; les murs n'ont pas de page de prestation : rien, relecture D, E, F), omis sur la page de cette prestation. Même ligne sous les ambiances « Vue dans »
d'une fiche. Les cartels des ouvertures (prestations, `/pro`, comptoir de l'accueil, guide) sont aussi des liens.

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
- Les montants (devis, lignes, acompte, solde, paiement) passent en `font-sans tabular-nums`, les
  totaux gardent leur taille ; dans une phrase, le montant est en `tabular-nums`.

### Les pictogrammes

- Les cartes de pièce sans photo (`CartesPieces`, l'espace) montrent le pictogramme de la famille (`DessinFamille
  enSvg`) au lieu du dessin au trait ; « Quelles photos prendre » (cuisine) montre le pictogramme de la cuisine, celui du
  plan de travail pour la prise du plan, à 96 px dans le cadre d'avant.
- Les dessins de la salle de bain, du mobilier, du local professionnel et des murs sont supprimés ; `CuisineDeFace`
  aussi depuis le lot E2 (voir « Les pictos du simulateur »).

## Le simulateur (site 4.0, lot 4)

Deux étapes, une attente, un résultat. Une seule action par écran, collée en bas sur téléphone. Sur ordinateur, la photo à
gauche, la décision à droite (`Cadre.tsx`). La barre du bas du site n'y est pas : le bouton collé est celui de l'écran.

| Écran | Fichier | Ce qu'il demande | Action |
|---|---|---|---|
| 1. Votre photo, ou une cuisine modèle | `EcranPiece.tsx` | « La mienne », ou une des six cuisines (« Voir d'autres cuisines » ouvre les cinq autres) ; dessous, une autre pièce ou un élément précis | rouge : le « + » de « La mienne », puis « Continuer avec « Hêtre » » |
| 2. La teinte | `EcranTeinte.tsx` | la partie, la famille, quatre teintes | rouge : « Voir ma cuisine en Deep Green » |
| 2 bis. Toutes les teintes | `FeuilleTeintes.tsx` | recherche, famille, clair / moyen / foncé | rouge : « Choisir … » |
| 3. L'attente | `EcranGeneration.tsx` | prénom et téléphone, puis plus rien | noire : « Recevoir mon résultat » |
| 3 bis. L'échec | `EcranGeneration.tsx` | rien | rouge : « Réessayer » |
| 4. Le résultat | `EcranResultat.tsx` | un créneau de rappel, en un geste | rouge : « Recevoir mon devis » |
| 5. Le devis | `FeuilleDevis.tsx` | e-mail, code postal, ville | rouge : « Envoyer ma demande de devis » |

- **Le rouge suit la décision** : dès qu'un modèle est choisi ou qu'une photo est gardée, le « + » passe au blanc.
- **Les modèles** (`lib/exemples-simulateur.ts`) sont les AVANTS de la bibliothèque, étiquetés « Ambiance » ; leurs après
  ne partent pas au simulateur. Le résultat d'un modèle dit « Ambiance · avant / après » et « Cette cuisine en … », celui
  d'une photo du visiteur « Simulation » et « Votre cuisine en … ».
- **Les teintes proposées** (`lib/simulateur/teintes-proposees.ts`) : « Les plus choisies » est une sélection écrite à la
  main, quatre par famille, à confirmer par Lucas. Aucun chiffre n'est affiché. Clair, moyen et foncé viennent de la
  couleur mesurée de chaque film dans le catalogue.
- **Pendant l'attente**, un balayage flou passe sur la photo du visiteur. C'est une animation : aucune teinte n'y est posée,
  aucune image n'y ressemble à un résultat. Mouvement réduit : le trait avance d'un cran par seconde, sans glisser.
- **Les pictos** (`Picto`, 64 px au moins, décoratifs) ne servent plus qu'à « Une autre pièce ? », « Ou un élément précis »
  et aux plans de « Quelle taille ? » dans la feuille du devis.
- **Les textes par pièce** (cuisine, salle de bain, meubles, murs, local) vivent dans `lib/simulateur/textes-piece.ts`.

Captures : `docs/captures/site-4-0/simulateur-*-390.jpg` et `-1440.jpg`, refaites par `scripts/parcours-simulateur.mjs`, qui
rejoue aussi les huit parcours (toute requête autre que GET est interceptée, rien ne part et rien ne se génère).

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
  résultat, devis, feuille des teintes : `ecrans-differes.ts`, préchargés au premier geste ou trois secondes après `load`). Le rendu ne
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
