import assert from "node:assert/strict";
import { describe, test } from "node:test";
import nextConfig from "../../next.config";
import { articles } from "@/data/blog-articles";
import { ZONES, getZoneSlug } from "@/data/zones";
import { GET as llms } from "./llms.txt/route";
import robots from "./robots";
import { VILLES_FRANCE } from "@/data/villes-france";
import { DATE_DECEMBRE } from "@/app/sitemap";
import sitemap from "./sitemap";

/**
 * Mission 16 (partie 5) — le sitemap, robots.txt et llms.txt : les six pages du tunnel, les pages par pièce, les 8
 * pages locales et leur index, les guides, les pages légales ; aucune adresse redirigée ; robots ferme l'API,
 * l'espace client et la désinscription.
 * Site 3.0 (lot D5) : les familles de matières et les fiches indexées, écrites EN DUR (jamais reconstruites
 * par `fichesIndexees()`) ; aucune fiche en `noindex` ; llms.txt liste les familles.
 */

/** Les huit pages de famille (lot D3 ; liège et végétal depuis décembre 2026). */
const FAMILLES = ["bois", "couleur", "textile", "pierre", "metal", "beton", "paillettes", "liege-vegetal"].map((f) => `/matieres/${f}`);

/** Les 47 fiches indexées (lot D1 : les 44 matières du catalogue vues dans une ambiance, plus les vedettes NF27, J3, Q1). */
const FICHES = [
  ...["AA14", "AG14", "AL26", "B4", "D1", "I14", "NE68", "NF27", "NH15"].map((r) => `/matieres/bois/${r}`),
  ...["J3", "K1", "K4", "K6", "M10", "M6", "M9", "NE55", "NE56", "NE83", "NF04", "NF13", "NF14", "NH21", "NH22", "NH26", "NH27", "NH28", "NH29", "RM01", "RM02", "RM16", "RM19", "RM20", "RM21", "RM23", "RM26", "RM29", "RM30"].map((r) => `/matieres/couleur/${r}`),
  ...["MK15", "NE31", "NE71", "NH38", "NH47", "U50"].map((r) => `/matieres/pierre/${r}`),
  ...["NE24", "NH12"].map((r) => `/matieres/beton/${r}`),
  "/matieres/metal/Q1",
];

const BASE = "https://coverswap.fr";
const chemins = () => sitemap().map((e) => e.url.replace(BASE, "") || "/");

