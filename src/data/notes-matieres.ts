/**
 * Les textes des fiches de matière (`/matieres/<famille>/<REF>`, site 3.0, lot D4 ; énoncé, phase D).
 *
 *  - `NOTES_MATIERES` : une note propre à chacune des fiches indexées (`fichesIndexees` de
 *    `lib/indexation-matieres`), écrite à la main, de 60 à 90 mots, toutes distinctes ; les références arrêtées gardent la leur, à la fin (testé :
 *    `src/app/matieres/fiches.test.ts`). Ce qu'on en dit, où on l'a posée dans nos ambiances, avec quoi, et ses
 *    voisines de teinte (`matieresProches`, ΔE). Les teintes sont dites d'après la couleur moyenne de l'échantillon
 *    (`hex` du catalogue) et le nom du fabricant ; rien d'inventé sur les performances techniques (ni norme, ni
 *    épaisseur, ni durée, ni tenue chiffrée), aucun montant.
 *    Une image d'ambiance n'est pas un chantier : la note dit « En ambiance, on l'a posé… », jamais « on l'a posé » tout
 *    court (testé).
 *  - `REPERES_FAMILLES` : trois repères par famille (où la poser, l'entretien, à savoir), communs aux fiches d'une
 *    famille, repris en court des textes de `data/textes-familles` (même entretien que `/comment-ca-marche`).
 *  - `GLOSES_FINITIONS` : ce que veut dire la finition ; `ENTRETIENS_PARTICULIERS` : les rares films qui ne se nettoient
 *    pas comme les autres (consigne du fabricant), à la place de l'entretien de la famille.
 */
import { PRODUIT_ENTRETIEN } from "@/lib/offre-legere";

