import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { contraste, lireJetons } from "../../../scripts/jetons.mjs";
import { CATALOGUE } from "@/lib/catalogue";
import { FINITIONS, ligneCartel, texteCartel, type MatiereCartel } from "@/lib/cartel";
import { Etiquette, TEXTES_ETIQUETTE } from "@/components/simulation/Etiquette";
import { Section } from "@/components/simulation/Section";
import { Bandeau } from "./Bandeau";
import { Carte } from "./Carte";
import { Cartel } from "./Cartel";
import { Champ, CLASSES_CHAMP } from "./Champ";
import { Echantillon } from "./Echantillon";
import { classesPuce, Puce } from "./Puce";

/**
 * Site 4.0, lot 1 — les composants de base (`src/components/base/`, docs/DESIGN.md, « Site 4.0, composants ») : la puce,
 * le champ, la carte de surface, le bandeau qui défile, le nom d'une matière et son échantillon ; l'étiquette
 * d'honnêteté ; la section. Le bouton, le lien, le comparateur et la feuille sont testés dans `simulation/` et `gabarit`.
 */

const DU_CATALOGUE = (ref: string): MatiereCartel => {
  const m = CATALOGUE.find((r) => r.id === ref);
  assert.ok(m, `${ref} absent du catalogue`);
  return { id: m.id, nom: m.nom, famille: m.famille, finition: m.finition, variante: m.variante, hex: m.hex };
};
const RM20 = DU_CATALOGUE("RM20");
const rendre = (element: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(element);
const balises = (html: string, nom: string) => html.match(new RegExp(`<${nom}\\b[^>]*>`, "g")) ?? [];
const DOSSIER = join(process.cwd(), "src", "components", "base");
const SOURCES = readdirSync(DOSSIER).filter((f) => f.endsWith(".tsx"));
const lire = (f: string) => readFileSync(join(DOSSIER, f), "utf8").replace(/\r\n/g, "\n");
const JETONS = lireJetons();

describe("base : des composants aux jetons, sans JavaScript sauf le bandeau", () => {
  test("les sept composants ; un seul est client ; aucune couleur écrite en dur", () => {
    assert.deepEqual(SOURCES.sort(), ["Bandeau.tsx", "Carte.tsx", "Cartel.tsx", "Champ.tsx", "Echantillon.tsx", "Puce.tsx", "Video.tsx"]);
    for (const f of SOURCES) {
      const source = lire(f);
      assert.equal(/^["']use client["'];?\s*$/m.test(source), f === "Bandeau.tsx", f);
      assert.doesNotMatch(source, /#[0-9a-f]{6}\b/i, `${f} : une couleur hexadécimale écrite à la main`);
      // Un nom de classe collé à `${…}` (« md:w-36${className… ») échappe à Tailwind, qui ne le génère pas.
      assert.doesNotMatch(source, /[A-Za-z0-9\])]\$\{/, `${f} : une classe collée à une expression`);
    }
  });
});

describe("la puce : un choix en un geste", () => {
  test("44 px, dit son état ; choisie au noir, jamais au rouge ; ses contrastes", () => {
    const [libre, choisie] = [false, true].map((c) => rendre(createElement(Puce, { choisie: c } as ComponentProps<typeof Puce>, "Demain 10 h")));
    assert.match(libre, /^<button type="button" aria-pressed="false"/);
    assert.match(choisie, /aria-pressed="true"[^>]*\bbg-encre text-blanc\b/);
    for (const html of [libre, choisie]) {
      assert.match(html, /\bmin-h-\[44px\]/);
      assert.doesNotMatch(html, /accent/);
    }
    assert.match(classesPuce(), /\bbg-pose text-encre\b/);
    // Au repos (surface ou blanc) et au survol (trait).
    for (const fond of ["fond-2", "fond", "trait"]) assert.ok(contraste(JETONS.encre, JETONS[fond]) >= 4.5, fond);
  });
});

describe("le champ : son nom ne disparaît jamais", () => {
  const champ = (props: Partial<ComponentProps<typeof Champ>> = {}) => rendre(createElement(Champ, { etiquette: "Votre téléphone", type: "tel", ...props }));

  test("une vraie étiquette reliée au champ, pas un texte indicatif ; 17 px (aucun zoom d'iPhone), 56 px de haut", () => {
    const html = champ({ id: "tel", autoComplete: "tel", required: true });
    const input = balises(html, "input")[0] ?? "";
    assert.match(input, /placeholder=" "/, "le texte indicatif est vide : l'étiquette monte quand on écrit");
    assert.match(input, /id="tel"/);
    assert.match(input, /autoComplete="tel"/i);
    assert.match(input, /required/);
    assert.match(input, /\bmin-h-\[56px\]/);
    assert.match(input, /\btext-\[17px\]/);
    assert.match(html, /<label for="tel"[^>]*>Votre téléphone<\/label>/);
    assert.match(CLASSES_CHAMP, /\btext-\[17px\]/);
  });

  test("une erreur : annoncée, reliée au champ, au brun ; une aide : reliée aussi ; rien sinon", () => {
    const erreur = champ({ id: "tel", erreur: "Il manque un chiffre.", aide: "Pour vous rappeler." });
    assert.match(erreur, /aria-invalid="true" aria-describedby="tel-note"/);
    assert.match(erreur, /<p id="tel-note" role="alert" class="[^"]*text-alerte-texte">Il manque un chiffre\.<\/p>/);
    assert.doesNotMatch(erreur, /Pour vous rappeler/);
    assert.match(champ({ id: "tel", aide: "Pour vous rappeler." }), /<p id="tel-note" class="[^"]*">Pour vous rappeler\.<\/p>/);
    assert.doesNotMatch(champ({ id: "tel" }), /aria-invalid=|aria-describedby=|<p/);
  });
});

describe("la carte de surface", () => {
  test("grise, sans bordure ni ombre ; ce qui se touche dedans passe au blanc ; en lien, toute la carte est le lien", () => {
    const carte = rendre(createElement(Carte, {} as ComponentProps<typeof Carte>, "Dedans"));
    assert.match(carte, /^<div class="sur-surface rounded-\[var\(--rayon-md\)\] bg-fond-2 /);
    assert.doesNotMatch(carte, /border|shadow/);
    assert.match(rendre(createElement(Carte, { href: "/realisations" } as ComponentProps<typeof Carte>, "Réalisations")), /^<a [^>]*href="\/realisations"[^>]*>Réalisations<\/a>$/);
  });
});

describe("le bandeau : on fait défiler, rien ne défile tout seul", () => {
  test("une liste nommée, une vue par élément, la suivante entamée ; les deux boutons dès 768 px ; « Précédent » éteint au départ", () => {
    const html = rendre(createElement(Bandeau, { nom: "Avant et après" } as ComponentProps<typeof Bandeau>, createElement("p", { key: 1 }, "Un"), null, createElement("p", { key: 2 }, "Deux")));
    assert.match(html, /^<div role="group" aria-label="Avant et après"/);
    assert.equal(balises(html, "li").length, 2, "une vue absente ne laisse pas de trou");
    assert.match(balises(html, "li")[0] ?? "", /\bw-\[86%\]/);
    assert.match(balises(html, "ul")[0] ?? "", /\brelative\b[^"]*\boverflow-x-auto\b/);
    assert.match(html, /class="mt-6 hidden gap-2 md:flex"/);
    assert.match(html, /<button type="button" disabled=""[^>]*>Précédent<\/button><button type="button" class=[^>]*>Suivant<\/button>/);
    assert.doesNotMatch(lire("Bandeau.tsx"), /setInterval|setTimeout/);
    assert.match(lire("Bandeau.tsx"), /prefers-reduced-motion: reduce/);
  });
});

describe("le nom d'une matière : « Sage », puis « Uni · RM20 »", () => {
  test("la famille au singulier, puis la référence ; la finition seulement quand elle sort de l'ordinaire", () => {
    assert.equal(texteCartel(RM20), "Sage · Uni · RM20");
    assert.equal(ligneCartel(DU_CATALOGUE("D1")), "Bois · D1");
    assert.equal(ligneCartel({ id: "X", nom: "X", famille: "pierre" }), "Pierre · X", "sans finition connue, rien d'inventé");
    assert.equal(ligneCartel(DU_CATALOGUE("R7")), "Paillettes · R7", "« Pailletée » ne se répète pas");
    const autre = CATALOGUE.find((m) => m.finition === "Brillant" && !m.variante);
    assert.ok(autre);
    assert.ok(ligneCartel(DU_CATALOGUE(autre.id)).endsWith(` · ${FINITIONS[autre.finition as keyof typeof FINITIONS]}`), ligneCartel(DU_CATALOGUE(autre.id)));
    assert.equal(ligneCartel(DU_CATALOGUE("HR-AA14")), "Bois · HR-AA14 · Renforcée", "la version se dit");
    assert.equal(ligneCartel({ id: "AG13", nom: "Pale Oak", famille: "bois", arretee: true }), "Bois · AG13 · référence arrêtée");
    // Les cinq finitions du catalogue sont glosées, et aucune autre n'existe.
    assert.deepEqual([...new Set(CATALOGUE.map((m) => m.finition))].sort(), Object.keys(FINITIONS).sort());
  });

  test("le texte lu est celui de `texteCartel` ; la surface devant ; sur l'encre, le secondaire en sur-encre-2", () => {
    const texte = (html: string) => html.replace(/<[^>]+>/g, "");
    assert.equal(texte(rendre(createElement(Cartel, { matiere: RM20 }))), texteCartel(RM20));
    assert.equal(texte(rendre(createElement(Cartel, { matiere: RM20, surface: "Façades" }))), "Sage · Façades · Uni · RM20");
    const encre = rendre(createElement(Cartel, { matiere: RM20, variante: "encre", balise: "span" }));
    assert.match(encre, /^<span/);
    assert.match(encre, /text-sur-encre-2/);
    assert.doesNotMatch(encre, /text-encre-2/);
  });
});

describe("l'échantillon : la vraie vignette du catalogue, place réservée, chargement différé", () => {
  test("vignette ?l=320 du CRM, carrée, posée sur la couleur de la matière, son nom dessous", () => {
    const html = rendre(createElement(Echantillon, { matiere: RM20 }));
    const img = balises(html, "img")[0] ?? "";
    assert.match(img, /src="[^"]*\/api\/site\/echantillons\/RM20\?l=320"/);
    assert.match(img, /alt=""/);
    assert.match(img, /width="320" height="320"/);
    assert.match(img, /loading="lazy"/);
    assert.match(html, /<span class="relative block aspect-square[^"]*" style="background-color:#616A57">/);
    assert.match(html, /<figcaption><p /);
    assert.match(rendre(createElement(Echantillon, { matiere: RM20, priorite: true })), /loading="eager"/);
  });

  test("avec un lien : tout l'échantillon est le lien, nommé par son propre texte (lot F6 : pas d'aria-label qui le double)", () => {
    const html = rendre(createElement(Echantillon, { matiere: RM20, href: "/matieres?ref=RM20" }));
    assert.match(html, /^<a [^>]*><figure/);
    assert.doesNotMatch(html, /aria-label/);
    assert.equal(html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), texteCartel(RM20));
    assert.match(html, /href="\/matieres\?ref=RM20"/);
  });
});

describe("l'étiquette d'honnêteté : sept textes, un seul dessin", () => {
  test("Réalisation, Simulation, Ambiance, Ambiance · avant / après, Démonstration (mission 22), Avant, Après", () => {
    assert.deepEqual([...TEXTES_ETIQUETTE], ["Réalisation", "Simulation", "Ambiance", "Ambiance · avant / après", "Démonstration", "Avant", "Après"]);
    const classes = new Set(TEXTES_ETIQUETTE.map((t) => rendre(createElement(Etiquette, {} as ComponentProps<typeof Etiquette>, t)).match(/class="([^"]*)"/)?.[1]));
    assert.equal(classes.size, 1, "le même dessin pour toutes");
    assert.match(rendre(createElement(Etiquette, {} as ComponentProps<typeof Etiquette>, "Ambiance · avant / après")), />Ambiance · avant \/ après</);
  });

  test("lisible au pire cas, sur une photo blanche : l'encre à 72 % donne #565656, 7,34:1 sous du blanc", () => {
    assert.match(rendre(createElement(Etiquette, {} as ComponentProps<typeof Etiquette>, "Ambiance")), /\bbg-encre\/72\b[^"]*\btext-blanc\b/);
    const melange = [1, 3, 5].map((i) => Math.round(parseInt(JETONS.encre.slice(i, i + 2), 16) * 0.72 + 255 * 0.28).toString(16).padStart(2, "0")).join("");
    assert.equal(contraste(JETONS.blanc, `#${melange}`), 7.34);
  });
});

describe("la section : blanche, ou l'encre pour finir", () => {
  const section = (props: ComponentProps<typeof Section>) => rendre(createElement(Section, props));

  test("blanche : aucun fond, aucun trait ; le titre est un h2 qui nomme la section, l'intro dessous, rien au-dessus", () => {
    const html = section({ titre: "Titre", intro: "Une phrase." });
    const ouverture = balises(html, "section")[0] ?? "";
    assert.match(ouverture, /class="px-5 py-\[var\(--espace-5\)\] md:px-6"/);
    assert.doesNotMatch(ouverture, /bg-|border/);
    const id = html.match(/<h2 id="([^"]+)" class="titre-2 text-encre">Titre<\/h2><p class="texte-2/)?.[1];
    assert.ok(id, html);
    assert.ok(ouverture.includes(`aria-labelledby="${id}"`));
    assert.ok(html.replace(/<[^>]+>/g, "").startsWith("Titre"));
  });

  test("large ou non, le même bord gauche : le conteneur est toujours celui de l'en-tête", () => {
    for (const large of [true, false]) assert.match(section({ large, children: "x" }), /<div class="mx-auto w-full max-w-6xl">/);
    assert.match(section({ children: "x" }), /<div class="max-w-3xl">x<\/div>/);
  });

  test("encre : ton-encre (focus, secondaire et liens au blanc), titre au blanc", () => {
    const html = section({ ton: "encre", titre: "Titre" });
    assert.match(balises(html, "section")[0] ?? "", /class="ton-encre bg-encre text-fond px-5/);
    assert.match(balises(html, "h2")[0] ?? "", /titre-2 text-fond/);
    const css = readFileSync(join(process.cwd(), "src", "app", "globals.css"), "utf8");
    assert.match(css, /\.ton-encre :focus-visible \{ outline-color: var\(--color-fond\); \}/);
    assert.match(css, /\.ton-encre \.texte-2 \{ color: var\(--color-sur-encre-2\); \}/);
    assert.match(css, /:where\(\.ton-encre\) a:not\(\[class\]\) \{ color: var\(--color-fond\); \}/);
  });
});
