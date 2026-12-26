import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LOCAL_BUSINESS, ServiceSchema } from "@/components/JsonLd";
import { articles } from "@/data/blog-articles";
import { FAQ_GENERALE, FAQ_SIMULATEUR } from "@/data/faq";
import { PRESTATIONS } from "@/data/prestations";
import { VILLES_FRANCE } from "@/data/villes-france";
import { ZONES } from "@/data/zones";
import { ESTIMATIONS, ESTIMATION_CUISINE, PRIX_EXPLICATION, REPERE_PRIX } from "@/lib/offre-legere";
import * as commentCaMarche from "./comment-ca-marche/contenu";
import { GET as llms } from "./llms.txt/route";
import { descriptionVille } from "./zones/textes-seo";

/**
 * Site 4.0 (énoncé, § 2.7) : plus de tarif au mètre, de plage ni de ligne de prix, ni à l'écran, ni dans les balises, ni
 * dans les données structurées, ni dans /llms.txt. Un seul repère au mètre (« Dès 60 € le mètre* »), sur l'accueil ;
 * ailleurs, une grosse fourchette toujours dite « estimation ». Le calcul du simulateur (`lib/estimation.ts`, tarifs du
 * CRM) n'est pas concerné : il ne montre jamais un prix au mètre.
 */
const RACINE = process.cwd();
const AU_METRE = /€\s*\/\s*(?:ml|m²|m\b)|€\s+(?:le|du|par|au)\s+m(?:ètre|²|l\b)|mètres? linéaires? de film|au mètre linéaire|tarifs? publiés?|\b110\s*€/i;
const fichiers = (dossier: string): string[] => readdirSync(path.join(RACINE, dossier), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? fichiers(`${dossier}/${e.name}`) : /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [`${dossier}/${e.name}`] : []));
/** Le texte d'un fichier sans ses commentaires. */
const sansCommentaires = (f: string) => readFileSync(path.join(RACINE, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "");

describe("les prix : ni tarif au mètre, ni plage, ni ligne par surface", () => {
  test("aucun fichier du site n'en écrit, sauf le repère de l'accueil", () => {
    const fautifs = fichiers("src").filter((f) => AU_METRE.test(sansCommentaires(f).replace(REPERE_PRIX, "")));
    assert.deepEqual(fautifs, []);
    assert.deepEqual(fichiers("src").filter((f) => /\bREPERE_PRIX\b/.test(sansCommentaires(f))), ["src/components/accueil/Decouvrir.tsx", "src/lib/offre-legere.ts"], "un seul endroit, avec sa note");
  });

  test("ni les textes, ni les balises, ni les données structurées, ni /llms.txt", async () => {
    const service = renderToStaticMarkup(createElement(ServiceSchema, { name: "n", description: "d", url: "https://coverswap.fr" }));
    const textes: Record<string, string> = {
      guides: JSON.stringify(articles),
      faq: JSON.stringify([FAQ_GENERALE, FAQ_SIMULATEUR]),
      prestations: JSON.stringify(PRESTATIONS),
      zones: JSON.stringify([ZONES, VILLES_FRANCE, descriptionVille("Lattes", "34970")]),
      "comment ça marche": JSON.stringify(commentCaMarche),
      entreprise: JSON.stringify(LOCAL_BUSINESS),
      service,
      llms: await llms().text(),
    };
    for (const [nom, texte] of Object.entries(textes)) assert.doesNotMatch(texte, AU_METRE, nom);
    assert.equal(LOCAL_BUSINESS.priceRange, "Sur devis");
    assert.doesNotMatch(service, /minPrice|maxPrice|priceSpecification|unitText/);
  });

  test("une estimation est toujours dite « estimation »", async () => {
    assert.match(ESTIMATION_CUISINE, /notre estimation/);
    assert.doesNotMatch(PRIX_EXPLICATION, /\d/, "ce qui fait varier le prix, aucun chiffre");
    // Chaque texte servi qui porte un de nos montants porte le mot, dans la même réponse ou le même paragraphe.
    const morceaux = [...FAQ_GENERALE.map((f) => f.a), ...PRESTATIONS.flatMap((p) => [p.descriptionSeo, p.prix.fourchette, p.prix.texte, ...p.intro, ...p.faq.map((f) => f.a)]), ...articles.flatMap((a) => [a.title, a.excerpt, a.content.intro, a.content.conclusion, ...a.content.sections.map((s) => s.text), ...(a.faq ?? []).map((f) => f.a), ...(a.liens ?? []).map((l) => l.libelle)]), ...(await llms().text()).split("\n")];
    const chiffres = morceaux.filter((t) => t.includes(ESTIMATIONS.cuisine) || t.includes(ESTIMATIONS.meuble));
    assert.ok(chiffres.length >= 5);
    for (const t of chiffres) assert.match(t, /estimation/i, t.slice(0, 80));
  });
});
