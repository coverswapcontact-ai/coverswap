/**
 * « Être rappelé » : les moments proposés, en heure de Paris quel que soit le fuseau du téléphone. Les règles sont
 * celles du CRM (`crm/src/lib/commercial/quand.ts › rappelDuCreneau`), qui date le rappel à la réception :
 *  - « Dès que possible » (site 4.0) : en semaine, le quart d'heure qui suit, cinq minutes au moins après la demande ;
 *    avant 9 h, 9 h le jour même ; à 19 h ou après, ou le week-end, 9 h le prochain jour de semaine ;
 *  - « Ce soir 18 h », « Demain 10 h », « Demain 18 h » : « ce soir » après 17 h 30 devient demain 18 h ; un samedi ou un
 *    dimanche passe au lundi, même heure.
 * Le site n'envoie que le CODE du créneau ; il calcule ici les libellés (« Lundi 10 h » le week-end) et la phrase de
 * confirmation. « Choisir un autre moment » (mission 2027) : un jour ouvré et un moment, plus bas. Pur, sans DOM.
 */

/** Les trois créneaux à heure fixe. */
const CRENEAUX_A_HEURE_FIXE = ["ce-soir-18h", "demain-10h", "demain-18h"] as const;
/** Tous les codes que le CRM accepte. */
export const CRENEAUX_RAPPEL = ["des-que-possible", ...CRENEAUX_A_HEURE_FIXE] as const;
export type CreneauRappel = (typeof CRENEAUX_RAPPEL)[number];
export type OptionRappel = { code: CreneauRappel; libelle: string; le: Date };

export function estCreneauRappel(valeur: unknown): valeur is CreneauRappel {
  return typeof valeur === "string" && (CRENEAUX_RAPPEL as readonly string[]).includes(valeur);
}

const PARTIES_PARIS = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });

type HeureMurale = { annee: number; mois: number; jour: number; heure: number; minute: number; seconde: number };

/** Ce qu'affiche une horloge de Paris à cet instant. */
function murale(instant: Date): HeureMurale {
  const parties = PARTIES_PARIS.formatToParts(instant);
  const valeur = (type: Intl.DateTimeFormatPartTypes) => Number(parties.find((p) => p.type === type)?.value ?? "0");
  return { annee: valeur("year"), mois: valeur("month"), jour: valeur("day"), heure: valeur("hour") % 24, minute: valeur("minute"), seconde: valeur("second") };
}

function decalageParis(instant: Date): number {
  const m = murale(instant);
  return Date.UTC(m.annee, m.mois - 1, m.jour, m.heure, m.minute, m.seconde) - Math.floor(instant.getTime() / 1000) * 1000;
}

/** « J+n à HH:MM, heure de Paris », J étant le jour de `maintenant` à Paris (la même fonction que le CRM). */
export function aHeureParis(maintenant: Date, joursPlusTard: number, heure: number, minute = 0): Date {
  const m = murale(maintenant);
  const voulue = Date.UTC(m.annee, m.mois - 1, m.jour + joursPlusTard, heure, minute);
  const essai = voulue - decalageParis(new Date(voulue));
  return new Date(voulue - decalageParis(new Date(essai)));
}

/** « Dès que possible » ne sonne que dans ces heures-là, du lundi au vendredi. */
const HEURES_D_APPEL = { debut: 9, fin: 19 };
const QUART_D_HEURE_MS = 15 * 60_000;

/** Au quart d'heure qui suit, cinq minutes au moins après la demande ; la nuit et le week-end, à la prochaine ouverture. */
function desQuePossible(maintenant: Date): { le: Date; bientot: boolean } {
  const ouvre = (jours: number) => aHeureParis(maintenant, jours, HEURES_D_APPEL.debut);
  const m = murale(maintenant);
  const semaine = (jours: number) => new Date(Date.UTC(m.annee, m.mois - 1, m.jour + jours)).getUTCDay() % 6 !== 0;
  const quart = new Date(Math.ceil((maintenant.getTime() + 5 * 60_000) / QUART_D_HEURE_MS) * QUART_D_HEURE_MS);
  if (semaine(0) && quart < aHeureParis(maintenant, 0, HEURES_D_APPEL.fin)) return quart < ouvre(0) ? { le: ouvre(0), bientot: false } : { le: quart, bientot: true };
  let jours = 1;
  while (!semaine(jours)) jours++;
  return { le: ouvre(jours), bientot: false };
}

