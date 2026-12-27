import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CATALOGUE } from "@/lib/catalogue";
import { FAQ_GENERALE, QUESTIONS_ACCUEIL } from "@/data/faq";
import { lienInspiration } from "@/lib/ambiances";
import { ORDRE_AVIS, blocAvis, formaterNote, lienHttps } from "@/lib/avis-google";
import { lignePrixDuree, versEtudeReelle } from "@/lib/etude-de-cas";
import { MANIFESTE_IMAGES } from "@/lib/images-manifeste";
import { MEDIA_ECRAN_LARGE, MEDIA_TELEPHONE, type ManifesteImages } from "@/lib/images-preparees";
import { avecDepuis, lienSimuler } from "@/lib/liens-simulateur";
import { ficheDe } from "@/lib/fiches-matieres";
import { MATIERES_VEDETTES, lienMatiere, matiereCartel, matieresVedettes, referenceDeLAdresse } from "@/lib/matieres-vedettes";
import { DUREE_POSE, DUREE_POSE_TEXTE, GARANTIE, NB_REFERENCES, NOTE_REPERE_PRIX, REPERE_PRIX, euros } from "@/lib/offre";
import { LARGEURS_PHOTO_CRM, sourcesPhotoCrm, type Publication } from "@/lib/publications";
import { creneauxProposes, joursProposes } from "@/lib/rappel";
import { lireDepuis } from "@/lib/simulateur/entonnoir";
import { MESSAGE_WHATSAPP_DEVIS, lienWhatsApp } from "@/lib/whatsapp";
import { classesBouton } from "@/components/simulation/Bouton";
import { AvisGoogle } from "./AvisGoogle";
import { BoutonWhatsApp } from "./BoutonWhatsApp";
import { ChoixCreneau } from "./ChoixCreneau";
import { CommentOnTravaille, ETAPES_TRAVAIL } from "./CommentOnTravaille";
import { Decouvrir, ECHANTILLONS_DECOUVRIR } from "./Decouvrir";
import { DernierAppel } from "./DernierAppel";
import { ALT_OUVERTURE, IMAGE_ACCUEIL_TELEPHONE, IMAGE_ACCUEIL_TELEPHONE_AVANT, IMAGE_OUVERTURE, LEGENDE_OUVERTURE, choisirOuverture, imageObjetOuverture, partageOuverture, prechargementsAccueil } from "./etudes";
import { FORMULAIRE_RAPPEL } from "./FormulaireRappel";
import { Ouverture } from "./Ouverture";
import { FAMILLES_PRESENTATION, Presentation } from "./Presentation";
import { CUISINES_ACCUEIL, Preuve, cuisinesAccueil, realisationsAccueil } from "./Preuve";
import { QuestionsAccueil } from "./QuestionsAccueil";
import { RappelAccueil } from "./RappelAccueil";
import { DESCRIPTION_META_ACCUEIL, LIGNE_ACCUEIL, PHRASE_ECHANTILLONS, PHRASE_MEUBLES, PHRASE_PRESENTATION, REPERES_ACCUEIL, SECTIONS_ACCUEIL, TITRE_ACCUEIL, TITRE_DERNIER_APPEL, TITRE_META_ACCUEIL, lienSimulerAccueil, type DepuisAccueil } from "./sections";

/**
 * L'accueil du site 4.0 (énoncé, § 4) : six sections dans l'ordre et rien d'autre, une seule action rouge par écran, les
 * règles d'honnêteté codées (réalisation publiée d'abord, sinon « Ambiance », dit en toutes lettres ; avis Google
 * seulement avec une note ET un nombre), un seul repère de prix avec sa note, le LCP de l'ouverture, le rappel sans rien
 * inventer, et chaque lien vers le simulateur qui dit d'où il vient.
 */