export const NOTES_MATIERES: Readonly<Record<string, string>> = {
  // ── Bois ──
  AG14: "Un chêne clair d'un beige doré, régulier, dans la couleur naturelle du bois. Nous n'avons pas encore d'image d'ambiance avec lui sur ce site. Il conviendrait à des façades de cuisine à côté d'un blanc ou d'un vert profond, à un plan de travail clair, à un buffet qu'on veut réchauffer. Plus doré qu'American Oak NF27, il garde quand même la pièce lumineuse. Sand Cherry AL30 et Blond Oak NH67 sont ses plus proches voisins parmi les bois : comparez les veinages sur les échantillons.",
  AA14: "C'est le bois qu'on pose le plus souvent dans nos ambiances : douze images, presque toujours en plan de travail. Un chêne brun moyen, ni clair ni sombre, qui tient compagnie à un gris clair, un bleu nuit, un vieux rose ou un vert kaki sans leur voler la vedette. Sur un placard coulissant ou un buffet, il fait tout le meuble. Si vous hésitez, comparez-le à Espresso Oak NF49, presque la même teinte.",
  AL26: "Un frêne beige aux reflets miel, plus chaud que nos chênes pâles. En ambiance, on l'a mis sur les rangements d'une salle de réunion, à côté d'un vert sauge, et sur les meubles hauts d'une cuisine aux meubles bas bleu nuit, avec un plan effet marbre blanc. Il réchauffe un uni sombre sans faire rustique. Beige Beech NF72 et Vanilla Maple AL10 sont ses plus proches voisins : à comparer chez vous, à la lumière de la pièce.",
  B4: "Un chêne patiné, blond tirant sur le miel, qui a l'air d'avoir déjà vécu. En ambiance, on l'a posé sur les tiroirs d'un meuble vasque, sous un plan effet travertin beige : un accord doux, sans contraste fort, qui va bien dans une salle de bain claire. Il irait aussi sur une console, une table de chevet, des portes de placard. Honeycomb Oak AT05 est son plus proche voisin parmi les bois : comparez les deux veinages sur les échantillons.",
  D1: "Un noyer brun profond, notre bois des lieux qui reçoivent. En ambiance : façade de comptoir d'accueil, étagères d'un bar, mur de tête de lit dans une chambre d'hôtel, portes de couloir. Il donne du sérieux sans assombrir, surtout avec un noir mat ou un taupe à côté. Dans une maison, il habille bien une porte intérieure ou un meuble TV. Brown Cherry AT02 a presque la même teinte avec un autre dessin : à voir côte à côte.",
  I14: "Un bois clair sans histoires, d'un beige doré, au fil de cerisier discret. En ambiance, on l'a posé sur les meubles hauts et la colonne d'une cuisine en U, au-dessus de meubles bas vert sauge, avec un plan effet marbre blanc : le bois fait le lien entre le vert et le blanc. Il irait aussi sur un dressing ou une bibliothèque. Gilged Oak NF78 en est à peine différent en teinte.",
  NE68: "Un bois blond aux reflets miel, posé dans notre ambiance de boutique, sur les façades de bois, à côté de façades d'un gris très clair. Dans un commerce, il donne de la chaleur aux présentoirs et aux comptoirs sans foncer le lieu ; chez soi, il irait sur un meuble d'entrée ou un dressing. Le freijo est un bois d'Amérique du Sud : ici, c'est son image, imprimée sur le film. Warm walnut NH73 est tout proche en teinte.",
  NF27: "C'est le bois clair qu'on montre en premier sur notre page d'accueil : un chêne très pâle, d'un beige très clair, qui éclaircit tout ce qu'il touche. Aucune de nos images d'ambiance ne le montre pour l'instant. Il conviendrait à une cuisine qu'on veut lumineuse, à des portes de placard dans une chambre, à un meuble de salle de bain. Ivory NF16, un uni, en est tout proche : les deux ensemble font un ensemble très doux.",
  NH15: "Un bois teinté vert de gris : le dessin du bois sous une couleur fumée, entre le vert et le gris. En ambiance, on l'a posé sur un îlot, avec des colonnes grège et un plan de travail en chêne : l'îlot devient la pièce qu'on remarque, le reste suit. Il plaira à qui veut de la couleur sans renoncer au bois. Shadow Craft NP05, un raphia, est la teinte la plus proche du catalogue, mais aucune autre référence n'a tout à fait la sienne.",
  // ── Couleurs ──
  J3: "Le blanc le plus blanc du catalogue, celui qu'on montre sur l'accueil pour le blanc mat. Il donne une cuisine nette et lumineuse, mais il ne pardonne pas tout : posé à côté d'un vieux blanc qui a jauni, il fait ressortir le jaune. Si on ne refait qu'une partie des meubles, on regarde plutôt un blanc cassé. Arctic NH25 et Lacquered White J4, un blanc laqué, sont ses voisins : on vous apporte les trois.",
  K1: "Un noir mat profond, celui de notre page d'accueil. En ambiance, on l'a posé sur un bar entier, sur l'îlot d'une cuisine blanche et en dessus d'un comptoir d'accueil en noyer : en une seule surface, il structure toute la pièce. Comme tout uni foncé, il montre davantage les traces de doigts qu'un bois veiné ; un chiffon humide puis sec suffit. Black Pixels Z2, un métal, et Slate U10, une ardoise, sont très proches en teinte.",
  K4: "Malgré son nom, Khaki tire plus vers le taupe que vers le vert militaire : un brun grisé, doux, facile à vivre. En ambiance, on l'a posé sur les tiroirs d'une salle de bain, sous un plan vasque effet marbre blanc. Il va bien avec le laiton, le bois clair, le blanc. Mocha NL6 est l'uni le plus voisin ; si vous voulez la même teinte avec un veinage de bois, regardez Jute Oak NF66.",
  K6: "Un gris clair légèrement chaud, qui ne vire ni au bleu ni au béton. En ambiance, on l'a posé sur les façades d'une cuisine en L, avec un plan de travail en chêne : une association facile à vivre, qui ne fatigue pas l'œil. Il convient bien aux cuisines un peu sombres, qu'il éclaircit sans la dureté d'un blanc. Hard Silver Q2, un métal, a presque exactement la même teinte : pour un détail métallique assorti.",
  M10: "Un crème chaud, couleur lait d'avoine comme son nom l'indique. En ambiance, on l'a posé sur les façades d'une cuisine de maison de village, avec un plan de travail effet béton gris. Plus doux qu'un blanc, il va bien avec les tomettes, les poutres, les murs à la chaux. Comme toutes les teintes chaudes, il change avec la lumière, plus doré le soir qu'en plein jour : on vous apporte l'échantillon pour le voir aux deux moments.",
  M6: "Un bleu acier très grisé, si discret qu'on le prend parfois pour un gris de loin. En ambiance, on l'a posé sur les façades d'une cuisine couloir, avec des plans de travail en chêne pâle : la pièce étroite garde sa lumière et gagne une couleur. Il convient à qui hésite à mettre du bleu dans sa cuisine. Ash LP02 et Crispy Denim NH57 sont ses voisins les plus proches, mais aucun n'a tout à fait cette teinte.",
  M9: "Un bleu nuit si sombre qu'il passe pour un noir le soir, et redevient bleu au jour. En ambiance, on l'a posé en façades d'une cuisine sur un mur avec un plan en chêne, et sur les meubles bas d'une cuisine en L, sous des meubles hauts en frêne beige. Il demande de la lumière autour : un plan clair, un bois blond, un mur blanc. Deep Blue NF14 est un peu plus franchement bleu : on apporte les deux.",
  NE55: "Un taupe clair, couleur café au lait. En ambiance, on l'a posé sur les placards d'une chambre d'hôtel, à côté d'un mur de tête de lit en noyer. Il calme une chambre, il va avec le linge blanc et le bois foncé, et il garde une pièce chaleureuse là où un blanc la rendrait froide. Chez soi, il irait sur un dressing ou des portes de placard dans un couloir. Sahara Oak NL54, un bois clair, en est tout proche en teinte.",
  NE56: "Un blanc coquille d'œuf, à peine cassé. En ambiance, on l'a posé sur les meubles le long des murs d'une cuisine à îlot, avec un îlot noir mat et un plan de travail en chêne. Moins dur qu'un blanc pur, il convient quand on ne refait qu'une partie de la cuisine et qu'il faut s'accorder à un blanc existant. Canvas NL47, Cotton NL45 et Crema NG04, une pierre, sont presque identiques en teinte : on les compare chez vous.",
  NE83: "Un vert sapin sombre, profond, presque bouteille. En ambiance, on l'a posé sur tous les meubles d'une cuisine en L, avec un plan de travail effet pierre grise, et sur un petit meuble vasque. C'est une couleur de caractère, qui demande un plan clair ou un bois pour respirer. Deep Green NF13, notre vert de l'accueil, est son plus proche voisin, mais il est plus froid : la différence se voit tout de suite sur les échantillons.",
  NF04: "Le bordeaux de nos unis : un rouge sombre, profond, qu'on a posé, en ambiance, sur les portes d'un couloir. Sur des portes, il donne du caractère à un passage qu'on ne regarde jamais ; sur un buffet ou un meuble d'entrée, il fait une pièce maîtresse. Sur toute une cuisine, il demande à être bien accompagné : bois clair, blanc, laiton. Aucun autre uni n'en est proche ; le plus voisin, Terracotta NL46, est nettement plus clair.",
  NF13: "Notre vert de l'accueil : un vert profond, sombre, un peu bleuté. En ambiance, on l'a posé sur une cuisine bordeaux brillante, sur un îlot, sur le meuble vasque et le tablier d'une baignoire, et sur les portes d'un couloir. Il va avec le chêne pâle, le marbre blanc, le laiton. Evergreen NE83 est son plus proche voisin parmi les unis, plus vert et plus franc.",
  NF14: "Un bleu profond, sombre mais bien bleu. En ambiance, on l'a posé sur les façades d'une cuisine en L avec un plan de travail en chêne clair structuré. Un bois clair à côté le réchauffe ; un blanc à côté le rend plus net. Il convient aussi à une bibliothèque, un bureau, l'intérieur d'une porte d'entrée. Midnight Blue M9 est plus sombre, Royal Blue RM23 un peu plus vif : on apporte les trois pour choisir à la lumière de la pièce.",
  NH21: "Un vert très pâle, presque gris, qu'on remarque à peine au premier coup d'œil. En ambiance, on l'a posé sur les façades d'une kitchenette de studio, avec un plan de travail en chêne : la petite pièce reste claire et prend une couleur fraîche. Il va bien avec le bois clair et le blanc, et il change un studio sans l'encombrer. Crispy Greige NF18 et Pistachio NH05 sont ses voisins, l'un plus gris, l'autre plus vert.",
  NH22: "Un gris chaud très clair, entre le lin et le grège. En ambiance, on l'a posé sur le meuble vasque et le tablier d'une baignoire : la salle de bain reste claire, mais moins froide qu'en blanc. Il accompagne bien un carrelage beige qu'on garde, et il ne jure pas avec un sanitaire blanc. Alpaca NH26 est quasiment la même teinte : le choix entre les deux se fait sur l'échantillon, à la lumière de la pièce.",
  NH26: "Un grège clair, notre neutre des grands volumes. En ambiance : colonnes d'une cuisine à îlot vert de gris, façades d'une cuisine en U avec un plan effet pierre claire, meubles le long des murs autour d'un îlot vert profond. Il laisse la vedette à une couleur ou à un bois, et il s'accorde à un sol beige. Pebble NH22 est quasiment identique ; Moon White NH33 a la même teinte avec un dessin de ciment.",
  NH27: "Un gris très clair, neutre. En ambiance, on l'a posé comme un blanc sur les façades d'une boutique, à côté de façades en bois blond. Moins éclatant qu'un blanc pur, il fait un fond calme pour ce qu'on expose. Chez soi, il va sur des portes de placard ou une cuisine qu'on veut claire sans éblouir. Iced Blue RM07 est son plus proche voisin, avec une pointe de bleu ; Lozenge white X52, un cuir, vient ensuite.",
  NH28: "Un gris beige, couleur de branche sèche comme son nom le dit. En ambiance, on l'a posé sur les portes d'un placard coulissant. Sur une grande surface comme celle-là, une teinte moyenne et douce évite à la fois le mur blanc trop plat et le bois trop présent. Il va dans une chambre, un couloir, une entrée. Ses plus proches voisins sont des bois, Dyed Oak NH81 et African Teak NH79 : la même teinte avec un veinage.",
  NH29: "Un taupe soutenu, brun grisé. En ambiance, on l'a posé sur les portes et les tiroirs d'un buffet au dessus en chêne. C'est une couleur qui remet un meuble ancien au goût du jour sans le passer au blanc. Elle va bien avec le laiton et le bois moyen. Cardoso Nero NH38, un effet pierre, et Urban Dark U20, un béton, en sont proches : pour un dessus ou un caisson assorti.",
  RM01: "Un blanc lin, cassé d'une pointe de beige. En ambiance, on l'a posé sur les façades d'une cuisine sur un mur avec un plan de travail en chêne clair structuré. C'est le blanc qu'on conseille quand un blanc pur paraîtrait trop froid ou trop neuf à côté du reste de la pièce. Il s'accorde aux sols en bois et aux murs crème. Opal Beige NH47, un effet pierre, et Chantilly RM26 sont ses plus proches voisins.",
  RM02: "Un gris perle tirant sur le beige. En ambiance, on l'a posé sur les façades d'une cuisine couloir avec des plans de travail en chêne. Dans une pièce étroite, une teinte claire et chaude garde la lumière sans l'éblouissement d'un blanc. Il s'accorde aux carrelages beiges et aux sols en bois. Lino Beige NL23 a presque la même teinte, avec une trame de toile ; American Oak NF27, un bois, n'en est pas loin.",
  RM16: "Un jaune moutarde lumineux. En ambiance, on l'a posé sur les portes et les tiroirs d'un buffet au dessus en chêne pâle. Sur un meuble, il apporte de la gaieté sans envahir la pièce ; sur une cuisine entière, il faut vraiment l'aimer. Il va avec le bleu, le vert sauge, le bois clair. Aucune autre couleur du catalogue n'en est vraiment proche : Pale Canary NH23 est le jaune le plus voisin, à regarder à côté.",
  RM19: "Un vert olive doux, un peu doré. En ambiance, on l'a posé sur les façades et le bar d'une cuisine ouverte, avec un plan de travail effet travertin. Le duo olive et pierre beige donne une cuisine méditerranéenne, chaleureuse, qui aime la lumière du Sud. Il s'accorde aussi au laiton et au bois blond. Champagne Disco R19, un film pailleté, est son voisin le plus proche ; parmi les unis, Eucalyptus RM30 est plus grisé.",
  RM20: "Le vert sauge, celui de notre page d'accueil : un vert grisé, moyen, très facile à marier. En ambiance, on l'a posé sur les meubles bas d'une cuisine en U, sur les rangements d'une salle de réunion et sur la façade d'un comptoir d'accueil, à chaque fois avec du bois clair ou un marbre blanc. Il change une pièce sans la charger. Forest NH08 en est tout proche ; Army RM21 est plus kaki.",
  RM21: "Un vert kaki, plus sombre et plus chaud que le sauge. En ambiance, on l'a posé sur les façades d'une cuisine de maison de village, avec un plan de travail en chêne. Il va bien avec les murs en pierre, les tomettes, le laiton, les poutres apparentes. C'est une teinte qui ne cherche pas à briller : elle tient une pièce rustique sans la figer. Forest NH08 et Sage RM20 sont ses voisins les plus proches.",
  RM23: "Un bleu roi sombre, plus vif qu'un bleu nuit. En ambiance, on l'a posé sur les portes d'un buffet au dessus en chêne pâle, et sur les meubles bas d'une cuisine en L, avec des meubles hauts en chêne pâle et un plan effet marbre blanc. Le chêne pâle lui va particulièrement bien, le marbre blanc aussi. Deep Blue NF14 et Navy AB07 sont très proches ; Cobalt O8 est un autre bleu à regarder.",
  RM26: "Un blanc crème très léger, presque blanc. En ambiance, on l'a posé sur les tiroirs d'un meuble double vasque. Dans une salle de bain, il évite la froideur d'un blanc pur et s'accorde aux carrelages beiges qu'on garde. Il conviendrait aussi à une cuisine où l'on ne refait qu'une partie des meubles. Opal Beige NH47, Dove RM10 et Linen RM01 sont tout proches : on vous apporte les blancs pour comparer.",
  RM29: "Un gris anthracite uni, assez sombre pour passer pour un noir doux. En ambiance, on l'a posé en dessus d'un comptoir en noyer, et en plan de travail d'une cuisine en U aux façades en frêne bronze : avec un bois, il fait un ensemble sobre, sans la dureté d'un noir profond. Il va aussi avec le béton et le métal. Carbon RM06 et Charcoal NE80 sont quasiment de la même teinte.",
  RM30: "Un vert olive pastel, grisé, doux. En ambiance, on l'a posé sur les portes d'un dressing avec des poignées dorées. Sur une grande surface de portes, il donne une couleur sans assombrir la chambre. Il va bien avec le laiton, le lin, le bois clair, et il change un placard banal en meuble qu'on regarde. Taupe NL5 est sa teinte la plus proche, un peu moins verte ; Olive RM19 est plus soutenu.",
  // ── Pierres ──
  MK15: "Un travertin brut, beige rosé, avec le dessin de la pierre trouée qu'on voit sur les sols anciens. En ambiance, on l'a posé en plan de meuble vasque, sur des tiroirs en chêne, et en plan de travail d'une cuisine ouverte vert olive. Il réchauffe une salle de bain ou une cuisine sans la charger. C'est une image de travertin : les trous sont imprimés, pas creusés. Dune NH50, un béton, et Pale Oak I9, un bois, en sont tout proches en teinte.",
  NE31: "Notre marbre blanc, celui de la page d'accueil : un blanc veiné de gris. On l'a posé sept fois dans nos ambiances, en plan de travail surtout, sous du vert sauge, du bleu roi, du bleu nuit ou du chêne pâle, mais aussi sur un mur entier et sur le dessus d'un comptoir d'accueil. Sur un plan, on habille aussi le chant. Arabesque NE72 a presque la même teinte : comparez le dessin des veines.",
  NE71: "Une pierre de la série Lombardia, qui en compte deux, une grise et une blanche : la grise, vue à distance, se lit comme un gris moyen. En ambiance, on l'a posée en plan de travail d'une cuisine en L aux façades en chêne blond : le gris calme le doré du bois. Elle va bien avec les unis clairs et les bois moyens. Barn Oak G6 et Winter Breeze NF24 sont ses voisines de teinte.",
  NH38: "Une pierre gris foncé. En ambiance, on l'a posée en plan de travail d'une cuisine en L aux meubles vert sombre. Le gris sombre de la pierre et le vert profond des meubles donnent une cuisine de caractère, sans contraste dur. Elle va aussi avec le noyer et le noir mat. La pietra del Cardoso est une pierre de Toscane ; ici, c'est son image. Iron RM03, un uni, en est proche en teinte ; elle a une sœur plus claire, Cardoso Grigio NH39.",
  NH47: "Une pierre très claire, beige opale, presque blanche à distance. En ambiance, on l'a posée en plan de travail d'une cuisine en U aux façades grège : des teintes claires qui se suivent, sans contraste, qui garde la pièce lumineuse. Pour qui veut une pierre discrète, plus calme qu'un marbre veiné, c'est un bon choix. Chantilly RM26 et Lacquered White J4 sont quasiment de la même teinte, en uni : on vous montre la différence.",
  U50: "Un marbre noir veiné de blanc, d'après le Nero Marquina, un marbre d'Espagne. En ambiance, on l'a posé en plan de travail sous des façades en chêne pâle, puis sous des façades et un bar en chêne brun : avec le bois, il donne une cuisine chic sans être froide. Sur un plan, on habille aussi le chant pour que le dessus et le devant se suivent. Lacquered Black J5, un noir laqué uni, a presque la même teinte.",
  // ── Bétons et stucs ──
  NE24: "Notre béton de l'accueil : un gris moyen, brut, l'image d'un béton coulé. En ambiance, on l'a posé en plan de travail d'une cuisine de maison de village aux façades crème : le béton donne de la tenue à une couleur douce. Il va aussi sur une crédence, un meuble TV, un comptoir de boutique ou de restaurant. Etruscan Gray NH11, un marbre, et Microcement Gray NK14 sont ses voisins de teinte, avec d'autres dessins.",
  NH12: "Un stuc couleur terre cuite, doux et chaud, l'image d'un enduit lissé. En ambiance, on l'a posé sur les façades d'un meuble TV au dessus en chêne clair : le meuble devient la touche de couleur du salon. Il réchauffe aussi une cuisine trop froide, une crédence, un meuble d'entrée. C'est une image d'enduit, sans le relief d'un vrai stuc. Red Brick W7, la brique du catalogue, est sa teinte la plus proche.",
  // ── Métaux ──
  Q1: "Notre métal de l'accueil : un aluminium mat, gris clair. Aucune de nos ambiances ne le montre encore : l'échantillon chez vous en dira plus qu'une photo. On le pose en touche : un caisson, un bandeau, la façade d'un comptoir, une porte de local. Il va bien avec un blanc ou un noir mat, et avec le béton. Comme tous les métaux, pas sur un plan de travail ni autour d'un évier. Hard Silver Q2 en est très proche ; Mist K6, un uni, aussi.",
  // ── Références arrêtées par le fabricant : leur note attend, comme leur fiche (docs/SUIVI.md, « Le catalogue ») ──
  AA17: "Un chêne à relief : le grain suit le fil du bois, et ça se sent sous la main. Sa teinte beige, un peu dorée, est assez neutre pour aller avec un blanc lin comme avec un bleu profond. En ambiance, on l'a mis en plan de travail dans deux cuisines, et en dessus d'un meuble TV à côté d'un stuc terracotta. Pour juger le relief, rien ne vaut l'échantillon entre les doigts.",
  AG13: "Un chêne très pâle, presque blond, qu'on a posé dans neuf ambiances : en façades à côté d'un marbre noir ou blanc, en plan de travail sous un vert profond, en dessus de buffet sous un jaune moutarde. Il éclaircit une pièce sans la rendre froide, et il laisse la place à une couleur franche. Sur de grandes façades, il fait une cuisine claire et calme. Natural Oak AG14 est un peu plus doré : on apporte les deux.",
  AL28: "Son nom parle de chêne blanchi, mais sa teinte est un blond assez doré, d'une clarté moyenne. En ambiance, on l'a posé en façades d'une cuisine en L, avec un plan de travail effet pierre grise : le gris calme le doré, le bois réchauffe la pierre. Il convient aux cuisines qu'on veut chaleureuses sans foncer la pièce. Manuka Oak NF61 est tout proche en teinte : comparez leurs veinages sur les échantillons.",
  NF95: "Un frêne bronze, d'un brun moyen. En ambiance, on l'a posé en façades d'une cuisine en U avec un plan de travail gris anthracite uni. Ensemble, ils font une cuisine sobre et chaleureuse, sans effet de mode. Ce bois va bien avec les métaux patinés et les bétons gris, pour une pièce d'esprit atelier. Sur l'échantillon, regardez surtout le veinage : à teinte égale, deux bois bruns ne se ressemblent pas.",
  NF02: "Un vieux rose poudré, plus proche du beige que du bonbon. En ambiance, on l'a posé sur les façades d'une cuisine sur un mur, avec un plan de travail en chêne : ça donne une cuisine douce, qui sort du blanc sans crier. Il va bien avec le laiton, la terre cuite, le bois moyen. Dusty Rose NF03 est un autre rose du catalogue, à regarder à côté.",
  NF99: "La Lombarda grise : une pierre veinée qui, à distance, se lit comme un gris chaud. En ambiance, on l'a posée sur le dessus d'un bar noir mat aux étagères en noyer, et sur le mur d'une tête de lit. Elle va aussi bien dans un lieu qui reçoit que dans une chambre. Lombardia Gris NE71, sa sœur, et Winter Breeze NF24 sont ses voisines de teinte : on apporte les trois pour choisir.",
};

