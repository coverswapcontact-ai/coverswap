import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { createElement } from "react";
import { renderToReadableStream } from "react-dom/server";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { GET as llms } from "@/app/llms.txt/route";
import sitemap from "@/app/sitemap";
import { LOCAL_BUSINESS } from "@/components/JsonLd";
import { REPERES_ACCUEIL } from "@/components/accueil/sections";
import { articles } from "@/data/blog-articles";
import { FABRICANT_EN_PETIT } from "@/data/faits-fabricant";
import { FAQ_GENERALE, FAQ_SIMULATEUR, QUESTIONS_ACCUEIL } from "@/data/faq";
import { PRESTATIONS } from "@/data/prestations";
import { VILLES_FRANCE } from "@/data/villes-france";
import { ZONES } from "@/data/zones";
import { OBJECTIONS } from "@/app/comment-ca-marche/contenu";
import { airDeLaFiche, airMesure, classeDeFeu, feuDeLaFiche, mentionsDeLaFiche } from "@/lib/air-et-feu";
import { CATALOGUE } from "@/lib/catalogue";
import { TEXTES_FAMILLES } from "@/data/textes-familles";
import { ENTREPRISE } from "@/lib/entreprise";
import { ACOMPTE_POURCENT, GARANTIE_ANS, GARANTIE_DETAIL, GARANTIE_PHRASE, PRES_DES_PLAQUES, RETRAIT_SELON_SUPPORT } from "@/lib/offre";

/**
 * Ce que le site n'a pas le droit d'affirmer (27/12/2026 ; règles : docs/DESIGN.md, « Ce qu'on affirme ») : une garantie
 * de la pose ou de plus de dix ans, une référence « haute température », un retrait sans condition, un acompte de 30 %,
 * une adresse mail qui n'est plus lue, un texte à compléter. Relu dans les sources ET dans les pages rendues du plan du
 * site, données structurées comprises : une phrase peut venir d'une constante.
 */
