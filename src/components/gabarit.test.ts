import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { contraste, lireJetons } from "../../scripts/jetons.mjs";
import { ANCRE_DEVIS_PRO } from "@/app/pro/contenu";
import { ENTREPRISE } from "@/lib/entreprise";
import { LIENS_PIED } from "@/lib/navigation";
import PiedDePage from "./PiedDePage";
import BarreDuBas from "./BarreDuBas";
import { classesPuce } from "./base/Puce";
import EnteteSite from "./EnteteSite";
import { Bouton, classesBouton } from "./simulation/Bouton";
import { Lien } from "./simulation/Lien";
import { estChampDeSaisie, retenirLeFocus } from "./simulation/saisie";

/**
 * Le gabarit (site 4.0, lot 2) : l'en-tête (60 px, blanc, un trait fin ; « Appeler » et « Menu », rien de rouge), le menu
 * du téléphone, la barre du bas qui s'efface devant un bouton rouge, un champ ou une saisie, le pied de page en ton
 * encre (liens inchangés, contrastes tenus), le focus rendu par les feuilles.
 */

const lire = (chemin: string) => readFileSync(join(process.cwd(), "src", chemin), "utf8");
const JETONS = lireJetons();

describe("gabarit : l'en-tête", () => {
  const entete = lire("components/EnteteSite.tsx");

  test("60 px gardés, collé en haut, blanc, un trait fin dessous", () => {
    assert.match(entete, /<header className="entete-site sticky top-0 z-50 border-b border-trait bg-fond /);
    assert.match(entete, /flex min-h-\[60px\]/);
    assert.doesNotMatch(entete, /bg-fond-2|shadow|backdrop-blur/, "ni cadre fond-2, ni ombre, ni verre");
  });

  test("le menu : 16 px en casse normale, à l'encre, cibles de 44 px", () => {
    const entree = entete.match(/const ENTREE_MENU = "([^"]+)"/)?.[1] ?? "";
    for (const classe of ["text-[16px]", "text-encre", "min-h-[44px]"]) assert.ok(entree.split(" ").includes(classe), classe);
    assert.ok(!entree.split(" ").includes("text-encre-2"), "pas en gris");
    assert.match(entete, /\{ENTREES_MENU\.map\(\(entree\) => \(\s*<li key=\{entree\.href\}>\s*<Link href=\{entree\.href\} className=\{ENTREE_MENU\}>/);
  });

  test("le menu d'ordinateur et le bouton « Menu » du téléphone basculent à la même largeur (jamais les deux, jamais aucun)", () => {
    assert.match(entete, /<nav aria-label="Menu principal" className="hidden lg:block">/);
    const menu = lire("components/MenuMobile.tsx");
    assert.match(menu, /<button type="button" aria-haspopup="dialog"[^\n]*className=\{`\$\{classesPuce\(\)\} max-sm:px-3\.5! lg:hidden`\}>\s*Menu\s*<\/button>/);
  });

  test("« Appeler » compose le numéro ; à partir de 1 280 px, il s'écrit en entier ; une pilule de 44 px", () => {
    const html = renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: {} as never }, createElement(EnteteSite)));
    const lien = html.match(/<a href="tel:([^"]+)" aria-label="([^"]+)" class="([^"]+)">(.*?)<\/a>/);
    assert.ok(lien, "pas de lien tel: dans l'en-tête");
    assert.equal(lien[1], ENTREPRISE.telephoneInternational);
    // Le nom lu contient le texte vu, à toutes les largeurs (WCAG 2.5.3).
    assert.ok(lien[2].startsWith("Appeler") && lien[2].includes(ENTREPRISE.telephone), lien[2]);
    assert.ok(lien[3].startsWith(classesPuce()), lien[3]);
    assert.equal(lien[4], `<span class="xl:hidden">Appeler</span><span class="hidden xl:inline">${ENTREPRISE.telephone}</span>`);
  });

  test("un seul rouge par écran : rien de rouge dans l'en-tête hors du logo ; le simulateur est une entrée comme les autres", () => {
    assert.doesNotMatch(entete.replace(/\/\*\*[\s\S]*?\*\//g, ""), /accent|variante="principal"|<Lien\b/);
    assert.match(entete, /<Link href=\{LIEN_SIMULER\.href\} className=\{ENTREE_MENU\}>\s*Simulateur\s*<\/Link>/);
    assert.ok(!entete.includes('"/simulateur'), "l'adresse vient de lib/navigation");
  });
});

describe("gabarit : le menu du téléphone", () => {
  const menu = lire("components/MenuMobile.tsx");

  test("des lignes de 56 px en 19 px, séparées d'un trait fin ; « Menu » est une pilule de 44 px", () => {
    const lien = menu.match(/const LIEN = "([^"]+)"/)?.[1] ?? "";
    for (const classe of ["text-[19px]", "border-trait", "text-encre", "min-h-[56px]"]) assert.ok(lien.split(" ").includes(classe), classe);
    assert.match(menu, /<ul className="border-t border-trait">/);
    assert.match(classesPuce(), /(^| )min-h-\[44px\]( |$)/);
  });

  test("le bouton principal « Simuler ma cuisine » au pied de la feuille, qui ferme la feuille avant de naviguer", () => {
    assert.match(menu, /pied=\{\s*<Lien href=\{LIEN_SIMULER\.href\} onClick=\{aller\(LIEN_SIMULER\.href\)\} plein>\s*\{LIEN_SIMULER\.libelle\}\s*<\/Lien>/);
  });
});

describe("gabarit : le pied de page en ton encre", () => {
  const source = lire("components/PiedDePage.tsx");
  const html = renderToStaticMarkup(createElement(PiedDePage));

  test("un bloc encre (ton-encre : focus au blanc), sans autre fond, la place de la barre du bas gardée sous ses derniers liens au téléphone", () => {
    assert.match(html, /^<footer id="pied-de-page" class="ton-encre bg-encre [^"]*text-fond/);
    assert.match(html, /max-md:pb-\[calc\(7\.5rem\+env\(safe-area-inset-bottom\)\)\]/);
    assert.doesNotMatch(html, /class="[^"]*(?:\bpapier\b|\bbg-fond-2\b|\bbg-fond\b)/);
  });

  test("les liens inchangés : ceux de lib/navigation, les réseaux, les pages légales", () => {
    for (const { href } of LIENS_PIED) assert.ok(html.includes(`href="${href}"`), href);
    for (const href of ["/mentions-legales", "/politique-confidentialite", "/cgv", "tel:", "mailto:"]) assert.ok(html.includes(`href="${href}`), href);
    assert.equal((html.match(/target="_blank" rel="noopener noreferrer"/g) ?? []).length, 3, "Instagram, Facebook, TikTok");
  });

  test("sur l'encre : jamais le gris du secondaire ni l'encre en texte ; le blanc et sur-encre-2 tiennent 4,5:1", () => {
    assert.doesNotMatch(html, /\btext-encre(?:-2)?(?![\w-])/, "texte invisible ou à 2,46:1 sur l'encre");
    assert.doesNotMatch(html, /border-trait/, "un trait clair sur l'encre");
    assert.match(source, /const LIEN = "[^"]*\btext-sur-encre-2\b[^"]*\bhover:text-fond\b/);
    assert.ok(contraste(JETONS.fond, JETONS.encre) >= 4.5);
    assert.ok(contraste(JETONS["sur-encre-2"], JETONS.encre) >= 4.5);
  });

  test("relecture des lots B et C : chaque lien du pied fait au moins 44 × 44 px (« Pro » faisait 25 px de large, « CGV » 30)", () => {
    // Les liens du pied (navigation, réseaux, pages légales) : la même classe, hauteur ET largeur de 44 px au moins.
    const liens = [...html.matchAll(/<a [^>]*class="([^"]*text-sur-encre-2[^"]*)"[^>]*>([^<]*)<\/a>/g)];
    assert.equal(liens.length, LIENS_PIED.length + 3 + 3, "navigation, trois réseaux, trois pages légales");
    for (const [, classes, libelle] of liens) assert.ok(/(^| )min-h-\[44px\]( |$)/.test(classes) && /(^| )min-w-\[44px\]( |$)/.test(classes), libelle);
    for (const libelle of ["Pro", "CGV"]) assert.match(html, new RegExp(`<a [^>]*class="[^"]*min-w-\\[44px\\][^"]*"[^>]*>${libelle}</a>`), libelle);
  });

  test("le focus clavier se voit sur l'encre : la règle .ton-encre passe le contour au blanc", () => {
    assert.match(lire("app/globals.css"), /\.ton-encre :focus-visible \{ outline-color: var\(--color-fond\); \}/);
  });
});

