/**
 * Recherche d'une finition en français pour le simulateur : les noms du
 * catalogue Cover Styl' sont en anglais (« Walnut Ash », « Ultra Black »), le
 * visiteur tape « noyer » ou « noir mat ». Chaque mot tapé doit commencer un
 * mot du nom, de la référence, de la famille ou des étiquettes — ou de sa
 * traduction. Sans accents ; un début de mot suffit (« noy » → noyer), mais
 * « vert » ne trouve pas « travertine ».
 * (Le CRM a la même recherche pour son simulateur : src/lib/simulateur/recherche-teintes.ts.)
 */

const SYNONYMES: Record<string, string[]> = {
  chene: ["oak"],
  noyer: ["walnut"],
  frene: ["ash"],
  pin: ["pine"],
  erable: ["maple"],
  cerisier: ["cherry"],
  hetre: ["beech"],
  bouleau: ["birch"],
  teck: ["teak"],
  ebene: ["ebony"],
  bambou: ["bamboo"],
  orme: ["elm"],
  olivier: ["olive"],
  marbre: ["marble", "statuary", "marquina", "calacatta", "carrara", "onyx"],
  pierre: ["stone", "slate", "granite", "travertine"],
  ardoise: ["slate"],
  granit: ["granite"],
  travertin: ["travertine"],
  beton: ["concrete", "cement"],
  ciment: ["cement", "concrete"],
  brique: ["brick"],
  terre: ["terracotta"],
  cuite: ["terracotta"],
  blanc: ["white", "eggshell", "marshmallow"],
  noir: ["black"],
  gris: ["grey", "gray"],
  creme: ["cream"],
  bleu: ["blue", "navy", "ocean", "indigo", "lagoon"],
  vert: ["green", "sage", "olive", "mint", "moss", "agave"],
  sauge: ["sage"],
  kaki: ["khaki", "olive"],
  anthracite: ["anthracite", "graphite", "charcoal"],
  ivoire: ["ivory"],
  rouge: ["red", "bordeaux"],
  jaune: ["yellow"],
  rose: ["pink"],
  marron: ["brown"],
  brun: ["brown"],
  dore: ["gold"],
  argent: ["silver"],
  cuivre: ["copper"],
  laiton: ["brass"],
  acier: ["steel"],
  inox: ["stainless", "steel"],
  rouille: ["rust", "corten"],
  brillant: ["gloss", "lacquer", "shiny"],
  laque: ["lacquer", "gloss"],
  cuir: ["leather"],
  liege: ["cork"],
  mousse: ["moss"],
  ecorce: ["bark"],
  paille: ["straw"],
  miroir: ["mirror"],
  renforce: ["resistant"],
  lin: ["linen"],
  tissu: ["fabric", "textile"],
  paillettes: ["glitter", "disco"],
  clair: ["light", "pale"],
  fonce: ["dark"],
};

/** « mat » : presque tout le catalogue l'est — tout ce qui ne brille pas. */
const MOTS_MAT = new Set(["mat", "mate", "matte", "mats"]);
const BRILLANT = /gloss|lacquer|shiny|brillant|chrom|mirror|miroir|glitter|disco|paillet/;

export function sansAccents(texte: string): string {
  return texte.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Les formes à chercher pour un mot tapé : lui-même, son singulier (« pierres »), et les traductions des mots français qu'il commence (« chênes » vaut « chêne »). */
function formes(saisi: string): string[] {
  const mot = saisi.length > 4 ? saisi.replace(/s$/, "") : saisi;
  const liste = [saisi, mot];
  for (const [francais, anglais] of Object.entries(SYNONYMES)) {
    if (francais === mot || (mot.length >= 3 && francais.startsWith(mot))) liste.push(...anglais);
  }
  return liste;
}

export function correspondRecherche(r: { id: string; nom: string; famille: string; categorie?: string; finition?: string; tags: string[] }, recherche: string): boolean {
  const mots = sansAccents(recherche).split(/[^a-z0-9]+/).filter(Boolean);
  if (mots.length === 0) return true;
  const texte = sansAccents(`${r.id} ${r.nom} ${r.famille} ${r.categorie ?? ""} ${r.finition ?? ""} ${r.tags.join(" ")}`);
  const motsDuTexte = texte.split(/[^a-z0-9]+/).filter(Boolean);
  return mots.every((mot) => (MOTS_MAT.has(mot) ? !BRILLANT.test(texte) : formes(mot).some((forme) => motsDuTexte.some((m) => m.startsWith(forme)))));
}
