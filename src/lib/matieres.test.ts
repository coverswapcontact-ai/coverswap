import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { CATALOGUE } from "@/lib/catalogue";
import { classesBouton } from "@/components/simulation/Bouton";
import { garderLeFocus } from "@/components/simulation/PleinEcran";
import { ListeTeintes } from "@/components/simulation/ElementsCatalogue";
import { COLONNES_TEINTES, GRILLE_TEINTES, SqueletteTeintes, SqueletteTuiles } from "@/components/simulation/Squelette";
import { texteCartel } from "./cartel";
import { FAMILLES } from "./familles-matieres";
import { catalogueEnMemoireSiCharge, chargerCatalogue, choixFamilles, etatListeMatieres, filtrerMatieres, lienEssayer, lireAdresseMatieres, messageAucuneMatiere, type Matiere } from "./matieres";
import { NB_REFERENCES } from "./offre";
import { clarteDe, FAMILLES_TEINTES, PREMIER_LOT, premieresTeintes, rangerTeintes, TITRE_CHOISIES } from "./simulateur/teintes-proposees";

/**
 * Mission 16 (partie 5) — la page Matières : ce que l'adresse demande (`?famille=`, `?ref=`), le filtre (famille,
 * favoris, recherche en français), les familles et leurs nombres, « Essayer sur ma photo » → `/simulateur?ref=`, le
 * premier lot rendu par le serveur (référencement) et le catalogue partagé avec la feuille du simulateur.
 */

const SRC = join(process.cwd(), "src");
/** Fins de ligne ramenées à LF : sous Windows (`core.autocrlf`), un fichier repris par git revient en CRLF. */
const lire = (chemin: string) => readFileSync(join(SRC, chemin), "utf8").replace(/\r\n/g, "\n");
const compter = (texte: string, motif: string) => texte.split(motif).length - 1;
/** Un routeur factice : la page (liens posés dans le plein écran) lit le routeur de Next ; rien ne navigue ici. */
const ROUTEUR = { back() {}, forward() {}, refresh() {}, hmrRefresh() {}, push() {}, replace() {}, prefetch() {} };
const avecRouteur = (element: Parameters<typeof renderToStaticMarkup>[0]) => createElement(AppRouterContext.Provider, { value: ROUTEUR as never }, element);

describe("l'adresse de la page Matières", () => {
  test("?ref inconnu → rien d'ouvert ; famille inconnue → « Tout »", () => {
    for (const recherche of ["?ref=ZZZ999", "?ref=", "?ref=%20%20", "?ref=constructor", "", "?autre=1"]) {
      const lu = lireAdresseMatieres(recherche, CATALOGUE);
      assert.equal(lu.ouverte, null, recherche);
      assert.equal(lu.famille, "tout", recherche);
    }
    for (const recherche of ["?famille=inconnue", "?famille=", "?famille=constructor", "?famille=toString", "?famille=BOIS"]) assert.equal(lireAdresseMatieres(recherche, CATALOGUE).famille, "tout", recherche);
  });

  test("?ref connu → la matière s'ouvre et sa famille filtre ; ?famille explicite passe avant", () => {
    const k1 = lireAdresseMatieres("?ref=K1", CATALOGUE);
    assert.equal(k1.ouverte?.id, "K1");
    assert.equal(k1.famille, "couleur");
    assert.equal(lireAdresseMatieres("?famille=bois", CATALOGUE).famille, "bois");
    const deux = lireAdresseMatieres("?famille=bois&ref=K1", CATALOGUE);
    assert.deepEqual([deux.famille, deux.ouverte?.id], ["bois", "K1"]);
    // Avant le catalogue : rien d'ouvert (la page relit l'adresse quand il arrive), la famille explicite s'applique.
    assert.deepEqual(lireAdresseMatieres("?famille=pierre&ref=K1", null), { famille: "pierre", ouverte: null });
  });

  test("« Essayer sur ma photo » → le simulateur, la matière présélectionnée (encodée) ; `depuis` seulement s'il est donné", () => {
    assert.equal(lienEssayer("K1"), "/simulateur?ref=K1");
    assert.equal(lienEssayer("A B&C"), "/simulateur?ref=A%20B%26C");
    assert.equal(lienEssayer("NF13", "matieres"), "/simulateur?ref=NF13&depuis=matieres");
  });
});