describe("sitemap.xml", () => {
  test("aucune adresse redirigée, aucune page privée", async () => {
    const redirigees = ((await nextConfig.redirects?.()) ?? []).map((r) => r.source);
    const urls = chemins();
    for (const source of [...redirigees, "/devis", "/blog", "/prestations", "/revetements", "/prestations/professionnel"]) assert.ok(!urls.includes(source), source);
    for (const u of urls) assert.ok(!/^\/(e\/|api\/|desinscription)/.test(u), u);
    assert.equal(new Set(urls).size, urls.length, "une adresse, une entrée");
    for (const e of sitemap()) assert.ok(e.url.startsWith(BASE), e.url);
  });

  test("toutes les pages présentes : tunnel, pièces, zones, guides, légales", () => {
    const urls = chemins();
    const attendues = [
      "/",
      "/simulateur",
      "/matieres",
      "/realisations",
      "/inspirations",
      "/comment-ca-marche",
      "/pro",
      "/contact",
      "/prestations/cuisine",
      "/prestations/salle-de-bain",
      "/prestations/meubles",
      "/prestations/vitrages",
      "/zones",
      ...ZONES.map((z) => `/zones/${getZoneSlug(z)}`),
      // Mission de décembre 2026 (lot 11) : les grandes villes de France.
      ...VILLES_FRANCE.map((v) => `/renovation-cuisine/${v.slug}`),
      ...articles.map((a) => `/blog/${a.slug}`),
      ...FAMILLES,
      ...FICHES,
      "/cgv",
      "/mentions-legales",
      "/politique-confidentialite",
    ];
    assert.deepEqual([...urls].sort(), [...attendues].sort());
    assert.equal(ZONES.length, 18, "mission de décembre : 8 + 5 communes de l'Hérault + 5 du Grand Nancy");
    assert.equal(urls.length, 127, "36 pages, 10 villes ajoutées, 20 grandes villes, 6 guides, 8 familles, 47 fiches");
  });

  test("lot D5 : les familles et les fiches indexées, aucune autre fiche", () => {
    const urls = chemins();
    assert.equal(FAMILLES.length, 8);
    assert.equal(FICHES.length, 47);
    for (const u of ["/matieres/couleur/NF13", "/matieres/bois/D1", "/matieres/pierre/NE31", "/matieres/metal/Q1", "/matieres/bois/NF27", "/matieres/couleur/J3", ...FAMILLES]) assert.ok(urls.includes(u), u);
    // Absentes : deux fiches non indexées (Brown Wenge A1, Hard Silver Q2), une arrêtée (AG13), AF02 (vue seulement dans une photo utile), l'ancienne adresse.
    for (const u of ["/matieres/bois/A1", "/matieres/metal/Q2", "/matieres/bois/AG13", "/matieres/bois/AF02", "/matieres?ref=NF13"]) assert.ok(!urls.includes(u), u);
    assert.equal(urls.filter((u) => /^\/matieres\/[a-z-]+\/[A-Z0-9-]+$/.test(u)).length, 47);
    for (const e of sitemap().filter((x) => x.url.includes("/matieres/"))) {
      assert.equal((e.lastModified as Date).toISOString(), "2026-12-27T00:00:00.000Z", e.url);
      assert.equal(e.priority, /\/matieres\/[a-z-]+\/[A-Z0-9-]+$/.test(e.url) ? 0.5 : 0.7, e.url);
    }
  });

  test("dates : le jour de la mise en ligne du site 3.0 pour les pages (lot G2), la date de modification pour les guides", () => {
    for (const e of sitemap().filter((x) => !x.url.includes("/matieres/"))) {
      const guide = articles.find((a) => e.url.endsWith(`/blog/${a.slug}`));
      // Mission de décembre 2026 : les pages ajoutées ce jour-là (villes de l'Hérault et du Grand Nancy, grandes villes) portent leur date.
      const ajoutee = e.url.includes("/renovation-cuisine/") || ZONES.some((z) => z.secteur === "NANCY" && e.url.endsWith(getZoneSlug(z))) || ["palavas-les-flots", "grabels", "juvignac", "saint-jean-de-vedas", "lunel"].some((s) => e.url.endsWith(`covering-${s}`));
      // 27/12/2026 : seules les pages dont la FAQ a changé avancent leur date.
      const modifiee = ["/comment-ca-marche", "/prestations/cuisine", "/prestations/salle-de-bain", "/prestations/meubles"].some((c) => e.url.endsWith(c));
      assert.equal((e.lastModified as Date).toISOString(), modifiee ? "2026-12-27T00:00:00.000Z" : guide ? new Date(guide.dateModifiedIso).toISOString() : ajoutee ? DATE_DECEMBRE.toISOString() : "2026-10-06T00:00:00.000Z", e.url);
    }
  });
});

describe("robots.txt et llms.txt", () => {
  test("robots : tout ouvert sauf l'API, l'espace client et la désinscription ; le sitemap absolu", () => {
    const r = robots();
    const regles = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    assert.equal(regles.allow, "/");
    assert.deepEqual(regles.disallow, ["/api/", "/e/", "/desinscription"]);
    assert.equal(r.sitemap, `${BASE}/sitemap.xml`);
    // Mission de décembre (lot 11) : les robots des IA autorisés explicitement, avec les mêmes exclusions.
    const ia = Array.isArray(r.rules) ? r.rules[1] : null;
    assert.ok(ia && Array.isArray(ia.userAgent));
    for (const robot of ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Google-Extended"]) assert.ok((ia!.userAgent as string[]).includes(robot), robot);
    assert.deepEqual([ia!.allow, ia!.disallow], ["/", ["/api/", "/e/", "/desinscription"]]);
  });

  test("llms.txt : les nouvelles pages, aucune adresse redirigée", async () => {
    const texte = await llms().text();
    for (const page of ["/simulateur", "/matieres", "/realisations", "/comment-ca-marche", "/pro", "/contact", "/zones", "/prestations/cuisine", "/prestations/vitrages", "/comment-ca-marche#faq", "/cgv"]) assert.ok(texte.includes(`${BASE}${page}`), page);
    for (const a of articles) assert.ok(texte.includes(`${BASE}/blog/${a.slug}`), a.slug);
    for (const z of ZONES) assert.ok(texte.includes(`${BASE}/zones/${getZoneSlug(z)}`), z.ville);
    assert.doesNotMatch(texte, /coverswap\.fr\/(devis|revetements|blog|prestations|prestations\/professionnel|#faq)(\)|\s|$)/);
    assert.match(texte, /bois \(\d+\)/, "les familles du catalogue et leurs nombres");
    // Lot D5 : les pages de famille, et l'adresse d'une fiche.
    for (const f of FAMILLES) assert.ok(texte.includes(`${BASE}${f})`), f);
    assert.ok(texte.includes("## Familles de matières"));
    assert.ok(texte.includes(`${BASE}/matieres/couleur/NF13`), "l'exemple de fiche");
  });
});