export type ReperesFamille = { pose: string; entretien: string; aSavoir: string };

const ENTRETIEN = `Un chiffon ou une éponge douce, de l'eau tiède, ${PRODUIT_ENTRETIEN}`;

/** Où la poser, l'entretien, à savoir : trois repères par famille, communs à ses fiches. */
export const REPERES_FAMILLES: Readonly<Record<string, ReperesFamille>> = {
  bois: {
    pose: "Façades de cuisine, plan de travail, portes intérieures, placards, meuble de salle de bain, tête de lit : partout où l'on veut du bois sans changer le meuble.",
    entretien: `Comme un stratifié. ${ENTRETIEN} ; ni ponçage, ni cire, ni vernis.`,
    aSavoir: "C'est une image de bois : un coup de couteau marque le film, et près des plaques de cuisson on regarde au cas par cas.",
  },
  couleur: {
    pose: "Façades de cuisine, portes de placard, meubles de salle de bain, portes intérieures, un pan de mur derrière un lit ou un bureau.",
    entretien: `${ENTRETIEN}. Sur un uni foncé, un passage humide puis sec efface les traces de doigts.`,
    aSavoir: "Un uni ne cache rien : une bosse ou un éclat du support se devine dessous, alors on prépare le support avant de poser.",
  },
  pierre: {
    pose: "Plan de travail et crédence, meuble vasque, murs de salle de bain, table basse, console, comptoir d'accueil ou de bar.",
    entretien: `${ENTRETIEN} ; ni cire, ni produit pour marbre, ni imperméabilisant.`,
    aSavoir: "C'est l'image d'une pierre : sur un plan, une planche pour couper et un dessous-de-plat ; près des plaques, au cas par cas.",
  },
  beton: {
    pose: "Crédence, plan de travail, façades d'esprit atelier, meuble de salle de bain, mur derrière une télévision, comptoir de boutique.",
    entretien: `${ENTRETIEN} ; ni cire ni vernis à refaire, à la différence d'un béton ciré.`,
    aSavoir: "C'est un dessin de béton, sans le relief d'un enduit ; sur un plan, une planche pour couper et un dessous-de-plat.",
  },
  metal: {
    pose: "En touche : un caisson, des portes de placard, un bandeau, le devant d'un comptoir, une porte de local.",
    entretien: `${ENTRETIEN} ; une microfibre laisse moins de traces sur les finitions brillantes.`,
    aSavoir: "C'est l'aspect du métal, pas sa résistance : ni plan de travail, ni derrière les plaques, ni autour d'un évier.",
  },
  "liege-vegetal": {
    pose: "Tête de lit, fond de bibliothèque ou de niche, portes de placard, pan de mur, comptoir d'accueil, présentoir.",
    entretien: `${ENTRETIEN} ; on essuie sans frotter fort, pour ménager le relief.`,
    aSavoir: "Une matière de meuble et de mur : pas de plan de travail, et une seule surface suffit souvent dans une pièce.",
  },
  textile: {
    pose: "Tête de lit, portes de placard ou de dressing, mur derrière un canapé, bureau, caisson, comptoir d'accueil.",
    entretien: `${ENTRETIEN} ; pas de brosse ni de détachant pour tissu.`,
    aSavoir: "Une matière de meuble et de mur : ni plan de travail, ni douche, ni autour d'un évier.",
  },
  paillettes: {
    pose: "Par touches : le devant d'un bar, une niche, une porte de chambre d'enfant, un meuble de rangement, un présentoir.",
    entretien: `${ENTRETIEN} ; on essuie sans frotter fort.`,
    aSavoir: "Ni plan de travail, ni crédence, ni près de l'eau ; sur une grande surface, le scintillement fatigue vite l'œil.",
  },
};

/** Ce que dit la finition du cartel (`lib/cartel › FINITIONS`). */
export const GLOSES_FINITIONS: Readonly<Record<string, string>> = {
  Mat: "La finition la plus courante : elle renvoie peu la lumière.",
  Brillant: "Elle reflète la fenêtre et montre davantage les défauts du support.",
  Soie: "Entre le mat et le brillant, douce au toucher.",
  Métallisé: "Elle prend la lumière comme un métal.",
  Pailleté: "Des paillettes qui accrochent la lumière dès qu'on bouge autour.",
};

/** Les films qui ne se nettoient pas comme leur famille (`entretien` du catalogue). */
export const ENTRETIENS_PARTICULIERS: Readonly<Record<string, string>> = {
  soie: "Un chiffon doux, de l'eau tiède et un savon doux, sans frotter. Ni alcool, ni éponge qui gratte.",
  miroir: "De l'eau et une microfibre, rien d'autre : ni alcool, ni solvant.",
  aurora: "Une microfibre humide, puis on sèche aussitôt.",
  raphia: "À sec seulement : un chiffon doux, ni eau ni produit.",
  liege: "Une brosse souple ; si vous passez un chiffon humide, séchez aussitôt.",
};