describe("filtre et familles", () => {
  test("familles : « Tout » puis celles du simulateur, comptées dans les données", () => {
    const choix = choixFamilles(CATALOGUE);
    assert.deepEqual(choix.map((c) => c.id), ["tout", ...FAMILLES.map((f) => f.id)]);
    assert.equal(choix[0].nombre, NB_REFERENCES);
    assert.equal(choix.slice(1).reduce((n, c) => n + c.nombre, 0), NB_REFERENCES, "chaque référence a sa famille");
    assert.equal(choix.find((c) => c.id === "bois")?.nombre, CATALOGUE.filter((m) => m.famille === "bois").length);
  });

  test("famille, favoris, recherche en français ; l'ordre du catalogue est gardé", () => {
    assert.equal(filtrerMatieres(CATALOGUE, { filtre: "tout" }).length, NB_REFERENCES);
    assert.ok(filtrerMatieres(CATALOGUE, { filtre: "pierre" }).every((m) => m.famille === "pierre"));
    assert.deepEqual(filtrerMatieres(CATALOGUE, { filtre: "favoris", favoris: ["K1", "NF27"] }).map((m) => m.id).sort(), ["K1", "NF27"]);
    assert.deepEqual(filtrerMatieres(CATALOGUE, { filtre: "favoris", favoris: [] }), []);
    const noyer = filtrerMatieres(CATALOGUE, { filtre: "tout", recherche: "noyer" });
    assert.ok(noyer.length > 0 && noyer.every((m) => /walnut|noyer/i.test(`${m.nom} ${m.tags.join(" ")}`)));
    assert.ok(filtrerMatieres(CATALOGUE, { filtre: "couleur", recherche: "noir mat" }).some((m) => m.id === "K1"));
    assert.deepEqual(filtrerMatieres(CATALOGUE, { filtre: "bois", recherche: "   " }), filtrerMatieres(CATALOGUE, { filtre: "bois" }));
    const ids = filtrerMatieres(CATALOGUE, { filtre: "tout" }).map((m) => m.id);
    assert.deepEqual(ids, CATALOGUE.map((m) => m.id));
  });

  test("clair, moyen, foncé : la clarté mesurée, combinée à la famille et à la recherche ; l'ordre du catalogue est gardé", () => {
    const boisClairs = filtrerMatieres(CATALOGUE, { filtre: "bois", clarte: "clair" });
    assert.ok(boisClairs.length > 0 && boisClairs.every((m) => m.famille === "bois" && clarteDe(m.hex) === "clair"));
    assert.deepEqual(boisClairs.map((m) => m.id), CATALOGUE.map((m) => m.id).filter((id) => boisClairs.some((m) => m.id === id)));
    const parClarte = (["clair", "moyen", "fonce"] as const).map((clarte) => filtrerMatieres(CATALOGUE, { filtre: "tout", clarte }).length);
    assert.equal(parClarte.reduce((a, b) => a + b, 0), NB_REFERENCES, "chaque référence est dans une case");
    const chenesFonces = filtrerMatieres(CATALOGUE, { filtre: "tout", recherche: "chêne", clarte: "fonce" });
    assert.ok(chenesFonces.length > 0 && chenesFonces.every((m) => clarteDe(m.hex) === "fonce"));
    assert.deepEqual(filtrerMatieres(CATALOGUE, { filtre: "bois", clarte: null }), filtrerMatieres(CATALOGUE, { filtre: "bois" }));
  });

  test("site 4.0, lot 5 — les mots qu'on tape en français trouvent, au singulier comme au pluriel ; un mot précis reste précis", () => {
    const nombre = (recherche: string) => filtrerMatieres(CATALOGUE, { filtre: "tout", recherche }).length;
    assert.equal(nombre("unis"), 111, "le mot de la puce");
    assert.equal(nombre("pierres"), CATALOGUE.filter((m) => m.famille === "pierre" || /slate/i.test(m.nom)).length);
    assert.equal(nombre("pailletées"), 13, "la finition");
    assert.equal(nombre("texturée"), CATALOGUE.filter((m) => m.relief === "Texturé").length);
    assert.equal(nombre("terre cuite"), 2, "Terracotta, et Baked Clay sous son nom d'avant (Terracotta Stucco)");
    assert.equal(nombre("chênes"), nombre("chêne"));
    assert.ok(filtrerMatieres(CATALOGUE, { filtre: "tout", recherche: "bois clair" }).every((m) => m.famille === "bois"));
    // Les vraies références vertes, y compris celles que leur nom ne dit pas.
    const verts = filtrerMatieres(CATALOGUE, { filtre: "tout", recherche: "vert" }).map((m) => m.nom);
    for (const nom of ["Deep Green", "Sage", "Mint", "Agave"]) assert.ok(verts.includes(nom), nom);
    // « marbre » ne ramène pas toutes les pierres, ni « taupe » tous les beiges.
    assert.ok(nombre("marbre") <= 20 && nombre("taupe") < 10);
    // Décembre 2026 : le nom d'avant, la version, les matières naturelles ; une référence arrêtée ne sort jamais.
    const premier = (recherche: string) => filtrerMatieres(CATALOGUE, { filtre: "tout", recherche }).map((m) => m.id);
    assert.deepEqual(premier("sage green"), ["RM20"]);
    assert.deepEqual([nombre("renforcée"), nombre("sans pvc"), nombre("liège"), nombre("mousse")], [12, 15, 12, 2]);
    assert.ok(!premier("pale oak").includes("AG13") && nombre("AG13") === 0);
  });

  test("le catalogue est chargé une fois, partagé avec la feuille du simulateur", async () => {
    const premier = await chargerCatalogue();
    assert.equal(premier.length, NB_REFERENCES);
    assert.equal(await chargerCatalogue(), premier, "même copie en mémoire");
    assert.equal(catalogueEnMemoireSiCharge(), premier);
    const feuille = lire("components/simulation/FeuilleCatalogue.tsx");
    assert.match(feuille, /from "@\/lib\/matieres"/);
    assert.doesNotMatch(feuille, /import\("@\/data\/revetements\.json"\)/, "un seul chargement du catalogue");
  });
});