describe("gabarit : une feuille fermée rend le focus (relecture des lots B et C)", () => {
  test("l'élément qui avait le focus à l'ouverture le retrouve, s'il est encore dans la page ; jamais <body>", () => {
    const appels: string[] = [];
    const element = (tagName: string, isConnected = true) => ({ tagName, isConnected, focus: (o?: FocusOptions) => appels.push(`${tagName}:${o?.preventScroll}`) });
    retenirLeFocus(element("BUTTON"))();
    retenirLeFocus(element("A"))();
    retenirLeFocus(element("BUTTON", false))();
    retenirLeFocus(element("BODY"))();
    retenirLeFocus(null)();
    retenirLeFocus(undefined)();
    assert.deepEqual(appels, ["BUTTON:true", "A:true"], "rendu sans défilement ; ni un élément retiré, ni le corps de la page");
  });

  test("la feuille retient le focus avant de le prendre, et le rend après avoir libéré la page (Échap, « Fermer », retour)", () => {
    const feuille = lire("components/simulation/Feuille.tsx");
    assert.match(feuille, /const rendreLeFocus = retenirLeFocus\(document\.activeElement as HTMLElement \| null\);\s*boite\.current\?\.focus\(\{ preventScroll: true \}\);/);
    assert.match(feuille, /window\.removeEventListener\("keydown", surTouche\);\s*liberer\(\);\s*rendreLeFocus\(\);/);
    // « Être rappelé » ouvre une Feuille : il en profite (le bouton qui l'ouvre reprend le focus).
    // Lot F7 : la feuille est dans `FeuilleRappel` (chargée au premier geste) ; le bouton la ferme par `onFermer`.
    assert.match(lire("components/accueil/FeuilleRappel.tsx"), /<Feuille\s+ouverte=\{ouverte\}\s+onFermer=\{onFermer\}/);
    assert.match(lire("components/accueil/FormulaireRappel.tsx"), /<FeuilleRappel depuis=\{depuis\} ouverte=\{ouverte\} onFermer=\{\(\) => setOuverte\(false\)\}/);
  });
});