const RACINE = process.cwd();
const lire = (f: string) => readFileSync(path.join(RACINE, f), "utf8");
const rendre = (element: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(element);
const compter = (texte: string, motif: string) => texte.split(motif).length - 1;
const enHtml = (t: string) => t.replaceAll("&", "&amp;").replaceAll("'", "&#x27;");
/** Les éléments (lien ou bouton) qui portent les classes exactes d'une variante de bouton. */
const boutons = (html: string, variante: "principal" | "clair" | "sur-encre") => compter(html, `class="${classesBouton(variante)}`);
/** Les sources de l'accueil : ses composants et la page. */
const SOURCES_ACCUEIL = [...readdirSync(path.join(RACINE, "src/components/accueil")).filter((f) => f.endsWith(".tsx") || (f.endsWith(".ts") && !f.endsWith(".test.ts"))).map((f) => `src/components/accueil/${f}`), "src/app/page.tsx"];

function publication(p: Partial<Publication> & { id: string }): Publication {
  return { type: "REALISATION", titre: `Chantier ${p.id}`, texte: null, ville: null, typeProjet: "CUISINE", note: null, auteur: null, photoAvant: null, photoApres: null, publieLe: "2026-09-01T00:00:00.000Z", ...p };
}

describe("les sept sections, dans l'ordre de l'énoncé (§ 4)", () => {
  test("SECTIONS_ACCUEIL : sept entrées, la page rend cette liste et rien d'autre", () => {
    assert.deepEqual(
      SECTIONS_ACCUEIL.map((s) => s.id),
      ["ouverture", "presentation", "rappel", "decouvrir", "preuve", "questions", "dernier-appel"]
    );
    const page = lire("src/app/page.tsx");
    assert.match(page, /SECTIONS_ACCUEIL\.map/);
    assert.match(page, /const sections: Record<IdSectionAccueil, ReactNode>/);
    assert.match(page, /<Fragment key=\{s\.id\}>\{sections\[s\.id\]\}<\/Fragment>/);
    for (const parti of ["ParOuCommencer", "CuisinesCommeLaVotre", "Presentoir", "RealisationsAccueil", "ProAccueil", "AvisPrix"]) assert.ok(!existsSync(path.join(RACINE, "src/components/accueil", `${parti}.tsx`)), parti);
    assert.match(page, /revalidate = 300/);
    // Le Service de l'accueil pointe vers le simulateur.
    assert.match(page, /urlOffre=\{`\$\{ENTREPRISE\.site\}\/simulateur`\}/);
  });

  test("aucun film sur l'accueil ; un seul curseur, celui de l'ouverture", () => {
    for (const f of ["src/app/page.tsx", ...["Ouverture", "Decouvrir", "Preuve", "QuestionsAccueil", "DernierAppel", "RappelAccueil"].map((c) => `src/components/accueil/${c}.tsx`)]) assert.doesNotMatch(lire(f), /base\/Video|AvantApres"/, f);
  });

  test("métadonnées : titre ≤ 60, description ≤ 155 caractères, Montpellier, aucun prix", () => {
    // Site 3.0 (lot F2) : le titre vise « rénover sa cuisine sans travaux » (docs/SEO.md), 60 caractères au plus.
    assert.equal(TITRE_META_ACCUEIL, "Rénover sa cuisine sans travaux, en une journée | CoverSwap");
    assert.ok(TITRE_META_ACCUEIL.length <= 60, `${TITRE_META_ACCUEIL.length} caractères`);
    assert.ok(DESCRIPTION_META_ACCUEIL.length <= 155, `${DESCRIPTION_META_ACCUEIL.length} caractères`);
    assert.ok(DESCRIPTION_META_ACCUEIL.includes("Montpellier") && !DESCRIPTION_META_ACCUEIL.includes("€"));
    // 07/10/2026 : l'image de partage de l'accueil est celle dessinée pour lui (`IMAGES_DEDIEES`), plus celle de l'ouverture.
    assert.match(lire("src/app/page.tsx"), /metadonneesPage\(\{ titre: TITRE_META_ACCUEIL, description: DESCRIPTION_META_ACCUEIL, chemin: "\/" \}\)/);
  });

  test("chaque lien vers le simulateur dit d'où il vient, et le simulateur sait le lire", () => {
    const depuis: DepuisAccueil[] = ["accueil-ouverture", "accueil-simuler", "accueil-final"];
    for (const d of depuis) {
      assert.equal(lienSimulerAccueil(d), `/simulateur?projet=cuisine&depuis=${d}`);
      assert.equal(lireDepuis(new URLSearchParams(lienSimulerAccueil(d).split("?")[1]).get("depuis")), d);
    }
    // Site 3.0, lot C3 : les boutons de /comment-ca-marche disent d'où ils viennent, comme ceux de l'accueil.
    assert.equal(lienSimuler({ depuis: "comment-ca-marche" }), "/simulateur?depuis=comment-ca-marche");
    assert.equal(lireDepuis("comment-ca-marche"), "comment-ca-marche");
    assert.equal(lienSimuler(), "/simulateur");
    assert.equal(lienSimuler({ projet: "cuisine", element: "plan-de-travail", choix: true, depuis: "accueil" }), "/simulateur?projet=cuisine&element=plan-de-travail&choix=1&depuis=accueil");
    assert.equal(lienSimuler({ choix: true }), "/simulateur", "pas de choix sans pièce");
    assert.equal(avecDepuis("/simulateur?projet=cuisine&ref=facades-cuisine:NF13", "accueil-cuisines"), "/simulateur?projet=cuisine&ref=facades-cuisine:NF13&depuis=accueil-cuisines");
    assert.equal(avecDepuis("/simulateur", "x"), "/simulateur?depuis=x");
    // Les valeurs émises sont documentées au suivi (aucun type d'événement nouveau).
    const suivi = lire("docs/SUIVI.md");
    for (const texte of ["`accueil-ouverture`", "`accueil-simuler`", "`accueil-rappel`", "`accueil-final`", "`des-que-possible`", "coverswap.fr/rappel", "## 8. L'accueil (site 4.0"]) assert.ok(suivi.includes(texte), texte);
  });

  test("site 4.0 : plus de bouton collé propre à l'accueil, la barre du gabarit le remplace", () => {
    assert.doesNotMatch(lire("src/app/page.tsx"), /BoutonColle|BarreDuBas/, "une seule barre, celle de layout.tsx");
  });
});

describe("1. Ouverture", () => {
  test("la cuisine refaite, un titre, une phrase, trois repères sans prix, les deux actions", () => {
    const choix = choisirOuverture([]);
    assert.ok(choix && choix.type === "ambiance");
    assert.deepEqual(IMAGE_OUVERTURE, { avant: "cuisine-bordeaux-brillante-avant", apres: "cuisine-bordeaux-brillante-apres-couleur" });
    // Ces textes servent encore aux pages qui montrent la paire (prestations) et au balisage de l'image.
    assert.equal(choix.etiquette, "Ambiance · avant / après", "« Simulation » est réservé aux rendus du moteur");
    assert.equal(LEGENDE_OUVERTURE, "Cuisine des années 2000, façades bordeaux brillantes → Deep Green NF13, plan Pale Oak AG13 (référence arrêtée). Se pose en une journée.");
    assert.equal(TITRE_ACCUEIL, "Nouvelle cuisine, mêmes meubles.");
    // L'ouverture dit le métier, la marque et l'endroit ; elle n'invite pas encore à simuler.
    for (const mot of ["adhésif", "Cover Styl'", "Montpellier", "Hérault"]) assert.ok(LIGNE_ACCUEIL.includes(mot), mot);
    assert.equal(DUREE_POSE, "1 journée");
    assert.equal(DUREE_POSE_TEXTE, "une journée", "même durée que DUREE_POSE, en lettres");
    assert.deepEqual(REPERES_ACCUEIL.map((r) => r.valeur), ["1 jour", "0 travaux", GARANTIE]);
    const html = rendre(createElement(Ouverture, { choix }));
    assert.match(html, /<h1 id="titre-accueil" class="titre-1[^"]*">Nouvelle cuisine, mêmes meubles\.<\/h1>/);
    assert.ok(html.includes(enHtml(LIGNE_ACCUEIL)));
    for (const r of REPERES_ACCUEIL) assert.ok(html.includes(`>${r.valeur}</strong>`) && html.includes(`>${enHtml(r.texte)}</span>`), r.valeur);
    assert.ok(html.includes(PHRASE_MEUBLES));
    assert.doesNotMatch(html, /€/, "pas de prix en haut de l'accueil");
    // Une image générée le dit, sur l'image.
    assert.ok(html.includes(">Ambiance</span>"));
    assert.ok(!html.includes(">Simulation<") && !html.includes(">Réalisation"));
    assert.ok(html.includes(`alt="${enHtml(ALT_OUVERTURE)}"`));
    assert.ok(/^Cuisine en L d'appartement/.test(ALT_OUVERTURE) && ALT_OUVERTURE.endsWith("Image d'ambiance aux teintes Cover Styl'."), ALT_OUVERTURE);
    // Une action principale, un bouton clair ; au téléphone, la barre du bas les porte : ils n'apparaissent qu'à 768 px.
    assert.equal(boutons(html, "principal"), 1);
    assert.equal(boutons(html, "clair"), 2, "les matières, être rappelé");
    assert.match(html, /<div class="[^"]*max-md:hidden[^"]*"><a [^>]*href="\/simulateur\?projet=cuisine&amp;depuis=accueil-ouverture"[^>]*>Simuler ma cuisine<\/a><a [^>]*href="\/matieres"[^>]*>Voir les matières<\/a><button type="button" class="/);
    // Dans le document, le titre et les boutons d'abord (clavier, lecteur d'écran) ; sur téléphone, la photo en haut.
    assert.ok(html.indexOf("<h1") < html.indexOf("<picture>") && html.indexOf("Simuler ma cuisine") < html.indexOf("<picture>"));
    assert.match(html, /<figure class="[^"]*max-md:order-first/);
    assert.equal(compter(html, 'role="slider"'), 1, "l'avant / après au pouce");
    assert.match(html, /touch-pan-y/, "un geste vertical fait toujours défiler la page");
    assert.ok(html.includes("svh") && !/\d+vh/.test(html), "la hauteur suit l'écran utile");
  });

  test("le LCP : l'avant et l'après, prioritaires, la cuisine entière au téléphone, préchargés tels quels", () => {
    const choix = choisirOuverture([]);
    const html = rendre(createElement(Ouverture, { choix }));
    assert.equal(compter(html, "<img"), 2);
    assert.equal(compter(html, 'fetchPriority="high"'), 2);
    assert.ok(!/loading="lazy"/.test(html), "rien de différé au premier écran");
    // L'adresse porte l'empreinte de l'original (`?v=`, cache immuable d'un an).
    const v = MANIFESTE_IMAGES[IMAGE_ACCUEIL_TELEPHONE].empreinte;
    assert.ok(v && /^[0-9a-f]{12}$/.test(v));
    const premiere = html.slice(html.indexOf("<source"), html.indexOf(">", html.indexOf("<source")));
    assert.ok(premiere.includes(`media="${MEDIA_TELEPHONE}"`) && premiere.includes(`/images/prep/${IMAGE_ACCUEIL_TELEPHONE}-480.avif?v=${v} 480w`) && premiere.includes('sizes="100vw"'), premiere);
    // Le préchargement demande exactement ce que l'image choisit, un par taille d'écran.
    const liste = prechargementsAccueil(choix);
    assert.deepEqual(liste.map((p) => p.options.media), [MEDIA_TELEPHONE, MEDIA_ECRAN_LARGE, MEDIA_TELEPHONE, MEDIA_ECRAN_LARGE]);
    for (const p of liste) assert.ok(html.includes(`srcSet="${p.options.imageSrcSet}" sizes="${p.options.imageSizes}"`), p.href);
    assert.deepEqual(prechargementsAccueil(null), []);
    for (const [nom, largeurs] of [IMAGE_ACCUEIL_TELEPHONE, IMAGE_ACCUEIL_TELEPHONE_AVANT].map((n) => [n, MANIFESTE_IMAGES[n].largeurs] as const))
      for (const l of largeurs) {
        const octets = readFileSync(path.join(RACINE, "public", "images", "prep", `${nom}-${l}.avif`)).length;
        assert.ok(octets <= 45 * 1024, `${nom} ${l} : ${octets} octets`);
      }
  });

  test("la première réalisation publiée avec avant ET après passe d'abord : « Réalisation, <ville> », son image de partage", () => {
    const sansAvant = publication({ id: "a", photoApres: "https://crm.example.test/api/site/photos/a/apres", ville: "Sète" });
    const complete = publication({ id: "b", titre: "Cuisine en chêne", photoAvant: "https://crm.example.test/api/site/photos/b/avant", photoApres: "https://crm.example.test/api/site/photos/b/apres", ville: "Lattes" });
    const choix = choisirOuverture([sansAvant, complete, publication({ id: "c", photoAvant: "x", photoApres: "y" })]);
    assert.ok(choix && choix.type === "realisation");
    assert.equal(choix.etiquette, "Réalisation, Lattes");
    assert.equal(choix.legende, "Cuisine en chêne, Lattes.");
    assert.equal(choix.apres, complete.photoApres);
    assert.deepEqual(choix.preparees, { avant: sourcesPhotoCrm(complete.photoAvant!), apres: sourcesPhotoCrm(complete.photoApres!) });
    assert.equal(choisirOuverture([{ ...complete, ville: null }])?.etiquette, "Réalisation");
    assert.equal(choisirOuverture([{ ...complete, type: "AVIS" }])?.type, "ambiance", "un avis n'est pas une réalisation");
    const html = rendre(createElement(Ouverture, { choix }));
    assert.match(html, />Réalisation, Lattes<\/span>/);
    assert.ok(!html.includes(">Simulation<") && !html.includes("Ambiance"));
    // Le LCP n'est pas la photo entière du CRM : WebP réduits en srcset ; pas le cadrage de notre image d'ambiance.
    assert.ok(!html.includes(IMAGE_ACCUEIL_TELEPHONE));
    assert.match(html, /<source type="image\/webp" srcSet="https:\/\/crm\.example\.test\/api\/site\/photos\/b\/apres\?l=480 480w, [^"]*\?l=960 960w, [^"]*\?l=1600 1600w"/);
    assert.match(html, /<img src="https:\/\/crm\.example\.test\/api\/site\/photos\/b\/apres"[^>]*fetchPriority="high"/);
    assert.ok(prechargementsAccueil(choix).every((p) => /\/photos\/b\/(?:avant|apres)\?l=/.test(p.options.imageSrcSet ?? "")));
    // L'image de partage et l'ImageObject suivent l'image retenue.
    assert.deepEqual(partageOuverture(choix), { url: "https://crm.example.test/api/site/photos/b/apres?l=1600", largeur: 1600, hauteur: 1067, alt: "Cuisine en chêne, Lattes." });
    // Site 3.0 (lot F4) : `@id` (le Service y renvoie) ; une vraie photo de chantier ne porte pas le creditText d'ambiance.
    assert.deepEqual(imageObjetOuverture(choix), { "@context": "https://schema.org", "@type": "ImageObject", "@id": `${complete.photoApres}#image`, contentUrl: complete.photoApres, caption: "Cuisine en chêne, Lattes.", description: `Réalisation, Lattes. ${choix.alt}` });
  });

  test("une image d'ambiance n'est jamais partagée sans son étiquette ; son ImageObject dit « Ambiance · avant / après »", () => {
    const choix = choisirOuverture([]);
    // Site 3.0 (lot F2) : l'avant / après composé avec son bandeau « Ambiance · avant / après » (scripts/og.mjs), jamais l'après seul.
    // 07/10/2026 : l'accueil partage son image dessinée (`IMAGES_DEDIEES`) ; la règle vaut pour les pages qui suivent leur ouverture (même paire ici).
    assert.deepEqual(partageOuverture(choix, "/prestations/cuisine"), {
      url: "https://coverswap.fr/images/og/cuisine-bordeaux-brillante-apres-couleur.jpg",
      largeur: 1200,
      hauteur: 630,
      alt: "Ambiance · avant / après, image d'ambiance : Cuisine en L d'appartement des années 2000, façades bordeaux brillantes, plan de travail gris moucheté",
    });
    assert.ok(!partageOuverture(choix, "/prestations/cuisine").url.includes("/images/prep/"), "jamais une image de la bibliothèque sans son étiquette");
    const objet = imageObjetOuverture(choix);
    assert.equal(objet?.["@type"], "ImageObject");
    assert.equal(objet?.caption, LEGENDE_OUVERTURE);
    // Site 3.0 (lot F4) : l'image la plus grande préparée, et le creditText honnête d'une image d'ambiance.
    assert.match(String(objet?.contentUrl), /^https:\/\/coverswap\.fr\/images\/prep\/cuisine-bordeaux-brillante-apres-couleur-1536\.jpg\?v=/);
    assert.equal(objet?.creditText, "Image d'ambiance générée aux teintes Cover Styl'");
    assert.ok(String(objet?.description).startsWith("Ambiance · avant / après. "));
    assert.equal(imageObjetOuverture(null), null);
    assert.match(lire("src/app/page.tsx"), /const imageOuverture = imageObjetOuverture\(ouverture\);/);
    assert.match(lire("src/app/page.tsx"), /<DonneesStructurees data=\{imageOuverture\} \/>/);
    assert.match(lire("src/app/page.tsx"), /image=\{refImage\(imageOuverture\)\}/, "le Service de l'accueil renvoie à l'image de l'ouverture");
  });

  test("sourcesPhotoCrm : les largeurs demandées au CRM (?l=), la photo entière en repli", () => {
    assert.deepEqual(LARGEURS_PHOTO_CRM, [480, 960, 1600]);
    assert.deepEqual(sourcesPhotoCrm("https://crm.example.test/api/site/photos/b/apres"), {
      webp: "https://crm.example.test/api/site/photos/b/apres?l=480 480w, https://crm.example.test/api/site/photos/b/apres?l=960 960w, https://crm.example.test/api/site/photos/b/apres?l=1600 1600w",
      src: "https://crm.example.test/api/site/photos/b/apres",
    });
  });

  test("ni réalisation ni image préparée : pas d'image (jamais une photo au hasard), l'action reste", () => {
    assert.equal(choisirOuverture([], {} as ManifesteImages), null);
    const html = rendre(createElement(Ouverture, { choix: null }));
    assert.ok(!html.includes("<img"));
    assert.equal(boutons(html, "principal"), 1);
  });
});

describe("2. Qui nous sommes, ce que nous posons, où", () => {
  test("le lieu, la marque, chaque famille du catalogue vers sa page, toutes les matières ; aucun rouge", () => {
    const html = rendre(createElement(Presentation));
    assert.ok(html.includes(enHtml(PHRASE_PRESENTATION)));
    assert.doesNotMatch(html, /Pérols|fabricant|quarante/, "on dit « depuis Montpellier », sans publicité du fabricant");
    for (const { famille, ref } of FAMILLES_PRESENTATION) {
      assert.equal(CATALOGUE.find((m) => m.id === ref)?.famille, famille, ref);
      assert.ok(html.includes(`href="/matieres/${famille}"`) && html.includes(`/api/site/echantillons/${ref}?l=320`), famille);
      assert.ok(html.includes(`>${CATALOGUE.filter((m) => m.famille === famille).length} références<`), `${famille} : le nombre, compté dans les données`);
    }
    assert.ok(FAMILLES_PRESENTATION.some((f) => f.famille === "liege-vegetal"));
    assert.ok(html.replaceAll("<!-- -->", "").includes(`Voir toutes les matières (${CATALOGUE.length})`));
    assert.match(html, /href="\/matieres"/);
    assert.equal(boutons(html, "principal"), 0);
  });
});

describe("3. « Pas votre cuisine sous les yeux ? »", () => {
  test("un moment choisi d'avance, un numéro, « Rappelez-moi », le numéro en clair ; aucun rouge", () => {
    const html = rendre(createElement(RappelAccueil, { depuis: "accueil-rappel" }));
    // Le serveur ignore l'heure du visiteur : seul « Dès que possible » est vrai à toute heure.
    assert.equal(compter(html, "aria-pressed"), 1);
    assert.match(html, /<button type="button" aria-pressed="true"[^>]*>Dès que possible<\/button>/);
    assert.match(html, />Rappelez-moi<\/button>/);
    assert.match(html, /<a href="tel:\+33670352869"[^>]*min-h-\[44px\][^>]*>06 70 35 28 69<\/a>/);
    assert.equal(boutons(html, "principal"), 0);
    // Sans JavaScript, un formulaire part en GET : le numéro ne doit jamais finir dans l'adresse de la page.
    assert.match(html, /<input[^>]*type="tel"/);
    assert.doesNotMatch(html, /<input[^>]* name=/);
  });

  test("le bloc n'envoie rien lui-même : la feuille demande le prénom, jamais un nom inventé", () => {
    const bloc = lire("src/components/accueil/RappelAccueil.tsx");
    assert.doesNotMatch(bloc, /fetch\(|envoyerContact|prenom:/);
    assert.match(bloc, /telephonePlausible\(numero\)/);
    const feuille = lire("src/components/accueil/FeuilleRappel.tsx");
    assert.match(feuille, /"Il ne manque que votre prénom\."/);
    assert.match(feuille, /phraseDuCreneau\(creneau, new Date\(\)\)/, "aux heures d'appel : « dès que possible » ; sinon le jour et l'heure");
  });

  test("trois puces au plus, « Dès que possible » d'abord ; elles passent à la ligne (rien ne déborde à 360 px)", () => {
    for (const jour of ["2026-12-28T09:00:00Z", "2026-12-28T21:00:00Z", "2026-12-26T10:00:00Z"]) {
      const options = creneauxProposes(new Date(jour));
      assert.equal(options.length, 3, jour);
      assert.equal(options[0].code, "des-que-possible");
      const html = rendre(createElement(ChoixCreneau, { options, choisi: options[0].code, onChoisir: () => {} }));
      assert.equal(compter(html, 'aria-pressed="true"'), 1);
      assert.match(html, /^<div role="group" aria-label="Quand vous appeler \?" class="flex [^"]*flex-wrap/);
    }
  });

  test("« Choisir un autre moment » : une puce de plus ; ouverte, le jour puis le moment, un seul de chaque choisi", () => {
    const maintenant = new Date("2026-12-28T09:00:00Z");
    const options = creneauxProposes(maintenant);
    const jours = joursProposes(maintenant);
    const ferme = rendre(createElement(ChoixCreneau, { options, jours, choisi: options[0].code, onChoisir: () => {} }));
    assert.match(ferme, /aria-pressed="false"[^>]*>Choisir un autre moment</);
    assert.doesNotMatch(ferme, /Quel jour/);
    const ouvert = rendre(createElement(ChoixCreneau, { options, jours, choisi: jours[1].moments[2].code, onChoisir: () => {} }));
    assert.deepEqual([...ouvert.matchAll(/aria-pressed="true"[^>]*>([^<]+)</g)].map((m) => m[1]), ["Choisir un autre moment", "Demain", "Fin de journée"]);
  });

  test("les demandes gardent leur nom au CRM", () => {
    assert.equal(FORMULAIRE_RAPPEL, "coverswap.fr/rappel");
  });
});

describe("4. Découvrir", () => {
  test("quatre entrées : réalisations, matières, budget, déroulé ; le seul prix au mètre du site, avec sa note", () => {
    const html = rendre(createElement(Decouvrir, {}));
    assert.deepEqual([...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]), ["/realisations", "/matieres", "/comment-ca-marche#prix", "/comment-ca-marche"]);
    assert.ok(html.includes(PHRASE_ECHANTILLONS));
    assert.equal(REPERE_PRIX, "Dès 60 € le mètre*");
    assert.ok(html.includes(REPERE_PRIX) && html.includes(enHtml(NOTE_REPERE_PRIX)));
    assert.equal(NOTE_REPERE_PRIX, "* Selon les surfaces et les quantités. Le prix exact, c'est votre devis, gratuit.");
    assert.ok(html.includes(`${NB_REFERENCES} matières`));
    assert.ok(html.includes("4 étapes, 1 journée") && ETAPES_TRAVAIL.length === 4);
    assert.equal(boutons(html, "principal"), 0);
  });

  test("les matières sont de vrais échantillons du catalogue, jamais un aplat seul", () => {
    const html = rendre(createElement(Decouvrir, {}));
    for (const ref of ECHANTILLONS_DECOUVRIR) {
      assert.ok(matiereCartel(ref), ref);
      assert.ok(html.includes(`/api/site/echantillons/${ref}?l=320`), ref);
    }
  });

  test("la photo des réalisations : une vraie si elle existe, sinon « Ambiance » écrit dessus", () => {
    const ambiance = rendre(createElement(Decouvrir, {}));
    assert.ok(ambiance.includes(">Ambiance</span>") && !ambiance.includes(">Réalisation</span>"));
    const reelle = rendre(createElement(Decouvrir, { realisation: versEtudeReelle(publication({ id: "p", photoApres: "/a1" })) }));
    assert.ok(reelle.includes(">Réalisation</span>") && !reelle.includes(">Ambiance</span>") && reelle.includes("/a1?l=480"));
  });
});

describe("5. La preuve : un seul bandeau", () => {
  test("relecture des lots B et C : « Hêtre des années 2000 » (le nom de l'énoncé) et sa scène disent la même décennie", () => {
    const reglages = JSON.parse(lire("scripts/bibliotheque/reglages.json")) as { images: Record<string, { scene?: string }> };
    const hetre = Object.entries(reglages.images).filter(([nom]) => nom.startsWith("cuisine-l-hetre-"));
    assert.equal(hetre.length, 3, "l'avant et ses deux après");
    for (const [nom, r] of hetre) assert.match(r.scene ?? "", /^Cuisine en L des années 2000, /, nom);
    // Le fichier généré suit (src/lib/bibliotheque.test.ts vérifie qu'il est exactement la sortie du script).
    const donnees = lire("src/data/ambiances-serie-2.ts");
    assert.equal((donnees.match(/Cuisine en L des années 2000/g) ?? []).length, 3);
    assert.doesNotMatch(donnees, /Cuisine en L des années 1970/);
  });

  test("six avant / après nommés par ce que les gens ont chez eux, l'après au plus petit ΔE affiché", () => {
    assert.deepEqual(
      CUISINES_ACCUEIL.map((c) => [c.nom, c.apres]),
      [
        ["Pin orangé", "cuisine-maison-de-village-apres-couleur"],
        ["Merisier", "cuisine-merisier-apres-couleur"],
        ["Gris brillant", "cuisine-grise-brillante-apres-couleur"],
        ["Chêne doré", "cuisine-u-pavillon-apres-bois"],
        ["Blanc qui a jauni", "cuisine-blanche-jaunie-apres-bois"],
        ["Hêtre des années 2000", "cuisine-l-hetre-apres-couleur"],
      ]
    );
    const cuisines = cuisinesAccueil();
    assert.equal(cuisines.length, 6);
    for (const c of cuisines) {
      assert.equal(c.ratio, "1536 / 1024");
      assert.ok(c.preparees.avant.src.includes(c.ambiance.avant!), c.nom);
      assert.ok(c.altAvant?.endsWith("Image d'ambiance."), c.nom);
    }
    // Une même référence sur deux surfaces ne fait qu'un cartel.
    assert.deepEqual(cuisines.at(-1)!.matieres.map((m) => [m.surfaces, m.matiere.id]), [["Meubles bas et meubles hauts", "NE83"], ["Plan de travail", "NH38"]]);
  });

  test("sans réalisation publiée : pas de section vide ni de « bientôt » ; six ambiances, dites comme telles", () => {
    assert.deepEqual(realisationsAccueil([]), []);
    const html = rendre(createElement(Preuve, { reelles: [] }));
    assert.match(html, />La même cuisine, avant et après<\/h2>/);
    assert.ok(html.includes("Des images d&#x27;ambiance, pas des chantiers."));
    assert.doesNotMatch(html, /arrivent|en préparation|bientôt/i);
    assert.equal(compter(html, ">Ambiance</span>"), 6);
    assert.ok(!html.includes(">Réalisation</span>") && !html.includes(">Simulation<"));
    for (const c of cuisinesAccueil()) assert.ok(html.includes(`href="${lienInspiration(c.ambiance.id)}"`) && html.includes(`>${c.nom}</span>`), c.nom);
    // Chaque vue dit de quel côté est l'avant.
    assert.equal(compter(html, ">Avant</span>"), 6);
    assert.equal(compter(html, ">Après</span>"), 6);
    assert.equal(compter(html, '"@type":"ImageObject"'), 6);
    assert.equal(boutons(html, "principal"), 0);
    assert.equal(boutons(html, "clair"), 1);
    assert.match(html, /href="\/inspirations"/);
    assert.ok(!html.includes('href="/realisations"'), "pas de lien vers /realisations tant qu'elle n'a rien à montrer");
    assert.ok(!html.includes('fetchPriority="high"') && !/loading="eager"/.test(html), "une seule image prioritaire par page : l'ouverture");
  });

  test("avec des réalisations publiées : elles d'abord (3 au plus, avec leur photo après), puis les ambiances", () => {
    const pubs = [
      publication({ id: "sans-photo" }),
      publication({ id: "p1", photoApres: "/a1", photoAvant: "/b1", ville: "Mauguio" }),
      publication({ id: "p2", photoApres: "/a2" }),
      publication({ id: "avis", type: "AVIS", photoApres: "/a3" }),
      publication({ id: "p3", photoApres: "/a4" }),
      publication({ id: "p4", photoApres: "/a5" }),
    ];
    const reelles = realisationsAccueil(pubs);
    assert.deepEqual(reelles.map((e) => e.id), ["p1", "p2", "p3"]);
    // La réalisation de l'ouverture n'est pas répétée.
    assert.deepEqual(realisationsAccueil(pubs, "p1").map((e) => e.id), ["p2", "p3", "p4"]);
    assert.match(lire("src/app/page.tsx"), /realisationsAccueil\(realisations, ouverture\?\.idPublication\)/);
    const html = rendre(createElement(Preuve, { reelles }));
    assert.match(html, />Nos réalisations<\/h2>/);
    assert.equal(compter(html, ">Réalisation</span>"), 3);
    assert.equal(compter(html, ">Ambiance</span>"), 6);
    assert.ok(html.lastIndexOf(">Réalisation</span>") < html.indexOf(">Ambiance</span>"), "les vraies avant les ambiances");
    assert.equal(compter(html, ">Avant</span>"), 7, "sans photo avant : la photo après seule, sans étiquette de côté");
    assert.match(html, /srcSet="\/a1\?l=480 480w, \/a1\?l=960 960w, \/a1\?l=1600 1600w"/, "WebP réduits par le CRM");
    assert.match(html, /href="\/realisations"/);
    // La seule réalisation est à l'ouverture : le titre ne promet pas de chantiers, le lien mène quand même à eux.
    const seule = rendre(createElement(Preuve, { reelles: [], ouvertureReelle: true }));
    assert.ok(seule.includes(">La même cuisine, avant et après</h2>") && seule.includes('href="/realisations"'));
  });

  test("prix et durée d'une réalisation : publiés ; sans prix publié, aucun (relecture des lots B et C), la durée habituelle selon le type de projet, rien pour un local pro", () => {
    const etude = (p: Partial<Publication>) => versEtudeReelle(publication({ id: "e", photoApres: "/a", ...p }));
    assert.equal(lignePrixDuree(etude({ prix: 2400, duree: "2 jours" })), `${euros(2400)} · 2 jours`);
    assert.equal(lignePrixDuree(etude({ prix: 2400 })), `${euros(2400)} · pose en ${DUREE_POSE_TEXTE} en général`);
    assert.equal(lignePrixDuree(etude({ typeProjet: "SDB" })), `Pose en ${DUREE_POSE_TEXTE} en général`, "le CRM met la salle de bain « Sur devis » : aucune fourchette inventée");
    assert.equal(lignePrixDuree(etude({ typeProjet: "MEUBLES" })), null, "aucune durée habituelle annoncée pour un meuble, aucun prix habituel");
    assert.equal(lignePrixDuree(etude({ typeProjet: "MEUBLES", prix: 480 })), euros(480));
    for (const typeProjet of ["PRO", "AUTRE", null]) assert.equal(lignePrixDuree(etude({ typeProjet })), null, String(typeProjet));
    for (const prix of [0, -5, Number.NaN]) assert.equal(etude({ prix }).prix, null);
  });

  test("une seule carte de réalisation, un seul <picture>", () => {
    assert.match(lire("src/app/realisations/page.tsx"), /<CarteRealisation key=\{p\.id\} etude=\{versEtudeReelle\(p\)\} avecTexte tailles=\{TAILLES_CARTE\} \/>/);
    for (const f of ["simulation/AvantApres", "simulation/Photo", "accueil/Ouverture", "accueil/Preuve", "accueil/Decouvrir"]) assert.ok(!/<source /.test(lire(`src/components/${f}.tsx`)), `${f} : ImagePreparee`);
  });
});

describe("les avis Google (dans la preuve)", () => {
  test("blocAvis rend null sans note ET nombre valides", () => {
    for (const donnees of [null, undefined, "4,9", [], { disponible: false }, { note: 4.9 }, { nombre: 12 }, { note: 0, nombre: 3 }, { note: 5.2, nombre: 3 }, { note: 4.9, nombre: 0 }, { note: 4.9, nombre: 2.5 }, { note: "4.9", nombre: "12" }, { note: Number.NaN, nombre: 12 }]) {
      assert.equal(blocAvis(donnees), null, JSON.stringify(donnees));
    }
  });

  test("avec une note et un nombre : le bloc, trois extraits valides au plus", () => {
    const bloc = blocAvis({
      disponible: true,
      note: 4.9,
      nombre: 23,
      avis: [
        { auteur: "Camille R.", note: 5, texte: "Cuisine méconnaissable.", date: "2026-08-12T09:00:00.000Z" },
        { auteur: "", note: 5, texte: "Sans auteur" },
        { auteur: "Paul", texte: "Sans note ni date" },
        { auteur: "Inès M.", note: 7, texte: "Note hors bornes gardée sans note", date: "pas une date" },
        { auteur: "Quatrième", texte: "Au-delà de trois" },
      ],
    });
    assert.ok(bloc);
    assert.deepEqual([bloc.note, bloc.nombre, bloc.avis.length], [4.9, 23, 3]);
    assert.deepEqual(bloc.avis.map((a) => a.auteur), ["Camille R.", "Paul", "Inès M."]);
    assert.deepEqual([bloc.avis[2].note, bloc.avis[2].date], [null, null]);
    assert.equal(formaterNote(4.9), "4,9");
    const liens = blocAvis({ note: 5, nombre: 1, avis: [{ auteur: "A", texte: "T", lienAuteur: "javascript:alert(1)", photoAuteur: "http://lh3.googleusercontent.com/a", lienAvis: "https://www.google.com/maps/reviews/1" }] });
    assert.deepEqual([liens?.avis[0].lienAuteur, liens?.avis[0].photoAuteur, liens?.avis[0].lienAvis], [null, null, "https://www.google.com/maps/reviews/1"]);
    assert.equal(lienHttps("data:text/html,x"), null);
  });

  test("sans avis lu chez Google : rien, ni titre ni note", () => {
    assert.doesNotMatch(rendre(createElement(Preuve, { reelles: [], avis: null })), /Google|sur 5/);
    assert.ok(rendre(createElement(Preuve, { reelles: [], avis: { note: 4.9, nombre: 3, avis: [] } })).includes("4,9 sur 5 sur Google"));
  });

  test("avec avis : la note, le nombre exact, les extraits avec leur mois et l'attribution exigée par Google", () => {
    const extrait = {
      auteur: "Camille Rousselet",
      lienAuteur: "https://www.google.com/maps/contrib/essai-1/reviews",
      photoAuteur: "https://lh3.googleusercontent.com/a/essai-1=s128",
      lienAvis: "https://www.google.com/maps/reviews/data=essai-1",
      note: 5,
      texte: "Parfait.",
      date: "2026-08-12T09:00:00.000Z",
    };
    const html = rendre(createElement(AvisGoogle, { avis: { note: 4.9, nombre: 1234, avis: [extrait] } }));
    assert.ok(html.includes(">4,9 sur 5 sur Google</h3>"));
    assert.ok(html.includes(`D&#x27;après ${(1234).toLocaleString("fr-FR")} avis Google.`));
    assert.match(html, /<a href="https:\/\/www\.google\.com\/maps\/contrib\/essai-1\/reviews" target="_blank" rel="noopener noreferrer"[^>]*>Camille Rousselet<\/a> · 5 sur 5 · août 2026/);
    assert.match(html, /<img src="https:\/\/lh3\.googleusercontent\.com\/a\/essai-1=s128" alt="" width="32" height="32" loading="lazy"/);
    assert.match(html, /<a href="https:\/\/www\.google\.com\/maps\/reviews\/data=essai-1" target="_blank" rel="noopener noreferrer" aria-label="Voir l&#x27;avis de Camille Rousselet sur Google Maps"[^>]*>Voir l&#x27;avis<\/a>/);
    assert.match(html, /<span class="font-google text-\[14px\] font-normal whitespace-nowrap text-google">Google Maps<\/span>/);
    assert.ok(html.includes(ORDRE_AVIS.replaceAll("'", "&#x27;")));
    assert.match(lire("src/app/globals.css"), /--color-google: #5e5e5e;/);
    assert.match(lire("src/app/globals.css"), /--font-google: Roboto, sans-serif;/);
    const nu = rendre(createElement(AvisGoogle, { avis: { note: 4.9, nombre: 3, avis: [{ ...extrait, lienAuteur: null, photoAuteur: null, lienAvis: null }] } }));
    assert.ok(!/<img|<a href="https:\/\/www\.google/.test(nu));
    assert.ok(nu.includes(">Camille Rousselet</span> · 5 sur 5"));
    const sansExtrait = rendre(createElement(AvisGoogle, { avis: { note: 4.9, nombre: 3, avis: [] } }));
    assert.ok(sansExtrait.includes(">Google Maps</span>") && !sansExtrait.includes("pertinents"));
  });
});

describe("6 et 7. Trois questions, puis le dernier appel", () => {
  test("trois questions de la FAQ, telles quelles, un seul FAQPage, et le lien vers toutes", () => {
    assert.equal(QUESTIONS_ACCUEIL.length, 3);
    for (const q of QUESTIONS_ACCUEIL) assert.ok(FAQ_GENERALE.includes(q), q.q);
    const html = rendre(createElement(QuestionsAccueil));
    assert.equal(compter(html, '"@type":"FAQPage"'), 1);
    assert.equal(compter(html, "<details"), 3);
    assert.match(html, /href="\/comment-ca-marche#faq"[^>]*>Toutes les questions<\/a>/);
    const avecFaq = SOURCES_ACCUEIL.filter((f) => /FAQSchema/.test(lire(f)));
    assert.deepEqual(avecFaq, ["src/components/accueil/QuestionsAccueil.tsx"]);
  });

  test("le covering n'est expliqué qu'une fois sur l'accueil : dans la première question, ouverte", () => {
    assert.ok(QUESTIONS_ACCUEIL[0].a.startsWith("Un film vinyle texturé"));
    assert.match(rendre(createElement(QuestionsAccueil)), /<details open=""[^>]*><summary[^>]*>Qu&#x27;est-ce que le covering adhésif \?/);
    assert.deepEqual(SOURCES_ACCUEIL.filter((f) => /film adhésif|c'est un film/i.test(lire(f))), []);
  });

  test("le dernier appel, en encre : « Simuler ma cuisine » en principal, « Être rappelé » et WhatsApp sur l'encre, les zones", () => {
    const html = rendre(createElement(DernierAppel));
    assert.match(html, /^<section id="dernier-appel"[^>]*class="ton-encre bg-encre text-fond/);
    assert.equal(TITRE_DERNIER_APPEL, "Votre cuisine, transformée en une journée.");
    assert.ok(html.includes(`>${TITRE_DERNIER_APPEL}</h2>`));
    assert.equal(boutons(html, "principal"), 1);
    assert.equal(boutons(html, "sur-encre"), 2);
    assert.equal(boutons(html, "clair"), 0);
    assert.match(html, /href="\/simulateur\?projet=cuisine&amp;depuis=accueil-final"[^>]*>Simuler ma cuisine<\/a>/);
    assert.match(html, /<a [^>]*href="\/zones"/);
    assert.ok(html.indexOf(">Être rappelé</button>") > 0 && html.indexOf("Écrire sur WhatsApp") > 0);
  });

  test("WhatsApp : message court prérempli sans donnée personnelle, clic compté (WHATSAPP_CLIQUE, vers le CRM seulement)", () => {
    assert.equal(MESSAGE_WHATSAPP_DEVIS, "Bonjour, je souhaite un devis pour ma cuisine.");
    assert.equal(lienWhatsApp(), "https://wa.me/33670352869?text=Bonjour%2C%20je%20souhaite%20un%20devis%20pour%20ma%20cuisine.");
    const html = rendre(createElement(BoutonWhatsApp, { depuis: "accueil-final" }));
    assert.ok(html.includes(`href="${lienWhatsApp().replaceAll("&", "&amp;")}"`));
    assert.match(html, /target="_blank"/);
    assert.match(html, /rel="noopener noreferrer"/);
    assert.doesNotMatch(lire("src/lib/evenements-site.ts"), /dataLayer|VERS_DATALAYER|@\/lib\/analytics/);
    assert.match(lire("src/components/accueil/BoutonWhatsApp.tsx"), /envoyerEvenement\("WHATSAPP_CLIQUE", \{ depuis \}\)/);
  });

  test("WhatsApp en clair, en sur-encre posé sur l'encre ; jamais rouge", () => {
    assert.ok(rendre(createElement(BoutonWhatsApp, { depuis: "accueil-final" })).includes(`class="${classesBouton("clair")}"`));
    const surEncre = rendre(createElement(BoutonWhatsApp, { depuis: "accueil-final", variante: "sur-encre" }));
    assert.ok(surEncre.includes(`class="${classesBouton("sur-encre")}"`));
    assert.doesNotMatch(surEncre, /accent/);
  });

  test("aucun prix, aucune note écrite dans les sources de l'accueil : tout vient d'offre-legere.ts ou de Google", () => {
    for (const f of SOURCES_ACCUEIL) {
      assert.ok(!/\d+\s?€/.test(lire(f)), `${f} : un montant écrit`);
      assert.ok(!/\b[0-4][,.]\d sur 5|\b\d+ avis\b/.test(lire(f)), `${f} : une note écrite`);
    }
    assert.match(lire("src/lib/avis-google.ts"), /\/api\/site\/avis-google`, \{ next: \{ revalidate: 3600 \} \}/);
  });
});

describe("les quatre étapes (/comment-ca-marche)", () => {
  test("quatre étapes numérotées dans leur titre, chacune avec sa photo étiquetée ; la finition de près et l'interlocuteur unique ; pas de bouton de plus", () => {
    assert.deepEqual(ETAPES_TRAVAIL.map((e) => [e.image, e.etiquette]), [["etape-photo", "Ambiance"], ["etape-simulation", "Simulation"], ["echantillons-table", "Ambiance"], ["pose-mains", "Ambiance"]]);
    // Relecture des lots B et C : la capture du simulateur montrait une fourchette de prix écrite dans l'image, qui
    // contredisait les tarifs du CRM ; elle est recadrée en local (sharp, sans génération) sur le curseur avant / après
    // seul. Le manifeste suit (`npm run images`) : 538 × 359, au rapport 3 / 2 du cadre, plus jamais l'écran entier.
    const capture = MANIFESTE_IMAGES["etape-simulation"];
    assert.deepEqual([capture.largeur, capture.hauteur, capture.largeurs], [538, 359, [480, 538]]);
    assert.ok(Math.abs(capture.largeur / capture.hauteur - 3 / 2) < 0.01);
    assert.equal(capture.empreinte, "73d354f50b42", "l'original recadré, commité dans public/images/sources");
    assert.deepEqual(ETAPES_TRAVAIL.map((e) => e.titre), ["Votre photo", "La simulation", "Les échantillons chez vous", `La pose en ${DUREE_POSE_TEXTE}`]);
    const html = rendre(createElement(CommentOnTravaille, { id: "etapes", titre: "De la photo à la pose" }));
    assert.equal(compter(html, "<li"), 4);
    ETAPES_TRAVAIL.forEach((e, i) => assert.match(html, new RegExp(`<h3 class="titre-3[^"]*">${i + 1}<!-- -->\\. <!-- -->${e.titre}</h3>|<h3 class="titre-3[^"]*">${i + 1}\\. ${e.titre}</h3>`), e.titre));
    assert.equal(compter(html, "<picture>"), 5, "quatre étapes et la preuve de finition");
    assert.ok(html.includes("/images/prep/detail-chant-"));
    // Images décoratives (le texte de l'étape dit tout) : leur étiquette n'est pas lue seule.
    assert.equal(compter(html, 'alt=""'), 5);
    assert.equal(compter(html, ">Simulation</span>"), 1, "la capture du simulateur, seule");
    assert.equal(compter(html, ">Ambiance</span>"), 4, "les quatre photos");
    // Site 4.0 (lot 6) : le démontage, la poussière et le devis sont dits une fois ailleurs sur la page ; l'action est à
    // l'ouverture, au dernier appel et dans la barre du bas.
    assert.ok(html.includes("La même personne de la simulation à la pose, et après."));
    assert.equal(boutons(html, "principal"), 0);
  });
});

describe("les matières vedettes et l'adresse d'une matière", () => {
  test("8 références réelles du catalogue, une par famille d'usage", () => {
    assert.equal(MATIERES_VEDETTES.length, 8);
    assert.equal(new Set(MATIERES_VEDETTES.map((v) => v.famille)).size, 8, "familles distinctes");
    assert.deepEqual([...new Set(MATIERES_VEDETTES.map((v) => v.famille))].sort(), ["beton", "blanc-mat", "bois-clair", "bois-fonce", "couleur", "marbre", "metal", "noir-mat"]);
    const catalogue = new Map(CATALOGUE.map((r) => [r.id, r]));
    for (const v of MATIERES_VEDETTES) {
      assert.ok(catalogue.has(v.ref), `${v.ref} absente du catalogue`);
      assert.equal(catalogue.get(v.ref)?.famille, v.familleCatalogue, v.ref);
    }
    assert.equal(matieresVedettes().length, 8);
    assert.deepEqual(matieresVedettes([{ id: "K1", nom: "Ultra Black", famille: "couleur" }]).map((v) => v.nom), ["Ultra Black"], "une référence disparue n'est pas montrée");
    assert.deepEqual(matiereCartel("RM20"), { id: "RM20", nom: "Sage", famille: "couleur", finition: "Mat", hex: "#616A57" });
    assert.equal(matiereCartel("ZZZ999"), null);
  });

  test("la destination : la fiche de la matière (lot D4) ; la page Matières relit toujours ?ref=, ouvre la matière et filtre sa famille", () => {
    for (const v of MATIERES_VEDETTES) {
      // Site 3.0, lot D4 : l'échantillon mène à la fiche, sous la famille du catalogue, et la fiche existe.
      assert.equal(lienMatiere(v.ref), `/matieres/${v.familleCatalogue}/${v.ref}`, v.ref);
      assert.equal(ficheDe(v.familleCatalogue, v.ref)?.id, v.ref, v.ref);
      // L'ancienne adresse reste servie : le présentoir l'ouvre toujours.
      const ref = new URLSearchParams(`ref=${v.ref}`).get("ref");
      assert.equal(referenceDeLAdresse(ref, CATALOGUE)?.id, v.ref, v.ref);
      assert.equal(referenceDeLAdresse(ref, CATALOGUE)?.famille, v.familleCatalogue, v.ref);
    }
    assert.equal(lienMatiere("ZZZ999"), "/matieres?ref=ZZZ999", "une référence hors catalogue garde l'ancienne adresse");
    for (const inconnue of [null, undefined, "", "  ", "ZZZ999"]) assert.equal(referenceDeLAdresse(inconnue, CATALOGUE), null, String(inconnue));
    const client = lire("src/app/matieres/_components/Matieres.tsx");
    assert.match(client, /const rechercheAdresse = useSyncExternalStore\(ecouterAdresse, rechercheDeLAdresse, rechercheServeur\);/);
    assert.match(client, /const adresse = lireAdresseMatieres\(rechercheAdresse, catalogue\);/);
    assert.match(client, /setAgrandie\(adresse\.ouverte\)/);
    assert.match(lire("src/lib/matieres.ts"), /referenceDeLAdresse\(parametres\.get\("ref"\), catalogue\)/);
  });
});