/** L'instant du rappel pour ce créneau (mêmes règles que le CRM). */
export function rappelDuCreneau(creneau: CreneauRappel, maintenant: Date): Date {
  if (creneau === "des-que-possible") return desQuePossible(maintenant).le;
  const limite = aHeureParis(maintenant, 0, 17, 30);
  const [jours, heure] = creneau === "ce-soir-18h" ? [maintenant.getTime() < limite.getTime() ? 0 : 1, 18] : creneau === "demain-10h" ? [1, 10] : [1, 18];
  const m = murale(maintenant);
  const jourSemaine = new Date(Date.UTC(m.annee, m.mois - 1, m.jour + jours)).getUTCDay();
  return aHeureParis(maintenant, jours + (jourSemaine === 6 ? 2 : jourSemaine === 0 ? 1 : 0), heure);
}

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

/** Le jour et l'heure d'un rappel, en mots : `{ jour: "demain", heure: "10 h" }` ; « ce soir » pour ce soir. */
function enMots(le: Date, maintenant: Date): { jour: string; heure: string } {
  const vise = murale(le);
  const aujourdhui = murale(maintenant);
  const jourVise = Date.UTC(vise.annee, vise.mois - 1, vise.jour);
  const ecart = Math.round((jourVise - Date.UTC(aujourdhui.annee, aujourdhui.mois - 1, aujourdhui.jour)) / 86_400_000);
  const heure = `${vise.heure} h${vise.minute ? ` ${String(vise.minute).padStart(2, "0")}` : ""}`;
  const jour = ecart === 0 ? (vise.heure >= 18 ? "ce soir" : "aujourd'hui") : ecart === 1 ? "demain" : JOURS[new Date(jourVise).getUTCDay()];
  return { jour, heure };
}

/** « Ce soir 18 h », « Demain 10 h », « Lundi 10 h » : le libellé du bouton. */
export function libelleRappel(le: Date, maintenant: Date): string {
  const { jour, heure } = enMots(le, maintenant);
  return `${jour.charAt(0).toUpperCase()}${jour.slice(1)} ${heure}`;
}

/* ── « Choisir un autre moment » (mission 2027) : le jour, puis matin, midi ou fin de journée ── */

/** L'heure de chaque moment, dans les heures d'appel ; 10 h et 18 h sont celles des créneaux rapides. */
const MOMENTS = [
  { cle: "matin", libelle: "Matin", dit: "le matin", heure: 10 },
  { cle: "midi", libelle: "Midi", dit: "vers midi", heure: 12 },
  { cle: "fin-de-journee", libelle: "Fin de journée", dit: "en fin de journée", heure: 18 },
] as const;
type Moment = (typeof MOMENTS)[number];

/** « 2026-12-29-fin-de-journee » : le jour de Paris et le moment. */
export type MomentRappel = `${string}-${Moment["cle"]}`;
export type ChoixRappel = CreneauRappel | MomentRappel;
export type JourRappel = { jour: string; libelle: string; moments: { code: MomentRappel; libelle: string }[] };

/** Comme « ce soir 18 h » après 17 h 30 : un moment qui commence dans moins d'une demi-heure n'est plus proposé. */
const PREAVIS_MS = 30 * 60_000;
const JOURS_PROPOSES = 5;
const JOUR_MS = 86_400_000;

const FERIES_FIXES = new Set(["01-01", "05-01", "05-08", "07-14", "08-15", "11-01", "11-11", "12-25"]);

/** Le dimanche de Pâques (Meeus, Jones et Butcher), en jour UTC. */
function paques(annee: number): number {
  const a = annee % 19;
  const b = Math.floor(annee / 100);
  const c = annee % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  return Date.UTC(annee, Math.floor(n / 31) - 1, (n % 31) + 1);
}

/** Samedi, dimanche et jours fériés français. `jour` : minuit UTC du jour de Paris. */
function ferme(jour: number): boolean {
  const d = new Date(jour);
  const apresPaques = Math.round((jour - paques(d.getUTCFullYear())) / JOUR_MS);
  return d.getUTCDay() % 6 === 0 || FERIES_FIXES.has(d.toISOString().slice(5, 10)) || [1, 39, 50].includes(apresPaques);
}