describe("gabarit : la barre du bas", () => {
  const source = lire("components/BarreDuBas.tsx");
  const html = renderToStaticMarkup(createElement(BarreDuBas));

  test("« Être rappelé » en clair, puis « Simuler ma cuisine » en rouge, qui disent d'où ils viennent (depuis=barre) ; sous 768 px seulement", () => {
    assert.match(html, /^<section aria-label="[^"]+" class="fixed inset-x-0 bottom-0 [^"]*\bmd:hidden\b/);
    assert.ok(html.includes(`<button type="button" class="${classesBouton("clair")} `), "Être rappelé en clair");
    assert.match(html, />Être rappelé<\/button><a [^>]*href="\/simulateur\?projet=cuisine&amp;depuis=barre"[^>]*>Simuler ma cuisine<\/a>/);
    assert.ok(html.includes(`class="${classesBouton("principal")} `));
    assert.match(source, /<FormulaireRappel depuis="barre"/);
  });

  test("là où l'on ne parle pas de cuisine, elle dit l'action de la page (site 4.0, lot 6)", () => {
    const sur = (chemin: string) => renderToStaticMarkup(createElement(PathnameContext.Provider, { value: chemin }, createElement(BarreDuBas)));
    for (const [chemin, href, libelle] of [
      ["/prestations/cuisine", "/simulateur?projet=cuisine&amp;depuis=barre", "Simuler ma cuisine"],
      ["/zones/covering-lattes", "/simulateur?projet=cuisine&amp;depuis=barre", "Simuler ma cuisine"],
      ["/prestations/salle-de-bain", "/simulateur?projet=salle-de-bain&amp;depuis=barre", "Simuler ma pièce"],
      ["/prestations/meubles", "/simulateur?projet=meubles&amp;depuis=barre", "Simuler mes meubles"],
      ["/prestations/vitrages", "/contact", "Demander un devis"],
      ["/pro", `#${ANCRE_DEVIS_PRO}`, "Demander un devis"],
    ]) {
      const barre = sur(chemin);
      assert.ok(barre.includes(`href="${href}"`) && barre.includes(`>${libelle}</a>`), `${chemin} : ${barre.match(/<a [^>]*>[^<]*<\/a>/)?.[0]}`);
      assert.equal(barre.split(`class="${classesBouton("principal")}`).length - 1, 1, `${chemin} : un seul rouge`);
    }
  });

  test("montée une fois, dans le gabarit : ni dans le simulateur, ni dans l'espace client, ni sur la désinscription", () => {
    assert.match(lire("app/layout.tsx"), /<HorsEspaceClient>\s*<PiedDePage \/>[\s\S]*?<HorsSimulateur>\s*<BarreDuBas \/>\s*<\/HorsSimulateur>\s*<\/HorsEspaceClient>/);
  });

  test("un seul rouge par écran : chaque bouton rouge d'une page se signale, la barre s'efface quand il est visible", () => {
    const principal = renderToStaticMarkup(createElement(Lien, { href: "/simulateur" } as Parameters<typeof Lien>[0], "Simuler"));
    assert.match(principal, / data-principal=""/);
    assert.match(renderToStaticMarkup(createElement(Bouton, { type: "submit" } as Parameters<typeof Bouton>[0], "Envoyer")), / data-principal=""/);
    for (const variante of ["fort", "clair", "sur-encre", "discret"] as const) assert.doesNotMatch(renderToStaticMarkup(createElement(Lien, { href: "/", variante } as Parameters<typeof Lien>[0], "x")), /data-principal/, variante);
    assert.match(source, /const ACTIONS = "\[data-principal\]";/);
    // Avant le JavaScript : l'ouverture ou un formulaire a son bouton rouge, la barre attend.
    assert.match(html, /\[body:has\(main_:is\(section:first-of-type,form\)_\[data-principal\]\)_&amp;\]:invisible/);
  });

  test("un bouton de page qui double la barre ne s'affiche qu'à partir de 768 px, et ne l'efface pas", () => {
    const double = renderToStaticMarkup(createElement(Lien, { href: "/simulateur", doubleBarre: true } as Parameters<typeof Lien>[0], "Simuler"));
    assert.match(double, /class="[^"]* max-md:hidden"/);
    assert.doesNotMatch(double, /data-principal|doubleBarre/i);
  });

  test("jamais sur un champ ni sur le bouton d'un formulaire : formulaires et champs suivis à sa hauteur, saisie comprise", () => {
    assert.match(source, /const CHAMPS = "form, input, select, textarea";/);
    assert.match(source, /new IntersectionObserver\(constater, \{ rootMargin: HAUTEUR_DE_LA_BARRE \}\)/);
    assert.match(source, /addEventListener\("focusin", relire\)/);
    assert.match(source, /addEventListener\("focusout", relire\)/);
    // Le champ d'une feuille ne compte pas : masquée à la fermeture, la barre ne pourrait pas reprendre le focus.
    assert.match(source, /estChampDeSaisie\([^)]*\) && !!document\.getElementById\("main-content"\)\?\.contains\(document\.activeElement\)/);
  });

  test("un champ où l'on tape : texte, téléphone, e-mail, zone de texte, liste, élément éditable", () => {
    for (const el of [{ tagName: "INPUT" }, { tagName: "INPUT", type: "tel" }, { tagName: "input", type: "email" }, { tagName: "INPUT", type: "number" }, { tagName: "TEXTAREA" }, { tagName: "SELECT" }, { tagName: "DIV", isContentEditable: true }]) assert.equal(estChampDeSaisie(el), true, JSON.stringify(el));
    for (const el of [null, undefined, { tagName: "BODY" }, { tagName: "A" }, { tagName: "BUTTON" }, { tagName: "INPUT", type: "checkbox" }, { tagName: "INPUT", type: "radio" }, { tagName: "INPUT", type: "submit" }, { tagName: "INPUT", type: "range" }, { tagName: "INPUT", type: "file" }]) assert.equal(estChampDeSaisie(el), false, JSON.stringify(el));
  });

  test("le simulateur a sa propre barre d'action : jamais celle du site", () => {
    for (const f of ["Simulateur.tsx", "EcranPiece.tsx", "EcranTeinte.tsx", "EcranGeneration.tsx", "EcranResultat.tsx", "Cadre.tsx"]) assert.doesNotMatch(lire(`app/simulateur/_components/${f}`), /BarreDuBas/, f);
  });
});
