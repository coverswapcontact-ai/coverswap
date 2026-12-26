import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { contraste, lireJetons } from "../../scripts/jetons.mjs";
import { Logo } from "@/components/Logo";

/**
 * Mission 16 (partie 1) — le thème clair est celui de tout le site : plus de
 * jeton sombre, plus de verre ; aucune classe du thème sombre ni emoji dans
 * les composants (l'espace client, `src/components/espace/`, est hors champ :
 * il appartient à la mission 15).
 *
 * Site 4.0, lot 1 — les jetons de la nouvelle direction (fond blanc, une surface grise, noir, rouge) dans le bloc
 * `@theme` de globals.css, seule source (lue par `scripts/jetons.mjs` pour les images) ; leurs contrastes ; une seule
 * police ; ce qui est parti (grain, papier, empattements, capitales espacées) ne revient pas.
 */

const RACINE = process.cwd();
const SRC = join(RACINE, "src");
/** Fins de ligne ramenées à LF : sous Windows (`core.autocrlf`), git réécrit les fichiers en CRLF au checkout. */
const lire = (f: string) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const CSS = lire(join(SRC, "app", "globals.css"));

function fichiers(dossier: string, extension: string, sortie: string[] = []): string[] {
  for (const nom of readdirSync(dossier)) {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) fichiers(chemin, extension, sortie);
    else if (chemin.endsWith(extension)) sortie.push(chemin);
  }
  return sortie;
}

const HORS_ESPACE = fichiers(SRC, ".tsx").filter((f) => !relative(SRC, f).split(sep).join("/").startsWith("components/espace/"));
const nom = (f: string) => relative(SRC, f).split(sep).join("/");

