#!/usr/bin/env node
/**
 * Vérifie l'image de chaque référence du catalogue (src/data/revetements.json).
 *
 * Cover Styl' renomme parfois ses fichiers (le suffixe change quand une image
 * est redéposée) : l'ancienne adresse répond alors 404 et la carte reste vide.
 * Les références arrêtées (`horsCatalogue`) sont vérifiées aussi, une image d'ambiance
 * pouvant les nommer, mais leurs échecs sont seulement signalés : le fabricant a le droit
 * de retirer leur photo.
 *
 *   node scripts/verifier-catalogue.mjs            liste les images en échec (code de sortie 1 s'il y en a)
 *   node scripts/verifier-catalogue.mjs --reparer  retrouve la nouvelle adresse sur la fiche produit
 *                                                  de coverstyl.com et corrige le fichier de données
 *
 * La réparation ne garde que l'échantillon (`<code>_image_<empreinte>`, en 750 px de large),
 * jamais une photo d'ambiance (`<code>_image_2_…`), et revérifie l'adresse trouvée.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const FICHIER = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "data", "revetements.json");
const HOTE = "https://cms.coverstyl.com/uploads/";
const COLLECTIONS = { bois: "wood", pierre: "stone", beton: "stone", couleur: "color", metal: "metal", textile: "textile", "liege-vegetal": "organic", paillettes: "glitter" };
const AGENT = { "User-Agent": "Mozilla/5.0 (verification du catalogue coverswap.fr)" };
const reparer = process.argv.includes("--reparer");

async function imageValide(url) {
  try {
    const rep = await fetch(url, { headers: AGENT, signal: AbortSignal.timeout(25000) });
    if (!rep.ok) return `HTTP ${rep.status}`;
    const octets = new Uint8Array(await rep.arrayBuffer());
    if (octets.length < 1500) return `fichier trop petit (${octets.length} o)`;
    const jpeg = octets[0] === 0xff && octets[1] === 0xd8;
    const png = octets[0] === 0x89 && octets[1] === 0x50;
    const webp = octets[0] === 0x52 && octets[8] === 0x57;
    return jpeg || png || webp ? null : "contenu qui n'est pas une image";
  } catch (e) {
    return e?.name === "TimeoutError" ? "délai dépassé" : String(e?.message ?? e).slice(0, 80);
  }
}

/** Cherche l'échantillon sur la fiche produit : l'image sans numéro ; les suivantes (`_image_2_…`) sont des photos de pose. */
async function retrouver(ref) {
  const id = ref.id.toLowerCase();
  const essais = [COLLECTIONS[ref.famille], ...Object.values(COLLECTIONS)].filter((c, i, t) => c && t.indexOf(c) === i);
  for (const collection of essais) {
    let html;
    try {
      const rep = await fetch(`https://coverstyl.com/fr/collection/${collection}/${id}/`, { headers: AGENT, signal: AbortSignal.timeout(25000) });
      if (!rep.ok) continue;
      html = await rep.text();
    } catch {
      continue;
    }
    const fichier = new RegExp(`(?<![a-z0-9])${id.replaceAll("-", "[_-]")}_image_[0-9a-f]{8,}\\.(?:jpe?g|png|webp)`, "i").exec(html)?.[0];
    if (!fichier) continue;
    for (const url of [`${HOTE}medium_${fichier}`, `${HOTE}${fichier}`]) if (!(await imageValide(url))) return url;
  }
  return null;
}

async function parLots(liste, taille, fn) {
  const sorties = [];
  for (let i = 0; i < liste.length; i += taille) sorties.push(...(await Promise.all(liste.slice(i, i + taille).map(fn))));
  return sorties;
}

const refs = JSON.parse(readFileSync(FICHIER, "utf8"));
const etats = await parLots(refs, 12, async (ref) => ({ ref, erreur: ref.image ? await imageValide(ref.image) : "pas d'adresse" }));
const enEchec = etats.filter((e) => e.erreur && !e.ref.horsCatalogue);
const arretees = etats.filter((e) => e.ref.horsCatalogue);
const arreteesEnEchec = arretees.filter((e) => e.erreur);
console.log(`${refs.length - arretees.length} références au catalogue vérifiées, ${enEchec.length} image(s) en échec.`);
console.log(`${arretees.length} références arrêtées, ${arreteesEnEchec.length} image(s) disparue(s)${arreteesEnEchec.length ? ` (sans conséquence) : ${arreteesEnEchec.map((e) => e.ref.id).join(", ")}` : ""}.`);

let restantes = 0;
for (const { ref, erreur } of enEchec) {
  if (!reparer) {
    console.log(`  ${ref.id} · ${ref.nom} · ${erreur} · ${ref.image}`);
    restantes++;
    continue;
  }
  const nouvelle = await retrouver(ref);
  if (nouvelle) {
    console.log(`  ${ref.id} · ${ref.nom} · réparée → ${nouvelle}`);
    ref.image = nouvelle;
  } else {
    console.log(`  ${ref.id} · ${ref.nom} · ${erreur} · introuvable chez Cover Styl' : si elle est arrêtée, la marquer "horsCatalogue": true (docs/SUIVI.md) ; sinon, corriger l'adresse à la main`);
    restantes++;
  }
}
if (reparer && enEchec.length > restantes) writeFileSync(FICHIER, JSON.stringify(refs, null, 2) + "\n", "utf8");
process.exit(restantes > 0 ? 1 : 0);