describe("la liste : premier lot, attente, échec, comptes", () => {
  const PREMIERES = CATALOGUE.slice(0, PREMIER_LOT);
  const base = { probleme: false, filtre: "tout", recherche: "", premieres: PREMIERES, familles: choixFamilles(CATALOGUE), limite: PREMIER_LOT };

  test("avant le catalogue : le premier lot pour « Tout », compté au total ; une famille attend (squelette)", () => {
    const tout = etatListeMatieres({ ...base, filtrees: null });
    assert.deepEqual([tout.visibles.length, tout.attend, tout.echec, tout.reste], [PREMIER_LOT, false, false, NB_REFERENCES - PREMIER_LOT]);
    assert.equal(tout.message, `${NB_REFERENCES} matières`);
    const bois = etatListeMatieres({ ...base, filtre: "bois", filtrees: null });
    assert.deepEqual([bois.visibles.length, bois.attend], [0, true]);
  });

  test("catalogue en échec sur « Tout » : le message même avec le premier lot visible, les matières affichées comptées, pas de « Voir plus »", () => {
    const tout = etatListeMatieres({ ...base, probleme: true, filtrees: null });
    assert.equal(tout.visibles.length, PREMIER_LOT);
    assert.deepEqual([tout.echec, tout.attend, tout.reste], [true, false, 0]);
    assert.equal(tout.message, `Le reste du catalogue ne s'est pas chargé (${PREMIER_LOT} matières affichées). Vérifiez votre réseau, puis rechargez la page.`);
    assert.ok(!tout.message.includes(String(NB_REFERENCES)), "jamais le total du catalogue");
    const bois = etatListeMatieres({ ...base, probleme: true, filtre: "bois", filtrees: null });
    assert.deepEqual([bois.visibles.length, bois.attend, bois.reste], [0, false, 0]);
    assert.equal(bois.message, "Le catalogue ne s'est pas chargé. Vérifiez votre réseau, puis rechargez la page.");
  });

  test("une page de famille : son premier lot tout de suite, compté au nombre de la famille, sans la nommer", () => {
    const bois = etatListeMatieres({ ...base, depart: "bois", filtre: "bois", filtrees: null });
    assert.deepEqual([bois.visibles.length, bois.attend, bois.reste, bois.message], [PREMIER_LOT, false, 182 - PREMIER_LOT, "182 matières"]);
  });

  test("clair, moyen ou foncé avant le catalogue attend (squelette) ; sans résultat, il dit d'enlever un filtre ; le compte le dit", () => {
    const clair = etatListeMatieres({ ...base, filtrees: null, clarte: "clair" });
    assert.deepEqual([clair.visibles.length, clair.attend], [0, true]);
    assert.equal(etatListeMatieres({ ...base, filtrees: [], clarte: "clair" }).message, "Aucune teinte pour ce choix : enlevez un filtre.");
    assert.equal(messageAucuneMatiere("favoris", "", "matière", "clair"), messageAucuneMatiere("tout", "zzz", "matière", "clair"), "la clarté passe avant le reste");
    const boisFonces = filtrerMatieres(CATALOGUE, { filtre: "bois", clarte: "fonce", recherche: "chêne" });
    assert.equal(etatListeMatieres({ ...base, filtre: "bois", recherche: "chêne", clarte: "fonce", filtrees: boisFonces }).message, `${boisFonces.length} matières dans «\u00a0Bois\u00a0» pour «\u00a0chêne\u00a0», en foncé`);
  });

  test("catalogue arrivé : compte filtré, « Voir plus », listes vides (mêmes règles que la feuille du simulateur)", () => {
    const bois = filtrerMatieres(CATALOGUE, { filtre: "bois" });
    const etat = etatListeMatieres({ ...base, filtre: "bois", filtrees: bois });
    assert.equal(etat.message, `${bois.length} matières dans «\u00a0Bois\u00a0»`);
    assert.equal(etatListeMatieres({ ...base, filtre: "couleur", filtrees: filtrerMatieres(CATALOGUE, { filtre: "couleur" }) }).message, "111 matières dans «\u00a0Unis\u00a0»", "le mot de la puce");
    assert.equal(etat.reste, Math.max(0, bois.length - PREMIER_LOT));
    assert.equal(etatListeMatieres({ ...base, filtre: "favoris", filtrees: [] }).message, messageAucuneMatiere("favoris", ""));
    assert.match(messageAucuneMatiere("favoris", ""), /d'une matière pour la garder/);
    assert.match(messageAucuneMatiere("favoris", "", "échantillon"), /d'un échantillon pour le garder/);
    assert.match(etatListeMatieres({ ...base, recherche: "zzz", filtrees: [] }).message, /^Aucune matière ne correspond/);
    assert.equal(messageAucuneMatiere("bois", "marbre"), "Rien dans cette famille pour «\u00a0marbre\u00a0».", "« marbre » n'est pas proposé à qui vient de le chercher");
    // La feuille du simulateur lit les mêmes règles et les mêmes pièces : filtre, message, cœur, champ (rien de recopié).
    const feuille = lire("components/simulation/FeuilleCatalogue.tsx");
    assert.match(feuille, /filtrerMatieres\(catalogue \?\? \[\], \{ filtre, recherche, favoris \}\)/);
    assert.match(feuille, /messageAucuneMatiere\(filtre, recherche, "échantillon"\)/);
    assert.doesNotMatch(feuille, /correspondRecherche|IconeCoeur taille=\{18\}|const CHAMP =/);
    const partages = lire("components/simulation/ElementsCatalogue.tsx");
    for (const source of [feuille, partages]) assert.match(source, /<BoutonFavori /);
    // Site 4.0 (lot 5) : « Tout voir » du simulateur et les pages Matières sont faits des mêmes pièces, assemblées ici et là.
    for (const page of ["app/matieres/_components/Matieres.tsx", "app/simulateur/_components/FeuilleTeintes.tsx"]) {
      const source = lire(page);
      for (const piece of ["RechercheTeinte", "PucesFamilles", "ChoixClarte", "ListeTeintes"]) assert.ok(source.includes(`<${piece}`), `${page} : ${piece}`);
      assert.doesNotMatch(source, /<input|VignetteEchantillon|classesPuce|Pas encore de favori/, page);
    }
  });
});

describe("la page rendue", () => {
  test("le serveur rend le titre, l'intro et le premier lot en grands carrés (vignettes du CRM), nos choix d'abord", async () => {
    const { default: PageMatieres, metadata } = await import("@/app/matieres/page");
    const html = renderToStaticMarkup(avecRouteur(createElement(PageMatieres))).replace(/&#x27;/g, "'");
    assert.match(html, /<h1 class="titre-1 text-encre">Choisissez votre matière<\/h1>/);
    // L'intro tient en deux lignes à 390 px (environ 42 caractères par ligne en 17 px sur 350 px).
    const intro = html.match(/<p class="texte mt-3 max-w-2xl text-encre-2[^"]*">([^<]*)<\/p>/);
    assert.ok(intro && intro[1].length <= 84 && intro[1].startsWith(`${NB_REFERENCES} références Cover Styl'`), intro?.[1]);

    // Les deux listes : nos choix, puis le nuancier ; ensemble, le premier lot.
    const { choisies, autres } = rangerTeintes(CATALOGUE, null);
    const premieres = premieresTeintes(CATALOGUE, null);
    assert.deepEqual(premieres, [...choisies, ...autres].slice(0, PREMIER_LOT));
    assert.ok(html.includes(`<h2 class="intertitre mb-3">${TITRE_CHOISIES}</h2>`) && html.includes(">Toutes les autres</h2>"));
    const debut = html.indexOf(`<ul aria-label="${TITRE_CHOISIES}" class="${GRILLE_TEINTES} ${COLONNES_TEINTES}">`);
    const seconde = html.indexOf('<ul aria-label="Les autres teintes"');
    assert.ok(debut > 0 && seconde > debut, "nos choix d'abord");
    const listes = html.slice(debut, html.indexOf("</ul>", seconde));
    let precedent = -1;
    for (const m of premieres) {
      const ici = listes.indexOf(`/api/site/echantillons/${m.id}?l=320`);
      assert.ok(ici > precedent, `${m.id} à sa place`);
      precedent = ici;
    }
    assert.equal(compter(listes, "/api/site/echantillons/"), PREMIER_LOT, "un vrai échantillon par carré, pas un de plus");
    assert.ok(html.includes(`Voir plus de teintes (${NB_REFERENCES - PREMIER_LOT})`));
    // Des lignes entières, à deux comme à quatre par ligne.
    for (const n of [choisies.length, PREMIER_LOT]) assert.equal(n % 4, 0, String(n));
    // Le premier écran part tout de suite, le reste à la demande.
    assert.equal(compter(listes, 'loading="eager"'), 4);
    assert.equal(compter(listes, 'loading="lazy"'), PREMIER_LOT - 4);
    // Un carré est un bouton nommé par son propre texte (pas d'aria-label qui le double), qui dit qu'il ouvre une fenêtre.
    const premierBouton = listes.slice(listes.indexOf("<button"), listes.indexOf("</button>"));
    assert.match(premierBouton, /^<button type="button" aria-haspopup="dialog"/);
    assert.doesNotMatch(premierBouton, /aria-label|aria-pressed|<p /);
    assert.equal(premierBouton.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), texteCartel(premieres[0]));

    // Les familles en puces (« Tout » ouvert), sans pastille de couleur ; clair, moyen, foncé.
    const puces = html.slice(html.indexOf('<div role="group" aria-label="Familles de teintes"'), html.indexOf('<div role="group" aria-label="Clair, moyen ou foncé"'));
    assert.deepEqual([...puces.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((m) => m[1]), ["Tout", ...FAMILLES_TEINTES.map((f) => f.libelle)]);
    assert.equal(compter(puces, 'aria-pressed="true"'), 1);
    assert.doesNotMatch(puces, /background/);
    // Les mots de l'ancienne page n'y sont plus (le film, plus bas, garde son titre).
    assert.doesNotMatch(html.slice(0, html.indexOf('<section id="choisir"')), /<select|présentoir|tiroir/i);

    // Les familles mènent à leur page, chacune montrée par un vrai échantillon et comptée.
    const familles = html.slice(html.indexOf('<section id="familles"'), html.indexOf("</section>", html.indexOf('<section id="familles"')));
    for (const f of choixFamilles(CATALOGUE).slice(1)) assert.ok(familles.includes(`href="/matieres/${f.id}"`) && familles.includes(`${f.nombre} références`), f.id);
    assert.equal(compter(familles, "/api/site/echantillons/"), 8);

    // Le simulateur : en haut dès 768 px (au téléphone, la barre du bas), et au dernier appel ; la visite à côté.
    const rouges = [...html.matchAll(new RegExp(`<a[^>]* class="${classesBouton("principal").replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}([^"]*)" href="/simulateur\\?depuis=matieres"`, "g"))].map((m) => m[1].includes("max-md:hidden"));
    assert.deepEqual(rouges, [true, false]);
    assert.ok(html.includes('href="/contact?visite=1"'));
    assert.equal(String(metadata.title && typeof metadata.title === "object" && "absolute" in metadata.title ? metadata.title.absolute : ""), `Films adhésifs Cover Styl' : ${NB_REFERENCES} matières | CoverSwap`, "site 3.0 (lot F2) : 60 caractères au plus (docs/SEO.md)");
  });

  test("la matière en grand : PleinEcran + ZoomImage (l'échantillon entier), nom, référence, famille, « Essayer sur ma photo », « La voir en vrai chez moi »", () => {
    const source = lire("app/matieres/_components/Matieres.tsx");
    assert.match(source, /<PleinEcran/);
    assert.match(source, /apres=\{agrandie \? urlEchantillon\(agrandie\.id\) : ""\}/);
    assert.match(source, /<Lien href=\{lienEssayer\(agrandie\.id, "matieres"\)\} onClick=\{aller\(lienEssayer\(agrandie\.id, "matieres"\)\)\} plein>\s*Essayer sur ma photo/);
    // Le cartel de la matière : nom, référence, famille, finition.
    assert.match(source, /<Cartel matiere=\{agrandie\} className="pr-12" \/>\s*<BoutonFavori nom=\{agrandie\.nom\}/, "le cœur à côté du nom");
    assert.match(source, /<Lien href=\{lienVisiteMatiere\(agrandie\.id\)\} onClick=\{aller\(lienVisiteMatiere\(agrandie\.id\)\)\} variante="clair" plein>\s*La voir en vrai chez moi/);
    // « Vue dans » : un lien de PAGE (pas le routeur) — l'ancre ouvre l'ambiance même dans la suite masquée de /inspirations.
    assert.match(source, /<a href=\{`\/inspirations#\$\{a\.id\}`\} className="[^"]*">/);
    assert.doesNotMatch(source, /aller\(`\/inspirations/);
    assert.match(source, /useFavoris\(\)/);
    assert.match(source, /useLiensDeFeuille\(agrandie !== null, fermer\)/, "le lien part une fois le plein écran fermé");
    assert.doesNotMatch(source, /useSearchParams\(/,"l'adresse est lue sans rendre toute la page côté client");
    const pleinEcran = lire("components/simulation/PleinEcran.tsx");
    assert.match(pleinEcran, /<ZoomImage/);
    assert.match(pleinEcran, /pied \? <div className="shrink-0 bg-fond/);
  });

  test("la matière en grand est un vrai dialogue modal : page verrouillée, molette retenue, clavier gardé dedans", () => {
    assert.match(lire("app/matieres/_components/Matieres.tsx"), /\n\s+modale\n/);
    const pleinEcran = lire("components/simulation/PleinEcran.tsx");
    assert.match(pleinEcran, /if \(!modale\) return;\s+verrouillerLaPage\(\);/);
    assert.match(pleinEcran, /liberer\(\);/);
    assert.match(pleinEcran, /retenirMolette=\{modale\}/);
    // React pose « wheel » en passif : l'écouteur de la molette est posé à la main, non passif.
    assert.match(lire("components/simulation/ZoomImage.tsx"), /addEventListener\("wheel", surMolette, \{ passive: false \}\)/);
    // Tab et Maj+Tab tournent entre le premier et le dernier élément ; un focus resté dehors rentre.
    const focus: string[] = [];
    const element = (nom: string) => ({ nom, getClientRects: () => [1], focus: () => focus.push(nom) });
    const [fermer, milieu, favori] = [element("fermer"), element("essayer"), element("favori")];
    const boite = { querySelectorAll: () => [fermer, milieu, favori], contains: (x: unknown) => [fermer, milieu, favori].includes(x as never) } as unknown as HTMLElement;
    const touche = (shiftKey: boolean) => {
      let empeche = false;
      return {
        e: {
          key: "Tab",
          shiftKey,
          preventDefault: () => {
            empeche = true;
          },
        },
        empeche: () => empeche,
      };
    };
    const t1 = touche(false);
    garderLeFocus(t1.e, boite, favori as unknown as Element);
    assert.deepEqual([t1.empeche(), focus.at(-1)], [true, "fermer"]);
    const t2 = touche(true);
    garderLeFocus(t2.e, boite, fermer as unknown as Element);
    assert.deepEqual([t2.empeche(), focus.at(-1)], [true, "favori"]);
    const t3 = touche(false);
    garderLeFocus(t3.e, boite, milieu as unknown as Element);
    assert.equal(t3.empeche(), false, "au milieu, le navigateur fait son Tab");
    const t4 = touche(false);
    garderLeFocus(t4.e, boite, { hors: true } as unknown as Element);
    assert.deepEqual([t4.empeche(), focus.at(-1)], [true, "fermer"]);
  });

  test("focus visible : les carrés s'arrêtent sous l'en-tête et la barre collée ; les puces du bout ne sont pas rognées", () => {
    const page = lire("app/matieres/_components/Matieres.tsx");
    assert.match(page, /const SOUS_LES_BARRES = "scroll-mt-\[144px\]";/);
    assert.match(page, /<RechercheTeinte [^>]*className=\{SOUS_LES_BARRES\} \/>/);
    assert.match(page, /decalage=\{SOUS_LES_BARRES\}/);
    const liste = renderToStaticMarkup(createElement(ListeTeintes, { choisies: [], autres: CATALOGUE.slice(0, 1), reste: 0, onVoirPlus() {}, onToucher() {}, favoris: [], onFavori() {}, decalage: "scroll-mt-[144px]" }));
    assert.equal(compter(liste, "scroll-mt-[144px]"), 2, "le carré et son cœur");
    assert.match(lire("components/simulation/ElementsCatalogue.tsx"), /const RANGEE_PUCES = "relative -mx-5 [^"]*overflow-x-auto px-5 py-0\.5 [^"]*md:px-6/);
  });

  test("un seul de nos choix répond à la recherche : pas de titre pour un carré seul, il ouvre la liste", () => {
    const liste = (choisies: Matiere[]) => renderToStaticMarkup(createElement(ListeTeintes, { choisies, autres: CATALOGUE.slice(10, 13), reste: 0, onVoirPlus() {}, onToucher() {}, favoris: [], onFavori() {} }));
    const seul = liste(CATALOGUE.slice(0, 1));
    assert.ok(!seul.includes(TITRE_CHOISIES) && !seul.includes("Toutes les autres"));
    assert.equal(compter(seul, "<ul"), 1);
    assert.ok(seul.indexOf(`/${CATALOGUE[0].id}?`) < seul.indexOf(`/${CATALOGUE[10].id}?`), "nos choix restent devant");
    assert.equal(compter(liste(CATALOGUE.slice(0, 2)), "<ul"), 2);
  });

  test("le squelette de la page a la grille et la hauteur des vrais carrés (rien ne saute à l'arrivée du catalogue)", () => {
    const squelette = renderToStaticMarkup(createElement(SqueletteTeintes));
    assert.ok(squelette.startsWith(`<ul class="${GRILLE_TEINTES} ${COLONNES_TEINTES}"`), squelette.slice(0, 120));
    assert.match(lire("app/matieres/_components/Matieres.tsx"), /colonnes=\{COLONNES_TEINTES\}/);
    assert.equal(compter(squelette, "<li>"), 8);
    // La vignette, le nom de 16 px (interligne 1,25 : 20 px), puis « Uni · RM20 » en 14 px (21 px).
    assert.equal(compter(squelette, "aspect-ratio:1 / 1"), 8);
    assert.equal(compter(squelette, "mt-2.5 flex h-[20px]") + compter(squelette, "mt-0.5 flex h-[21px]"), 16, "le nom puis sa ligne");
    // La feuille de l'espace client garde sa petite grille.
    assert.ok(renderToStaticMarkup(createElement(SqueletteTuiles)).startsWith('<ul class="grid grid-cols-3 gap-x-2.5 gap-y-3"'));
  });
});