describe("globals.css : le thème clair seul", () => {
  test("aucun jeton sombre, ni verre, ni carte de verre", () => {
    for (const interdit of ["--color-noir", "--color-rouge", "--color-gris-", "backdrop-blur", "glass-card"]) {
      assert.ok(!CSS.includes(interdit), `globals.css contient encore ${interdit}`);
    }
  });

  test("le corps de page prend le fond et l'encre ; les tailles de texte, mobile puis ordinateur", () => {
    assert.match(CSS, /body\s*\{[^}]*background:\s*var\(--color-fond\)/);
    assert.match(CSS, /body\s*\{[^}]*color:\s*var\(--color-encre\)/);
    assert.match(CSS, /color-scheme:\s*light/);
    const [mobile, ordinateur] = [CSS.match(/:root \{([^}]*)\}/)?.[1] ?? "", CSS.match(/@media \(min-width: 48rem\) \{\s*:root \{([^}]*)\}/)?.[1] ?? ""];
    const tailles = (bloc: string) => Object.fromEntries([...bloc.matchAll(/--(titre-\d|texte(?:-2)?):\s*(\d+)px/g)].map((m) => [m[1], Number(m[2])]));
    assert.deepEqual(tailles(mobile), { "titre-1": 34, "titre-2": 25, "titre-3": 19, texte: 17, "texte-2": 16 });
    assert.deepEqual(tailles(ordinateur), { "titre-1": 56, "titre-2": 36, "titre-3": 21 });
  });

  test("la couleur de la barre du navigateur : une seule source, la valeur du jeton de fond (site et espace client)", () => {
    const fond = CSS.match(/--color-fond:\s*(#[0-9a-f]{6})/i)?.[1];
    assert.ok(fond);
    for (const f of [join(SRC, "app", "layout.tsx"), join(SRC, "app", "e", "[jeton]", "page.tsx")]) {
      assert.equal(lire(f).match(/themeColor:\s*"(#[0-9A-Fa-f]{6})"/)?.[1]?.toLowerCase(), fond.toLowerCase(), nom(f));
    }
    // Aucune autre page n'en déclare.
    const autres = fichiers(join(SRC, "app"), ".tsx").filter((f) => nom(f) !== "app/layout.tsx" && !nom(f).startsWith("app/e/") && /themeColor/.test(readFileSync(f, "utf8")));
    assert.deepEqual(autres.map(nom), []);
  });

  test("le focus visible, au blanc sur l'encre ; le trait par défaut ; ce qui est posé sur une surface passe au blanc", () => {
    assert.match(CSS, /\.ton-encre :focus-visible\s*\{\s*outline-color:\s*var\(--color-fond\)/);
    assert.match(CSS, /\*, ::after, ::before, ::backdrop, ::file-selector-button \{ border-color: var\(--color-trait\); \}/);
    assert.match(CSS, /--color-pose: var\(--color-fond-2\);/);
    assert.match(CSS, /\.sur-surface \{ --color-pose: var\(--color-fond\); \}/);
  });

  test("moins de mouvement demandé : ni transition ni animation, et la feuille comme les étiquettes en font partie", () => {
    const bloc = CSS.match(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/)?.[1] ?? "";
    assert.match(bloc, /\*, \*::before, \*::after \{ transition-duration: 0\.01ms !important; animation-duration: 0\.01ms !important; animation-iteration-count: 1 !important; \}/);
  });
});

describe("site 4.0 : les jetons, une seule source", () => {
  const JETONS = lireJetons();
  const c = (texte: string, fond: string) => contraste(JETONS[texte], JETONS[fond]);

  test("les valeurs de l'énoncé (§ 3)", () => {
    assert.deepEqual(
      { fond: JETONS.fond, "fond-2": JETONS["fond-2"], encre: JETONS.encre, "encre-2": JETONS["encre-2"], trait: JETONS.trait, accent: JETONS.accent, "accent-survol": JETONS["accent-survol"], "sur-encre-2": JETONS["sur-encre-2"] },
      { fond: "#FFFFFF", "fond-2": "#F1F1EE", encre: "#141414", "encre-2": "#55554F", trait: "#E6E6E1", accent: "#B3261E", "accent-survol": "#8F1E18", "sur-encre-2": "#BDBDB6" },
    );
    for (const nouveau of ["alerte-fond", "alerte-texte", "succes", "succes-fond", "blanc", "sombre", "encre-survol"]) assert.ok(JETONS[nouveau], nouveau);
    // Les anciens noms du vert passent à `succes` ; la mention Google garde son gris imposé.
    assert.ok(!("ok-fond" in JETONS) && !("ok-texte" in JETONS));
    assert.equal(JETONS.google, "#5E5E5E");
  });

  test("lireJetons() rend exactement les couleurs hexadécimales du bloc @theme, et rien d'autre", () => {
    const bloc = CSS.match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
    const declarees = [...bloc.matchAll(/--color-([a-z0-9-]+):\s*#/g)].map((m) => m[1]);
    assert.ok(declarees.length >= 16, `${declarees.length} couleurs`); // 18 au lot B1, moins accent-fond et accent-texte (lot B2)
    assert.deepEqual(Object.keys(JETONS).sort(), declarees.sort());
    assert.deepEqual(lireJetons("@theme {\n  --color-x: #abcdef;\n  --font-y: serif;\n  --rayon-z: 4px;\n}\n"), { x: "#ABCDEF" });
    assert.throws(() => lireJetons("body { color: red; }"), /@theme/);
  });

  test("aucun fichier de jetons en double ; les scripts qui écrivent des images lisent @theme", () => {
    for (const double of ["src/lib/jetons.ts", "src/jetons.ts", "tailwind.config.ts", "tailwind.config.js"]) assert.ok(!existsSync(join(RACINE, double)), double);
    for (const f of ["scripts/generate-assets.mjs", "scripts/preparer-images.mjs"]) {
      const source = lire(join(RACINE, f));
      assert.match(source, /from ["']\.\/jetons\.mjs["']/, f);
      assert.match(source, /lireJetons\(\)/, f);
      assert.doesNotMatch(source, /["']#[0-9a-fA-F]{6}["']|\{ r: \d+, g: \d+, b: \d+ \}/, `${f} : une couleur écrite en dur`);
    }
  });

  test("contrastes mesurés (WCAG, texte courant 4,5:1), ceux de docs/DESIGN.md", () => {
    const attendus: [string, string, number][] = [
      ["encre", "fond", 18.42],
      ["encre", "fond-2", 16.28],
      ["encre-2", "fond", 7.5],
      ["encre-2", "fond-2", 6.63],
      ["encre-2", "succes-fond", 6.41],
      ["encre-2", "alerte-fond", 6.67],
      ["accent", "fond", 6.54],
      ["accent", "fond-2", 5.78],
      ["blanc", "accent", 6.54],
      ["blanc", "accent-survol", 8.87],
      ["fond", "encre", 18.42],
      ["fond", "encre-survol", 12.67],
      ["sur-encre-2", "encre", 9.75],
      ["alerte-texte", "alerte-fond", 7.64],
      ["alerte-texte", "fond", 8.6],
      ["alerte-texte", "fond-2", 7.6],
      ["succes", "succes-fond", 5.73],
      ["succes", "fond", 6.7],
      ["succes", "fond-2", 5.92],
      ["google", "fond", 6.48],
      ["google", "fond-2", 5.73],
    ];
    for (const [texte, fond, valeur] of attendus) {
      assert.equal(c(texte, fond), valeur, `${texte} sur ${fond}`);
      assert.ok(valeur >= 4.5, `${texte} sur ${fond}`);
    }
    // Le gris du secondaire sur l'encre est INTERDIT (2,46) : sur l'encre, le secondaire est `sur-encre-2`.
    assert.equal(c("encre-2", "encre"), 2.46);
    assert.equal(contraste("#FFFFFF", "#000000"), 21);
    assert.equal(contraste("#777777", "#FFFFFF"), 4.48);
  });
});

describe("site 4.0 : ce qui est parti (§ 3) ne revient pas", () => {
  const SANS_COMMENTAIRES = CSS.replace(/\/\*[\s\S]*?\*\//g, "");
  const SOURCES = [...fichiers(SRC, ".tsx"), ...fichiers(SRC, ".ts")].filter((f) => !/\.test\.tsx?$/.test(f));

  test("globals.css : ni grain, ni papier, ni dégradé, ni capitales, ni empattements, ni classes de l'ancienne direction", () => {
    for (const parti of [/grain/, /papier/, /gradient/, /feTurbulence/, /text-transform/, /font-style/, /--font-display/, /(?<!sans-)serif/, /\.(?:surtitre|filet|cartel|grand-numero|titre-0)\b/]) assert.doesNotMatch(SANS_COMMENTAIRES, parti, String(parti));
  });

  test(`${SOURCES.length} sources : aucune classe du grain, des filets, des surtitres, des capitales espacées, de l'italique ou des titres à empattements`, () => {
    const PARTI = /(?<![\w-])(?:papier|surtitre|filet(?:-[a-z]+)?|cartel|grand-numero|titre-0|font-display|uppercase|italic|bg-gradient-[a-z-]+|bg-linear-[a-z0-9-]+)(?![\w-])/;
    // Le seul dégradé permis, celui des maquettes : un voile d'encre sous un texte blanc posé sur une photo de l'accueil.
    const VOILES = new Map([["components/accueil/Ouverture.tsx", / bg-linear-to-b from-encre\/75 to-transparent /], ["components/accueil/Decouvrir.tsx", / bg-linear-to-t from-encre\/85 from-30% to-transparent /]]);
    const constats: string[] = [];
    for (const f of SOURCES) {
      for (const [, brutes] of lire(f).matchAll(/className=(?:\{?["`])([^"`]*)["`]/g)) {
        const classes = brutes.replace(VOILES.get(nom(f)) ?? /(?!)/, " ");
        if (PARTI.test(classes)) constats.push(`${nom(f)} : ${classes.slice(0, 120)}`);
      }
      for (const [, classes] of lire(f).matchAll(/^(?:export )?const [A-Z_]+ = ["`]([^"`]*)["`]/gm)) if (PARTI.test(classes)) constats.push(`${nom(f)} : ${classes.slice(0, 120)}`);
    }
    assert.deepEqual(constats, []);
    for (const avant of ["titre-2 font-display", "surtitre text-encre-2", "text-[12px] uppercase tracking-[0.12em]", "papier border-b"]) assert.match(avant, PARTI, avant);
  });

  test("une seule famille de caractères, par next/font, sans un seul appel à Google Fonts dans la page", () => {
    const gabarit = lire(join(SRC, "app", "layout.tsx"));
    assert.match(gabarit, /import \{ Radio_Canada_Big \} from "next\/font\/google";/);
    assert.equal((gabarit.match(/variable: "--font-/g) ?? []).length, 1);
    assert.match(gabarit, /display: "swap"/);
    for (const f of SOURCES) {
      if (nom(f) !== "app/layout.tsx") assert.doesNotMatch(lire(f), /from "next\/font/, nom(f));
      assert.doesNotMatch(lire(f), /fonts\.googleapis|fonts\.gstatic/, nom(f));
    }
  });
});

describe("site 3.0 : le logo", () => {
  test("components/Logo.tsx, serveur, aux jetons ; espace/Illustrations le réexporte", () => {
    const source = lire(join(SRC, "components", "Logo.tsx"));
    assert.doesNotMatch(source, /#[0-9a-fA-F]{3,6}\b|text-white/);
    assert.doesNotMatch(source, /^["']use client["']/m);
    const html = renderToStaticMarkup(createElement(Logo));
    assert.match(html, /bg-accent/);
    assert.match(html, />Cover<span class="text-accent">Swap<\/span>/);
    const illustrations = lire(join(SRC, "components", "espace", "Illustrations.tsx"));
    assert.match(illustrations, /export \{ Logo \} from "@\/components\/Logo";/);
    assert.doesNotMatch(illustrations, /export function Logo/);
    for (const f of ["components/EnteteSite.tsx", "components/Desinscription.tsx"]) assert.match(lire(join(SRC, f)), /import \{ Logo \} from "@\/components\/Logo";/, f);
  });
});

describe("composants et pages (hors espace client) : plus rien du thème sombre", () => {
  const INTERDITS: [string, RegExp][] = [
    ["text-white", /(?<![\w-])text-white(?![\w-])/],
    ["bg-noir", /(?<![\w-])bg-noir(?![\w-])/],
    ["text-gris-", /(?<![\w-])text-gris-/],
    ["bg-rouge", /(?<![\w-])bg-rouge(?![\w-])/],
    ["emoji", /[\p{Extended_Pictographic}\p{Regional_Indicator}]/u],
  ];

  test(`${HORS_ESPACE.length} fichiers .tsx relus`, () => {
    assert.ok(HORS_ESPACE.length > 40);
    const constats: string[] = [];
    for (const f of HORS_ESPACE) {
      const lignes = readFileSync(f, "utf8").split("\n");
      lignes.forEach((ligne, i) => {
        for (const [libelle, motif] of INTERDITS) if (motif.test(ligne)) constats.push(`${nom(f)}:${i + 1} ${libelle}`);
      });
    }
    assert.deepEqual(constats, []);
  });

  test("les composants sombres retirés ne reviennent pas", () => {
    const presents = new Set(fichiers(join(SRC, "components"), ".tsx").map(nom));
    for (const retire of ["Header", "Footer", "HeroVideo", "ScrollReveal", "TextureBackground", "WhatsAppButton"]) {
      assert.ok(!presents.has(`components/${retire}.tsx`), `${retire}.tsx existe encore`);
    }
  });
});

describe("le rouge réservé aux actions", () => {
  /**
   * Le rouge s'écrit dans ces fichiers seulement : les boutons et la marque (site 4.0, lot 2 : plus l'en-tête).
   * Lot C6 : l'espace client y entre ; ses boutons principaux prennent `TEINTE_PRINCIPALE` de `Bouton.tsx` (aucun fichier de plus).
   */
  const PERMIS = ["components/simulation/Bouton.tsx", "components/Logo.tsx"];
  /** Une classe Tailwind au rouge (`bg-accent`, `hover:text-accent-survol`, `ring-accent/40`…), sa variable CSS ou sa valeur. */
  const ROUGE = /(?<![\w-])(?:bg|text|border(?:-[trblxy])?|ring|outline|fill|stroke|decoration|from|via|to|shadow|divide|caret|placeholder)-accent(?![\w])|--color-accent|#B3261E|#8F1E18/i;
  const SOURCES = [...fichiers(SRC, ".tsx"), ...fichiers(SRC, ".ts")].filter((f) => !/\.test\.tsx?$/.test(f));

  test(`${SOURCES.length} sources (hors tests, espace client compris) : le rouge n'apparaît que dans ${PERMIS.length} fichiers`, () => {
    assert.ok(SOURCES.length > 100, `${SOURCES.length} sources`);
    const constats: string[] = [];
    for (const f of SOURCES) {
      if (PERMIS.includes(nom(f))) continue;
      lire(f).split("\n").forEach((ligne, i) => {
        if (ROUGE.test(ligne)) constats.push(`${nom(f)}:${i + 1} ${ligne.trim().slice(0, 120)}`);
      });
    }
    assert.deepEqual(constats, []);
  });

  test("le motif attrape les classes au rouge et laisse passer le reste", () => {
    for (const oui of ['"bg-accent text-blanc"', "hover:bg-accent-survol", '"border-accent ring-1 ring-accent"', "text-accent", "ring-accent/40", "border-l-accent", "var(--color-accent)", "#b3261e"]) assert.match(oui, ROUGE, oui);
    for (const non of ["accent-[var(--color-encre)]", '"mur-accent"', "text-alerte-texte", "bg-alerte-fond", "border-alerte-texte/40", "une couleur d'accent"]) assert.doesNotMatch(non, ROUGE, non);
  });

  test("le rouge des fichiers permis : le bouton principal et la marque", () => {
    assert.match(lire(join(SRC, "components", "simulation", "Bouton.tsx")), /TEINTE_PRINCIPALE = "bg-accent text-blanc hover:bg-accent-survol/);
    assert.match(lire(join(SRC, "components", "Logo.tsx")), /\btext-accent\b/);
  });

  test("les erreurs passent au brun (alerte-*) : les anciens jetons ont disparu, le contraste tient 4,5:1", () => {
    const JETONS = lireJetons();
    assert.ok(!("accent-fond" in JETONS) && !("accent-texte" in JETONS), "accent-fond / accent-texte encore dans @theme");
    for (const f of SOURCES) assert.doesNotMatch(lire(f), /accent-fond|accent-texte|border-accent\//, nom(f));
    const rapport = contraste(JETONS["alerte-texte"], JETONS["alerte-fond"]);
    assert.ok(rapport >= 4.5, `alerte-texte sur alerte-fond : ${rapport}`);
    // Le brun n'est pas le rouge : une erreur ne se confond pas avec une action.
    assert.notEqual(JETONS["alerte-texte"], JETONS.accent);
    assert.notEqual(JETONS["alerte-fond"], JETONS.accent);
    // Chaque message d'erreur des formulaires et du simulateur prend le brun.
    for (const f of ["app/pro/_components/FormulairePro.tsx", "components/DevisForm.tsx", "app/simulateur/_components/EcranPiece.tsx", "app/simulateur/_components/EcranGeneration.tsx", "app/simulateur/_components/FeuilleDevis.tsx", "components/simulation/FeuilleCatalogue.tsx"]) {
      assert.match(lire(join(SRC, f)), /role="alert" className="[^"]*\bbg-alerte-fond\b[^"]*\btext-alerte-texte\b|className="[^"]*\bbg-alerte-fond\b[^"]*\btext-alerte-texte\b[^"]*" role="alert"/, f);
    }
  });

  test("relecture des lots B et C : l'onglet verrouillé de l'espace client reste lisible (encre-2 plein, ≥ 4,5:1), le cadenas dit l'état", () => {
    const JETONS = lireJetons();
    const espace = lire(join(SRC, "components", "espace", "EspaceClient.tsx"));
    assert.doesNotMatch(espace, /text-encre-2\/\d+/, "un gris chaud éclairci (encre-2/70 : 2,91:1)");
    assert.match(espace, /actif \? "text-encre" : "text-encre-2",/);
    // La barre est blanche ; l'appui passe au fond-2.
    for (const fond of ["blanc", "fond", "fond-2"]) assert.ok(contraste(JETONS["encre-2"], JETONS[fond]) >= 4.5, `encre-2 sur ${fond}`);
    assert.match(espace, /\) : verrou \? \(\s*<span [^>]*bg-encre-2 text-blanc[^>]*>\s*<IconeCadenas taille=\{10\} \/>/);
    assert.match(espace, /verrou \? " : pas encore ouvert"/);
  });

  test("sélections et favoris à l'encre", () => {
    assert.match(lire(join(SRC, "components", "simulation", "CartesPieces.tsx")), /choisie \? "border-encre" : "border-transparent/);
    assert.match(lire(join(SRC, "components", "simulation", "ElementsCatalogue.tsx")), /favori \? "text-encre" : "text-encre-2"/);
  });
});

describe("site 3.0, lot C6 : l'espace client aux jetons", () => {
  const DOSSIER_ESPACE = join(SRC, "components", "espace");
  const ESPACE = [...fichiers(DOSSIER_ESPACE, ".tsx"), ...fichiers(DOSSIER_ESPACE, ".ts")].filter((f) => !/\.test\.tsx?$/.test(f));
  /**
   * Les exceptions (fichier → raison) : aucune à ce jour. Les ombres et le reflet du « contre-jour » restent en `rgba()`
   * (des effets, pas des couleurs d'interface) ; la signature prend la couleur calculée de sa toile (`text-encre`).
   */
  const EXCEPTIONS: Record<string, string> = {};
  const PALETTE = /(?<![\w-])(?:bg|text|border|ring|divide|outline|decoration|fill|stroke|placeholder:text)-(?:white|black|gray|grey|slate|zinc|neutral|stone|red|orange|amber|yellow|green|emerald|blue|rose)(?![\w-])/;

  test(`${ESPACE.length} sources de components/espace/ : aucune valeur hexadécimale, aucune couleur de la palette Tailwind`, () => {
    assert.ok(ESPACE.length >= 15, `${ESPACE.length} sources`);
    const constats: string[] = [];
    for (const f of ESPACE) {
      if (nom(f) in EXCEPTIONS) continue;
      lire(f).split("\n").forEach((ligne, i) => {
        if (/#[0-9a-fA-F]{3,8}\b/.test(ligne)) constats.push(`${nom(f)}:${i + 1} hexa`);
        if (PALETTE.test(ligne)) constats.push(`${nom(f)}:${i + 1} palette Tailwind`);
      });
    }
    assert.deepEqual(constats, []);
    // Le motif attrape bien les formes d'avant.
    for (const avant of ['"text-[#1A1A1A]"', "bg-[#CC0000]", "ring-black/10", "text-white", 'ctx.strokeStyle = "#1A1A1A"']) assert.ok(/#[0-9a-fA-F]{3,8}\b/.test(avant) || PALETTE.test(avant), avant);
  });

  test("le rouge sur les boutons principaux seulement : BoutonPrincipal, LienPrincipal et « Réessayer » prennent TEINTE_PRINCIPALE", () => {
    const ui = lire(join(DOSSIER_ESPACE, "ui.tsx"));
    assert.match(ui, /import \{ TEINTE_PRINCIPALE \} from "@\/components\/simulation\/Bouton";/);
    const principal = ui.slice(ui.indexOf("export function BoutonPrincipal"), ui.indexOf("export function BoutonSecondaire"));
    assert.match(principal, /\$\{TEINTE_PRINCIPALE\} disabled:bg-trait disabled:text-encre-2/);
    const lien = ui.slice(ui.indexOf("export function LienPrincipal"), ui.indexOf("export function Carte"));
    assert.match(lien, /TEINTE_PRINCIPALE, FOCUS, className/);
    // Les seuls emplois : les deux boutons d'ui.tsx et le « Réessayer » d'un espace qui n'a pas pu s'ouvrir.
    const emplois = ESPACE.filter((f) => /\bTEINTE_PRINCIPALE\b/.test(lire(f))).map(nom).sort();
    assert.deepEqual(emplois, ["components/espace/EspaceClient.tsx", "components/espace/ui.tsx"]);
    // Les surtitres ne sont jamais rouges : « fort » (l'encre), « vert » (le succès), gris par défaut.
    assert.match(ui, /ton\?: "gris" \| "fort" \| "vert"/);
    assert.doesNotMatch(ESPACE.map(lire).join("\n"), /ton="rouge"/);
  });

  test("les dessins des pièces ont laissé la place aux pictogrammes, la cuisine de face comprise (lot E2)", () => {
    const illustrations = lire(join(DOSSIER_ESPACE, "Illustrations.tsx"));
    const toutes = [...fichiers(SRC, ".tsx"), ...fichiers(SRC, ".ts")].filter((f) => !/\.test\.tsx?$/.test(f));
    for (const retire of ["SalleDeBainDeFace", "MobilierDeFace", "ProfessionnelDeFace", "MursDeFace", "CuisineDeFace"]) {
      for (const f of toutes) assert.ok(!lire(f).includes(retire), `${retire} dans ${nom(f)}`);
    }
    assert.doesNotMatch(illustrations, /rgba|#[0-9a-f]{3,8}\b/i);
    const photos = lire(join(DOSSIER_ESPACE, "EtapePhotos.tsx"));
    assert.doesNotMatch(photos, /CuisineDeFace/);
    assert.match(photos, /<Picto nom=\{pictoDeLaPrise\(prise\.cadre\)\} className="h-24 w-24" \/>/);
    assert.match(photos, /cadre === "plan" \? PICTOS_ELEMENTS\["plan-de-travail"\] : PICTOS_FAMILLES\.CUISINE/);
    // Lot E2 : le picto de la pièce vient de `pictoDeLaPiece` (les mêmes pictos que les familles de l'espace).
    assert.match(lire(join(SRC, "components", "simulation", "CartesPieces.tsx")), /<Picto nom=\{pictoDeLaPiece\(p\.id\)\} enSvg className="h-full w-full" \/>/);
    // Lot E2 : la cuisine de face, dernier dessin de pièce, est supprimée (l'écran Photo montre le picto de la pièce).
    assert.ok(!illustrations.includes("CuisineDeFace"), "CuisineDeFace dans Illustrations.tsx");
  });

  test("les montants : jamais en chiffres à chasse fixe (Radio Canada Big élargit alors aussi l'espace et la virgule : « 1  000 € »)", () => {
    for (const f of fichiers(SRC, ".tsx")) assert.doesNotMatch(lire(f), /tabular-nums/, nom(f));
  });
});

describe("site 3.0, lot F6 : cibles de 44 px", () => {
  // Relevé à 390 px sur le build (lot F6, docs/REPRISE-LOCAL.md) : ces trois-là mesuraient 24 px, 18 px et 29 px.
  test("les questions du simulateur, le lien de famille de la fiche et chaque étape du fil d'Ariane font 44 px au moins ; le titre de l'écran Pièce réserve sa place", () => {
    assert.match(lire(join(SRC, "app", "simulateur", "page.tsx")), /<summary className="flex min-h-\[44px\] cursor-pointer/);
    assert.match(lire(join(SRC, "app", "matieres", "[famille]", "[ref]", "page.tsx")), /<Link href=\{cheminFamille\(m\.famille\)\} className="inline-flex min-h-\[44px\] items-center/);
    assert.match(lire(join(SRC, "components", "Breadcrumb.tsx")), /<Link href=\{item\.href\} className="inline-flex min-h-\[44px\] min-w-\[44px\] items-center/);
    // Aucun décalage au chargement des polices : le titre de l'écran Pièce réserve ses deux lignes au téléphone (CLS 0,027 mesuré à 412 px).
    assert.match(lire(join(SRC, "app", "simulateur", "_components", "EcranPiece.tsx")), /<h2 id="etape-piece"[^>]* className="[^"]*max-sm:min-h-\[2\.24em\]"/);
    // … et chaque carte de pièce, les deux lignes de sa description (la grille gardait 18 px de plus en police de repli).
    assert.match(lire(join(SRC, "components", "simulation", "CartesPieces.tsx")), /line-clamp-2 min-h-\[2\.75em\] text-\[13px\] leading-snug/);
    // Aucune question repliable sans sa hauteur de cible, où qu'elle soit.
    const pages = (dossier: string): string[] => readdirSync(dossier).flatMap((n) => (statSync(join(dossier, n)).isDirectory() ? pages(join(dossier, n)) : n.endsWith(".tsx") ? [join(dossier, n)] : []));
    for (const f of pages(SRC)) for (const l of lire(f).split("\n").filter((l) => /<summary className=/.test(l))) assert.match(l, /min-h-\[(4[4-9]|[5-9]\d)px\]|\$\{classesPuce\(\)\}/ /* la puce : 44 px, base.test.ts */, `${relative(SRC, f)} : ${l.trim().slice(0, 90)}`);
  });
});