/** Les cinq prochains jours ouvrés, chacun avec ce qu'il lui reste de moments (aujourd'hui compris, s'il en reste). */
export function joursProposes(maintenant: Date): JourRappel[] {
  const m = murale(maintenant);
  const aujourdhui = Date.UTC(m.annee, m.mois - 1, m.jour);
  const jours: JourRappel[] = [];
  for (let n = 0; jours.length < JOURS_PROPOSES; n++) {
    const jour = aujourdhui + n * JOUR_MS;
    if (ferme(jour)) continue;
    const iso = new Date(jour).toISOString().slice(0, 10);
    const moments = MOMENTS.filter((x) => aHeureParis(maintenant, n, x.heure).getTime() - maintenant.getTime() >= PREAVIS_MS).map((x) => ({ code: `${iso}-${x.cle}` as const, libelle: x.libelle }));
    if (moments.length === 0) continue;
    const nom = JOURS[new Date(jour).getUTCDay()];
    jours.push({ jour: iso, libelle: n === 0 ? "Aujourd'hui" : n === 1 ? "Demain" : `${nom.charAt(0).toUpperCase()}${nom.slice(1)} ${new Date(jour).getUTCDate()}`, moments });
  }
  return jours;
}

/** Le jour (minuit UTC) et le moment d'un code, ou null : date impossible, moment inconnu, créneau rapide. */
export function lireMomentRappel(valeur: unknown): { jour: number; moment: Moment } | null {
  const lu = typeof valeur === "string" ? /^(\d{4}-\d{2}-\d{2})-([a-z-]+)$/.exec(valeur) : null;
  const moment = MOMENTS.find((x) => x.cle === lu?.[2]);
  const jour = lu ? Date.parse(`${lu[1]}T00:00:00Z`) : NaN;
  return lu && moment && !Number.isNaN(jour) && new Date(jour).toISOString().startsWith(lu[1]) ? { jour, moment } : null;
}

const JOUR_EN_LETTRES = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });

/** « mardi 29 décembre, en fin de journée » : le moment choisi, en toutes lettres, pour la confirmation et pour Lucas. */
export function momentEnLettres(choix: { jour: number; moment: Moment }): string {
  return `${JOUR_EN_LETTRES.format(choix.jour).replace(/ 1 /, " 1er ")}, ${choix.moment.dit}`;
}

/** « Lucas vous appelle demain à 10 h. » : la confirmation, après l'envoi. */
export function phraseRappel(le: Date, maintenant: Date): string {
  const { jour, heure } = enMots(le, maintenant);
  return `Lucas vous appelle ${jour} à ${heure}.`;
}

/** La confirmation d'un créneau : « dès que possible » aux heures d'appel, sinon le jour et l'heure (« lundi à 9 h »), ou le moment choisi. */
export function phraseDuCreneau(creneau: ChoixRappel, maintenant: Date): string {
  if (!estCreneauRappel(creneau)) {
    const choix = lireMomentRappel(creneau);
    return choix ? `Lucas vous appelle ${momentEnLettres(choix)}.` : "Lucas vous appelle.";
  }
  if (creneau === "des-que-possible" && desQuePossible(maintenant).bientot) return "Lucas vous appelle dès que possible.";
  return phraseRappel(rappelDuCreneau(creneau, maintenant), maintenant);
}

/**
 * Les créneaux à heure fixe à proposer maintenant, dans l'ordre du temps. Deux codes qui tombent au même instant (samedi : « ce
 * soir » et « demain 18 h » donnent tous deux lundi 18 h ; après 17 h 30 : demain 18 h deux fois) ne font qu'un
 * bouton : le premier code est gardé, le CRM les date pareil.
 */
export function creneauxRappel(maintenant: Date): OptionRappel[] {
  const vus = new Set<number>();
  const options: OptionRappel[] = [];
  for (const code of CRENEAUX_A_HEURE_FIXE) {
    const le = rappelDuCreneau(code, maintenant);
    if (vus.has(le.getTime())) continue;
    vus.add(le.getTime());
    options.push({ code, libelle: libelleRappel(le, maintenant), le });
  }
  return options.sort((a, b) => a.le.getTime() - b.le.getTime());
}

/** Le créneau choisi d'avance : le même libellé à toute heure (le rendu serveur le connaît). */
export const DES_QUE_POSSIBLE = { code: "des-que-possible", libelle: "Dès que possible" } as const;

/** Ce que proposent l'accueil et la feuille « Être rappelé » : « Dès que possible » d'abord, puis les deux créneaux fixes les plus proches. */
export function creneauxProposes(maintenant: Date): OptionRappel[] {
  return [{ ...DES_QUE_POSSIBLE, le: rappelDuCreneau(DES_QUE_POSSIBLE.code, maintenant) }, ...creneauxRappel(maintenant).slice(0, 2)];
}