const INTERDITS: [string, RegExp][] = [
  ["garantie de 15 ans", /\b15 ans\b|quinze ans de garantie|garanti\w* quinze ans|garantie (?:fabricant )?étendue/i],
  ["référence prévue pour la chaleur", /hautes? températures?|prévues? pour la chaleur|résist\w+ à la chaleur/i],
  ["retrait sans condition", /état d['’]origine|état initial|sans (?:aucune |laisser de )?traces?\b|sans résidu/i],
  ["pose garantie", /\bpose(?: \w+)? garantie?s?\b|garantie? (?:sur|de) la pose|films? et (?:leur |la )?pose (?:sont )?garanti|garantie? \S+ (?:ans )?sur les films et la pose|nous (?:vous )?garantissons|la pose et sa garantie/i],
  ["durée de vie égale à la garantie", /au moins la durée de sa garantie|toute la durée de sa garantie/i],
  ["produit ménager", /(?:produit|nettoyant) ménager/i],
  ["sans solvant", /sans solvant|pas de solvant, pose/i],
  ["film épais", /film (?:adhésif )?épais/i],
  ["acompte de 30 %", /acompte[^.]{0,80}\b(?:30|trente)\s?(?:%|pour cent)|\b(?:30|trente)\s?(?:%|pour cent)[^.]{0,40}acompte/i],
  ["ancienne adresse mail", /contact@coverswap\.fr/i],
  ["texte à compléter", /\[à compléter/i],
  ["assurance professionnelle", /assurance professionnelle|nom de l['’]assureur/i],
  ["nombre de matières écrit à la main", /\b497 (?:matières|références|films)|cinq cents références|près de 500/i],
];
/** Les mentions officielles (27/12/2026, règle de Lucas) : en petit, au bas des fiches, au bas d'UN guide, dans la FAQ. Nulle part ailleurs. */
const MENTIONS = /\bA\+|B[\s-]?Corp|marquage CE|EN[\s-]?13501|\b[BCD]-s[123],\s?d[012]\b|\b(?:40|quarante) ans\b|NF P 92/i;
const GUIDE_DES_MENTIONS = "garder-ses-meubles-sans-les-jeter";
const NOMBRES = "nombre de matières écrit à la main";

/** Les phrases fautives d'un texte : un interdit, un « sans abîmer » sans l'état du support, un « 10 ans » sans le film. */
function constats(texte: string, sauf: string[] = []): string[] {
  const liste = INTERDITS.filter(([nom]) => !sauf.includes(nom)).flatMap(([nom, motif]) => {
    const trouve = texte.match(motif);
    return trouve ? [`${nom} : « ${texte.slice(Math.max(0, trouve.index! - 40), trouve.index! + 80)} »`] : [];
  });
  for (const phrase of texte.split(/(?<=[.!?])\s+/)) {
    if (/sans abîmer/i.test(phrase) && !/en bon état/i.test(phrase) && !/sans abîmer le support \?/i.test(phrase)) liste.push(`retrait non nuancé : « ${phrase.slice(-120)} »`);
  }
  for (const m of texte.matchAll(/garanti\w*[^.\d]{0,20}\b10 ans/gi)) {
    const autour = texte.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40);
    if (!/film|revêtement|Cover Styl|fabricant/i.test(autour)) liste.push(`« 10 ans » sans dire que c'est le film : « ${autour} »`);
  }
  return liste;
}

const SRC = path.join(process.cwd(), "src");
const sources = (dossier: string): string[] =>
  readdirSync(dossier, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sources(path.join(dossier, e.name)) : /(?<!\.test)\.tsx?$/.test(e.name) ? [path.join(dossier, e.name)] : []));
const sansCommentaires = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");
const enTexte = (html: string) => html.replace(/&#x27;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").split(String.fromCharCode(160)).join(" ").split(String.fromCharCode(8239)).join(" ");

const ROUTEUR = { back() {}, forward() {}, refresh() {}, hmrRefresh() {}, push() {}, replace() {}, prefetch() {} };
const fetchOrigine = globalThis.fetch;
before(() => {
  globalThis.fetch = (async (url: string | URL) => (String(url).endsWith("/api/site/publications") ? new Response(JSON.stringify({ publications: [] }), { status: 200 }) : new Response("{}", { status: 404 }))) as typeof fetch;
});
after(() => {
  globalThis.fetch = fetchOrigine;
});

type Module = { default: (p?: unknown) => unknown; metadata?: unknown; generateMetadata?: (p?: unknown) => unknown };
function pageDeLAdresse(chemin: string): { module: string; props?: Record<string, unknown> } {
  const params = (p: Record<string, string>) => ({ params: Promise.resolve(p) });
  const [premier, deuxieme, troisieme] = chemin.split("/").filter(Boolean);
  if (!premier) return { module: "@/app/page" };
  if (premier === "matieres" && troisieme) return { module: "@/app/matieres/[famille]/[ref]/page", props: params({ famille: deuxieme, ref: troisieme }) };
  if (premier === "matieres" && deuxieme) return { module: "@/app/matieres/[famille]/page", props: params({ famille: deuxieme }) };
  if (["prestations", "zones", "blog"].includes(premier) && deuxieme) return { module: `@/app/${premier}/[slug]/page`, props: params({ slug: deuxieme }) };
  if (premier === "renovation-cuisine" && deuxieme) return { module: "@/app/renovation-cuisine/[ville]/page", props: params({ ville: deuxieme }) };
  return { module: `@/app/${premier}/page` };
}

/** Le texte visible, puis tout le reste (métadonnées, textes alternatifs, données structurées). */
async function rendre(chemin: string): Promise<string> {
  const { module, props } = pageDeLAdresse(chemin);
  const page = (await import(module)) as Module;
  const flux = await renderToReadableStream(createElement(AppRouterContext.Provider, { value: ROUTEUR as never }, (await page.default(props)) as never));
  await flux.allReady;
  const html = await new Response(flux).text();
  const visible = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<!-- -->/g, "").replace(/<\/?(?:strong|b|em|a|span)\b[^>]*>/g, "").replace(/<[^>]+>/g, " ");
  const meta = JSON.stringify(page.generateMetadata ? await page.generateMetadata(props) : (page.metadata ?? {}));
  return enTexte([visible, meta, html].join("\n. ")).replace(/\s+/g, " ");
}

describe("ce que le site affirme", () => {
  test("le contrôle attrape les anciennes phrases, et laisse passer les nouvelles", () => {
    for (const avant of [
      "certaines références haute température ont une garantie fabricant étendue",
      "les références prévues pour les hautes températures",
      "le support retrouve son état d'origine",
      "Retrait à chaud, sans trace.",
      "Le film se retire à chaud sans abîmer le support.",
      "Les films et pose sont garantis 10 ans",
      "La pose est garantie 10 ans.",
      "pose garantie 10 ans",
      "Le covering est garanti 10 ans.",
      "l'acompte est de 30 % à la signature",
      "un nettoyant ménager sans solvant",
      "Un film adhésif épais et texturé",
      "écrire à contact@coverswap.fr",
    ]) assert.notDeepEqual(constats(avant), [], avant);
    assert.deepEqual(constats([GARANTIE_PHRASE, GARANTIE_DETAIL, PRES_DES_PLAQUES, RETRAIT_SELON_SUPPORT, `acompte de ${ACOMPTE_POURCENT} % minimum`, "valable 30 jours"].join(" ")), []);
  });

  test("les sources, hors commentaires et essais", () => {
    const fautes = sources(SRC).flatMap((f) => {
      const code = sansCommentaires(readFileSync(f, "utf8"));
      return INTERDITS.filter(([, motif]) => motif.test(code)).map(([nom]) => `${path.relative(SRC, f)} : ${nom}`);
    });
    // Une demande que le client peut écrire lui-même, dans le champ d'exemple de l'espace : ce n'est pas une promesse.
    assert.deepEqual(fautes.filter((f) => !(f.includes("EtapeProjet") && f.endsWith("référence prévue pour la chaleur"))), []);
  });

  test("les valeurs : 10 ans du fabricant, 40 % à la signature, l'adresse lue", () => {
    assert.equal(GARANTIE_ANS, 10);
    assert.equal(ACOMPTE_POURCENT, 40);
    assert.equal(ENTREPRISE.email, "coverswap.contact@gmail.com");
    assert.ok(JSON.stringify(LOCAL_BUSINESS).includes(ENTREPRISE.email));
    assert.deepEqual(REPERES_ACCUEIL.at(-1), { valeur: "10 ans", texte: "garantie Cover Styl'" });
    assert.ok(FAQ_GENERALE.some((q) => q.a.startsWith(GARANTIE_DETAIL)) && FAQ_GENERALE.some((q) => q.a === RETRAIT_SELON_SUPPORT));
  });

  test("les nombres des familles sont comptés dans le catalogue", () => {
    for (const [famille, t] of Object.entries(TEXTES_FAMILLES)) {
      const nombre = String(CATALOGUE.filter((r) => r.famille === famille).length);
      assert.ok(t.titreSeo.includes(` ${nombre} `), famille);
    }
  });

  test("les pages rendues du plan du site (texte, métadonnées, données structurées) et /llms.txt", async () => {
    const fautes: string[] = [];
    for (const { url } of sitemap()) {
      const chemin = url.slice(ENTREPRISE.site.length) || "/";
      // Un nombre lu dans les données est permis à l'écran : ce contrôle-là ne vaut que pour les sources.
      for (const c of constats(await rendre(chemin), [NOMBRES])) fautes.push(`${chemin} — ${c}`);
    }
    for (const c of constats(await llms().text(), [NOMBRES])) fautes.push(`/llms.txt — ${c}`);
    assert.deepEqual([...new Set(fautes)], []);
  });

  test("les mentions officielles : le bas des fiches, le bas d'un guide et la FAQ, jamais l'accueil ni une page principale", async () => {
    assert.match("classé A+", MENTIONS);
    assert.match(FABRICANT_EN_PETIT, MENTIONS);
    const avec: string[] = [];
    const pages = new Set(sitemap().map(({ url }) => url.slice(ENTREPRISE.site.length) || "/"));
    for (const chemin of pages) if (MENTIONS.test(await rendre(chemin))) avec.push(chemin);
    assert.deepEqual(avec.filter((c) => !/^\/matieres\/[^/]+\/[^/]+$/.test(c)).sort(), [`/blog/${GUIDE_DES_MENTIONS}`, "/comment-ca-marche"]);
    assert.deepEqual(articles.filter((a) => a.mentions).map((a) => a.slug), [GUIDE_DES_MENTIONS]);
    for (const q of QUESTIONS_ACCUEIL) assert.doesNotMatch(q.a, MENTIONS, q.q);
    assert.doesNotMatch(await llms().text(), MENTIONS);
    // Sur une fiche : une fois, en petit, après le dernier appel ; plus haut, les mots du client.
    const fiche = await rendre("/matieres/couleur/J4");
    const visible = fiche.slice(0, fiche.indexOf("<"));
    assert.ok(visible.search(MENTIONS) > visible.lastIndexOf("La voir en vrai chez moi"), "les mentions viennent en dernier");
    assert.match(fiche, /<p class="[^"]*text-\[13px\][^"]*" data-mentions="J4">/);
  });

  test("l'air et le feu : rien d'affirmé sans la fiche du fabricant", () => {
    // 393 références mesurées A+, 61 sans mesure publiée (relevé du 27/12/2026) ; toutes ont un classement au feu.
    const sansMesure = CATALOGUE.filter((m) => !airMesure(m.id)).map((m) => m.id);
    assert.equal(sansMesure.length, 61);
    for (const ref of ["HR-AA14", "XL-WHITE", "NL34", "R5", "NP03", "LP01"]) assert.ok(sansMesure.includes(ref), ref);
    for (const ref of sansMesure) {
      assert.match(airDeLaFiche(ref), /^Le fabricant n'a pas publié de mesure/);
      assert.doesNotMatch(mentionsDeLaFiche(ref), /A\+/, ref);
    }
    for (const m of CATALOGUE) {
      assert.ok(classeDeFeu(m.id) && feuDeLaFiche(m.id), `${m.id} : classement au feu`);
      assert.doesNotMatch(`${airDeLaFiche(m.id)} ${feuDeLaFiche(m.id)}`, MENTIONS, m.id);
      assert.doesNotMatch(`${airDeLaFiche(m.id)} ${feuDeLaFiche(m.id)}`, /sans (?:odeur|danger)|ignifug|ininflammable|incombustible/i);
    }
    assert.deepEqual(["J4", "PF-K1", "R5", "WI01", "LP01"].map(classeDeFeu), ["C-s2,d0", "B-s1,d0", "D-s1,d0", "D-s2,d0", "M1"]);
    // Ce que les guides et la FAQ disent des deux gammes.
    const gamme = (prefixe: string) => CATALOGUE.filter((m) => m.id.startsWith(prefixe));
    assert.deepEqual([gamme("PF-").length, gamme("HR-").length], [15, 12]);
    assert.ok(gamme("PF-").every((m) => m.garantieAns === 5 && m.residusAuRetrait));
    assert.deepEqual([...new Set(gamme("HR-").map((m) => m.famille))].sort(), ["beton", "bois", "couleur", "pierre"]);
  });

  test("une question n'a qu'une réponse sur tout le site", () => {
    const toutes = [...FAQ_GENERALE, ...FAQ_SIMULATEUR, ...OBJECTIONS, ...PRESTATIONS.flatMap((p) => p.faq), ...ZONES.flatMap((z) => z.faqLocale), ...VILLES_FRANCE.flatMap((v) => v.faq), ...articles.flatMap((a) => a.faq ?? [])];
    const reponses = new Map<string, Set<string>>();
    for (const { q, a } of toutes) reponses.set(q.toLowerCase(), (reponses.get(q.toLowerCase()) ?? new Set()).add(a));
    assert.deepEqual([...reponses].filter(([, a]) => a.size > 1).map(([q]) => q), []);
  });

  test("pages légales : ni assurance, ni texte à compléter ; les garanties légales restent", async () => {
    const [mentions, cgv] = [await rendre("/mentions-legales"), await rendre("/cgv")];
    assert.doesNotMatch(mentions, /assur(?:eur|ance)/i);
    assert.doesNotMatch(cgv, /assur(?:eur|ance)/i);
    for (const garde of ["vices cachés", "au sol et en extérieur", "par Cover Styl', son fabricant", "40 % au minimum"]) assert.ok(cgv.includes(garde), garde);
  });
});
