/**
 * Les phrases du simulateur qui changent avec la pièce ou la zone (site 4.0, lot 4) : « Quelle cuisine voulez-vous voir
 * refaite ? », « Voir ma cuisine en Deep Green », « Vos façades prennent leur teinte ». Écrites à la main (genre, nombre) :
 * un libellé du CRM collé dans une phrase s'accorde mal. Une pièce ou une zone que le CRM ajouterait plus tard a sa phrase
 * de repli. Sur une pièce d'exemple, jamais « ma » ni « vos » : ce n'est pas celle du visiteur. Pur, testé.
 */

export type TextesPiece = { question: string; mienne: string; ressemble: string; note: string; autres: string; ma: string; votre: string; cette: string };

const REPLI_PIECE: TextesPiece = {
  question: "Quelle pièce voulez-vous voir refaite ?",
  mienne: "La mienne",
  ressemble: "Ou une pièce qui ressemble à la vôtre",
  note: "Pièces d'exemple, pour voir le résultat avant d'envoyer la vôtre.",
  autres: "Voir d'autres pièces",
  ma: "ma pièce",
  votre: "votre pièce",
  cette: "cette pièce",
};

const PIECES: Readonly<Record<string, TextesPiece>> = {
  cuisine: {
    question: "Quelle cuisine voulez-vous voir refaite ?",
    mienne: "La mienne",
    ressemble: "Ou une cuisine qui ressemble à la vôtre",
    note: "Cuisines d'exemple, pour voir le résultat avant d'envoyer la vôtre.",
    autres: "Voir d'autres cuisines",
    ma: "ma cuisine",
    votre: "votre cuisine",
    cette: "cette cuisine",
  },
  "salle-de-bain": {
    question: "Quelle salle de bain voulez-vous voir refaite ?",
    mienne: "La mienne",
    ressemble: "Ou une salle de bain qui ressemble à la vôtre",
    note: "Salles de bain d'exemple, pour voir le résultat avant d'envoyer la vôtre.",
    autres: "Voir d'autres salles de bain",
    ma: "ma salle de bain",
    votre: "votre salle de bain",
    cette: "cette salle de bain",
  },
  meubles: {
    question: "Quel meuble voulez-vous voir refait ?",
    mienne: "Le mien",
    ressemble: "Ou un meuble qui ressemble au vôtre",
    note: "Meubles d'exemple, pour voir le résultat avant d'envoyer le vôtre.",
    autres: "Voir d'autres meubles",
    ma: "mon meuble",
    votre: "votre meuble",
    cette: "ce meuble",
  },
  // « ma pièce » plutôt que « mon mur » : le plafond est une des zones.
  "mur-plafond": { ...REPLI_PIECE, question: "Quel mur, quel plafond voulez-vous voir refait ?" },
  professionnel: {
    question: "Quel local voulez-vous voir refait ?",
    mienne: "Le mien",
    ressemble: "Ou un local qui ressemble au vôtre",
    note: "Local d'exemple, pour voir le résultat avant d'envoyer le vôtre.",
    autres: "Voir d'autres locaux",
    ma: "mon local",
    votre: "votre local",
    cette: "ce local",
  },
};

export const textesPiece = (projet: string): TextesPiece => (Object.prototype.hasOwnProperty.call(PIECES, projet) ? PIECES[projet] : REPLI_PIECE);

type TextesZone = { /** Le nom court de l'onglet. */ onglet: string; vos: string; les: string; pluriel?: boolean };

const ZONES: Readonly<Record<string, TextesZone>> = {
  "facades-cuisine": { onglet: "Façades", vos: "vos façades", les: "les façades", pluriel: true },
  "meubles-hauts": { onglet: "Meubles hauts", vos: "vos meubles hauts", les: "les meubles hauts", pluriel: true },
  "meubles-bas": { onglet: "Meubles bas", vos: "vos meubles bas", les: "les meubles bas", pluriel: true },
  "plan-de-travail": { onglet: "Plan de travail", vos: "votre plan de travail", les: "le plan de travail" },
  credence: { onglet: "Crédence", vos: "votre crédence", les: "la crédence" },
  "meuble-vasque": { onglet: "Meuble vasque", vos: "votre meuble vasque", les: "le meuble vasque" },
  "plan-vasque": { onglet: "Plan vasque", vos: "votre plan vasque", les: "le plan vasque" },
  "carrelage-mural": { onglet: "Murs", vos: "vos murs carrelés", les: "les murs carrelés", pluriel: true },
  "tablier-baignoire": { onglet: "Baignoire", vos: "votre tablier de baignoire", les: "le tablier de baignoire" },
  "portes-dressing": { onglet: "Portes", vos: "vos portes", les: "les portes", pluriel: true },
  "meuble-tv": { onglet: "Meuble TV", vos: "votre meuble TV", les: "le meuble TV" },
  "meuble-complet": { onglet: "Commode, buffet", vos: "votre meuble", les: "le meuble" },
  "mur-principal": { onglet: "Mur principal", vos: "votre mur", les: "le mur" },
  "mur-accent": { onglet: "Second mur", vos: "votre second mur", les: "le second mur" },
  plafond: { onglet: "Plafond", vos: "votre plafond", les: "le plafond" },
  "comptoir-habillage": { onglet: "Façade du bar", vos: "la façade de votre bar", les: "la façade du bar" },
  "comptoir-plateau": { onglet: "Plateau du bar", vos: "le plateau de votre bar", les: "le plateau du bar" },
  "mobilier-pro": { onglet: "Mobilier", vos: "votre mobilier", les: "le mobilier" },
  "rangements-pro": { onglet: "Rangements", vos: "vos rangements", les: "les rangements", pluriel: true },
  "habillage-mural": { onglet: "Mur", vos: "votre mur", les: "le mur" },
};

