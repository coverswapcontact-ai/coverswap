#!/usr/bin/env node
/**
 * Le logo, l'icône et les images d'aperçu des liens (SMS, WhatsApp, réseaux ; `IMAGES_DEDIEES`, `src/lib/partage.ts`),
 * composés en HTML et photographiés par le Chromium de Playwright. Couleurs : les jetons de globals.css
 * (`scripts/jetons.mjs`) ; police : celle du site, lue chez Google Fonts comme au build ; photos : la bibliothèque
 * (`public/images/sources`) ; échantillons de /matieres : les vignettes publiques du CRM. Aucune image générée, aucun coût.
 *
 *   node scripts/generate-assets.mjs                    tout
 *   node scripts/generate-assets.mjs partage-matieres   une seule image de partage
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { lireJetons } from "./jetons.mjs";

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const J = lireJetons();
const SEULE = process.argv[2];
const CRM = "https://crm.coverswap.fr";

const photo = (nom) => `data:image/jpeg;base64,${readFileSync(path.join(PUBLIC, "images", "sources", `${nom}.jpg`)).toString("base64")}`;
const losange = (cote) => `<span class="losange" style="width:${cote}px;height:${cote}px"><i style="border-radius:${cote * 0.19}px"></i><b style="font-size:${cote * 0.5}px">C</b></span>`;
const mot = (taille) => `<span style="font-size:${taille}px;font-weight:700;letter-spacing:-.025em">Cover<span style="color:${J.accent}">Swap</span></span>`;
const pilule = (texte, place) => `<span class="pilule" style="${place}">${texte}</span>`;
const image = (nom, place = "") => `<img src="${photo(nom)}" alt="" style="${place}">`;

/** Une image générée porte son étiquette, ici aussi. */
const AMBIANCE = pilule("Ambiance", "left:24px;top:24px");
const ECHANTILLONS = ["AG13", "NF13", "NE31", "RM20", "D1", "Q1", "NE24", "M9", "NF27"];

const PARTAGES = {
  "partage-accueil": {
    titre: "Votre cuisine, transformée en une journée.",
    texte: "On garde vos meubles, on refait leurs façades.",
    visuel: `${image("cuisine-bordeaux-brillante-apres-couleur")}${image("cuisine-bordeaux-brillante-avant", "clip-path:inset(0 50% 0 0)")}<span class="trait"></span>${pilule("Ambiance · avant / après", "left:24px;top:24px")}${pilule("Avant", "left:24px;bottom:24px")}${pilule("Après", "right:24px;bottom:24px")}`,
  },
  "partage-simulateur": { titre: "Votre cuisine, refaite sur votre photo.", texte: "Une photo suffit. Résultat en 1 min 30 environ, gratuit.", visuel: `${image("etape-photo", "object-position:54% 50%")}${AMBIANCE}` },
  "partage-echantillons": { titre: "Les vrais échantillons, chez vous.", texte: "On vient avec les teintes et on prend les mesures. Votre devis sous 48 h.", visuel: `${image("echantillons-table", "object-position:42% 50%")}${AMBIANCE}` },
  "partage-matieres": { titre: "Toutes les matières, à&nbsp;voir en vrai.", texte: "Bois, couleurs unies, pierres, métaux, bétons.", visuel: `<div class="grille">${ECHANTILLONS.map((ref) => `<img src="${CRM}/api/site/echantillons/${ref}?l=320" alt="">`).join("")}</div>` },
  "partage-espace": { titre: "Votre espace CoverSwap.", texte: "Vos simulations, votre devis et vos échantillons, au même endroit.", visuel: `${image("detail-chant", "object-position:46% 50%")}${AMBIANCE}` },
};

const document = (largeur, hauteur, corps) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Radio+Canada+Big:wght@400..700&display=block">
<style>
*{box-sizing:border-box;margin:0}body{width:${largeur}px;height:${hauteur}px;overflow:hidden;color:${J.encre};font-family:"Radio Canada Big",sans-serif}
.losange{position:relative;display:inline-block}.losange i{position:absolute;inset:9.5%;transform:rotate(45deg);background:${J.accent}}.losange b{position:absolute;inset:0;display:grid;place-items:center;font-weight:700;color:${J.blanc}}
.fond{height:100%;background:${J.fond}}.logo{display:flex;align-items:center;gap:14px}.partage{display:grid;grid-template-columns:560px 1fr;height:100%}.texte{display:flex;flex-direction:column;justify-content:space-between;padding:56px 48px 52px 64px}
h1{font-size:60px;line-height:1.04;font-weight:700;letter-spacing:-.03em}p{margin-top:22px;font-size:27px;line-height:1.35;color:${J["encre-2"]}}
.visuel{position:relative;overflow:hidden;background:${J["fond-2"]}}.visuel>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.trait{position:absolute;inset:0 auto 0 50%;width:5px;margin-left:-2.5px;background:${J.fond}}
.pilule{position:absolute;padding:11px 18px;border-radius:99px;background:color-mix(in srgb,${J.encre} 72%,transparent);color:${J.blanc};font-size:22px;line-height:1;font-weight:600}
.grille{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:10px;height:100%}.grille img{width:100%;height:100%;object-fit:cover;min-height:0}
</style>${corps}`;

const navigateur = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
try {
  const page = await navigateur.newPage();
  const photographier = async (largeur, hauteur, corps) => {
    await page.setViewportSize({ width: largeur, height: hauteur });
    await page.setContent(document(largeur, hauteur, corps), { waitUntil: "networkidle" });
    const pret = await page.evaluate(async () => {
      await window.document.fonts.ready;
      return window.document.fonts.check('700 20px "Radio Canada Big"') && [...window.document.images].every((i) => i.complete && i.naturalWidth > 0);
    });
    if (!pret) throw new Error("la police ou une image n'a pas été lue : rien n'est écrit");
    return sharp(await page.screenshot({ omitBackground: true }));
  };
  const ecrire = async (rendu, ...chemin) => {
    await rendu.toFile(path.join(PUBLIC, ...chemin));
    console.log(`  public/${chemin.join("/")}`);
  };

  for (const [nom, { titre, texte, visuel }] of Object.entries(PARTAGES)) {
    if (SEULE && nom !== SEULE) continue;
    const corps = `<div class="fond partage"><div class="texte"><div class="logo">${losange(52)}${mot(36)}</div><div><h1>${titre}</h1><p>${texte}</p></div><strong style="font-size:24px">coverswap.fr</strong></div><div class="visuel">${visuel}</div></div>`;
    const rendu = (await photographier(1200, 630, corps)).jpeg({ quality: 84, mozjpeg: true });
    await ecrire(rendu, "images", "partage", `${nom}.jpg`);
    // L'ancienne adresse de l'image du site : de vieux partages la citent.
    if (nom === "partage-accueil") await ecrire(rendu, "og-image.jpg");
  }
  if (!SEULE) await ecrire((await photographier(512, 512, `<div class="fond" style="display:grid;place-content:center;justify-items:center;gap:34px">${losange(250)}${mot(72)}</div>`)).png({ compressionLevel: 9 }), "logo.png");
  // L'onglet : le losange seul, sur fond transparent (le mot ne se lit pas à cette taille). Le navigateur la demande à chaque page : ≈ 2 Ko.
  if (!SEULE) await ecrire((await photographier(256, 256, `<div style="height:100%;display:grid;place-content:center">${losange(218)}</div>`)).resize(64, 64).png({ compressionLevel: 9 }), "icone-64.png");
} finally {
  await navigateur.close();
}