const zoneConnue = (id: string): TextesZone | null => (Object.prototype.hasOwnProperty.call(ZONES, id) ? ZONES[id] : null);

export const ongletDeZone = (zone: { id: string; libelle: string }): string => zoneConnue(zone.id)?.onglet ?? zone.libelle;

/** « Quelle teinte pour vos façades ? » */
export function questionTeinte(zone: { id: string; libelle: string }, exemple = false): string {
  const z = zoneConnue(zone.id);
  return z ? `Quelle teinte pour ${exemple ? z.les : z.vos} ?` : `Quelle teinte ? (${zone.libelle})`;
}

const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** L'étiquette de l'attente : « Vos façades prennent leur teinte… » ; plusieurs zones : « Votre cuisine prend ses teintes… ». */
export function phraseAttente(projet: string, zones: readonly string[], exemple = false): string {
  const seule = zones.length === 1 ? zoneConnue(zones[0]) : null;
  if (seule) return `${majuscule(exemple ? seule.les : seule.vos)} ${seule.pluriel ? "prennent leur" : "prend sa"} teinte…`;
  const p = textesPiece(projet);
  return `${majuscule(exemple ? p.cette : p.votre)} prend ses teintes…`;
}

/** « en Deep Green » ; deux noms : « en Deep Green et Pale Oak » ; davantage : « avec ces 3 teintes ». Un même film sur deux zones ne compte qu'une fois. */
function enTeintes(noms: readonly string[], auPlus: 1 | 2): string {
  const uniques = [...new Set(noms.filter(Boolean))];
  if (uniques.length === 0) return "";
  if (uniques.length > auPlus) return ` avec ces ${uniques.length} teintes`;
  return ` en ${uniques.join(" et ")}`;
}

/** Le bouton de la teinte répète le nom choisi : « Voir ma cuisine en Deep Green » ; deux teintes ne tiennent pas sur un bouton de téléphone. */
export function boutonVoir(projet: string, noms: readonly string[], exemple = false): string {
  const p = textesPiece(projet);
  return `Voir ${exemple ? p.cette : p.ma}${enTeintes(noms, 1)}`;
}

/** Le titre du résultat : « Votre cuisine en Deep Green et Pale Oak ». */
export function titreResultat(projet: string, noms: readonly string[], exemple = false): string {
  const p = textesPiece(projet);
  // « Deep Green » ne se coupe pas en deux lignes ; un nom long le peut, pour tenir sur un petit téléphone.
  const entiers = noms.map((n) => (n.length <= 16 ? n.replaceAll(" ", "\u00a0") : n));
  return `${majuscule(exemple ? p.cette : p.votre)}${enTeintes(entiers, 2)}`;
}

/** Un élément précis touché à l'étape 1 (`elements.ts`) : la question parle de lui. */
const QUESTIONS_ELEMENT: Readonly<Record<string, string>> = {
  "porte-interieure": "Quelle porte voulez-vous voir refaite ?",
  "placard-coulissant": "Quel placard voulez-vous voir refait ?",
  "plan-de-travail": "Quel plan de travail voulez-vous voir refait ?",
  "meuble-vasque": "Quel meuble vasque voulez-vous voir refait ?",
  commode: "Quelle commode voulez-vous voir refaite ?",
  "porte-entree": "Quelle porte d'entrée voulez-vous voir refaite ?",
  refrigerateur: "Quel réfrigérateur voulez-vous voir refait ?",
};

export const questionPiece = (projet: string, element: string | null = null): string => (element && Object.prototype.hasOwnProperty.call(QUESTIONS_ELEMENT, element) ? QUESTIONS_ELEMENT[element] : textesPiece(projet).question);
