import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { debuterSondage, decisionAuMontage, etapesCochees, migrerEtat, reduireAnalyse, reduireSondage, renduDejaFait, tempsRestant, texteAttente, zoneNonVisible, ATTENTE_PAR_DEFAUT_S, MESSAGE_ANALYSE_SAUTEE, MESSAGE_DELAI, MESSAGE_ECHEC_GENERIQUE, MESSAGE_INJOIGNABLE, MESSAGE_INTROUVABLE, MESSAGE_SANS_PHOTO, REPRISE_MAX_MS, type EtatSimulateur } from "./reprise";
import { DELAI_RENDU } from "@/lib/offre";

/** Mission 15 (partie 1) — fonctions pures de la reprise du simulateur (aucun réseau, aucune génération). */

const PHOTO = "data:image/jpeg;base64,AAAA";
const etatV2 = (extra: Partial<EtatSimulateur> = {}): EtatSimulateur => ({ projet: "cuisine", photo: PHOTO, selections: {}, parcoursId: "aaaaaaaa-1500-4000-8000-000000000001", parcoursNeLe: Date.now() - 120_000, travailEnCours: null, rendus: [], analyse: null, ville: null, codePostal: null, photoLe: null, contact: null, refDemandee: null, majLe: Date.now() - 60_000, ...extra });

describe("migration de l'état v1 → v2", () => {
  test("l'ancien état repart sans image : identifiants gardés dans rendus, résultat et rendusLocaux abandonnés", () => {
    const v1 = { projet: "salle-de-bain", photo: PHOTO, selections: { "meuble-vasque": { ref: "NE31", nom: "Chêne", famille: "bois", finition: "Soft", categorie: "x", tags: ["a"], image: "https://s3/NE31.jpg" } }, resultat: { image: "data:image/png;base64,BBBB", avant: null, simulationSiteId: "cmun12345678", references: [{ zone: "meuble-vasque", libelle: "Meuble vasque", ref: "NE31", nom: "Chêne" }] }, simulationSiteIds: ["cmun12345678", "cmun87654321"], rendusLocaux: [{ avant: "data:...", apres: "data:...", references: [] }], majLe: 1700000000000 };
    const etat = migrerEtat(v1);
    assert.ok(etat);
    assert.deepEqual([etat.projet, etat.photo, etat.parcoursId, etat.travailEnCours, etat.majLe], ["salle-de-bain", PHOTO, null, null, 1700000000000]);
    assert.equal(etat.selections["meuble-vasque"]?.ref, "NE31");
    assert.deepEqual(etat.rendus.map((r) => [r.simulationSiteId, r.urlApres, r.references.length]), [["cmun12345678", "", 1], ["cmun87654321", "", 0]]);
    assert.ok(!("resultat" in etat) && !("rendusLocaux" in etat));
  });

  test("un état v2 revient tel quel ; l'illisible donne null ou l'état vide", () => {
    const v2 = { version: 2, projet: "meubles", photo: null, selections: {}, parcoursId: "p", travailEnCours: { travailId: "cmun000000000001", lanceLe: 5, attenteEstimeeS: 90 }, rendus: [{ travailId: "cmun000000000002", simulationSiteId: null, urlApres: "https://crm/api/simulate/image?id=x", urlAvant: null, references: [], le: 7 }], majLe: 9 };
    const etat = migrerEtat(v2);
    assert.deepEqual(etat?.travailEnCours, { travailId: "cmun000000000001", lanceLe: 5, attenteEstimeeS: 90 });
    assert.equal(etat?.rendus[0].urlApres, "https://crm/api/simulate/image?id=x");
    assert.equal(migrerEtat(null), null);
    assert.equal(migrerEtat("n'importe quoi"), null);
    assert.deepEqual(migrerEtat({}), { projet: "cuisine", photo: null, selections: {}, parcoursId: null, parcoursNeLe: 0, travailEnCours: null, rendus: [], analyse: null, ville: null, codePostal: null, photoLe: null, contact: null, refDemandee: null, majLe: 0 });
  });

  test("sans estimation du CRM, l'attente par défaut est celle de la promesse du site", () => {
    const sansEstimation = migrerEtat({ version: 2, projet: "cuisine", travailEnCours: { travailId: "cmun000000000001" } });
    assert.equal(sansEstimation?.travailEnCours?.attenteEstimeeS, ATTENTE_PAR_DEFAUT_S);
    assert.equal(texteAttente(ATTENTE_PAR_DEFAUT_S), DELAI_RENDU, "la même formulation que la promesse du site");
  });

  test("l'analyse de la photo (partie 4) est gardée avec l'état ; une analyse illisible donne null", () => {
    const analyse = { empreinte: "a".repeat(64), statut: "PRETE", zonesVisibles: ["meubles-bas"], zonesNonVisibles: ["credence"], verdict: "floue", conseil: "Reprenez la photo en tenant le téléphone à deux mains.", raison: null };
    assert.deepEqual(migrerEtat({ version: 2, projet: "cuisine", analyse })?.analyse, analyse);
    assert.equal(migrerEtat({ version: 2, projet: "cuisine", analyse: { statut: "PRETE" } })?.analyse, null);
    assert.equal(migrerEtat({ version: 2, projet: "cuisine", analyse: { empreinte: "x", statut: "AUTRE", verdict: "bizarre" } })?.analyse?.statut, "ECHEC");
  });
});

describe("analyse de la photo (partie 4)", () => {
  test("la réponse du CRM est réduite : zones vues et non vues, verdict et conseil seulement quand la photo n'est pas bonne, raison seulement quand elle est sautée", () => {
    const prete = reduireAnalyse({ empreinte: "e", statut: "PRETE", analyse: { zones_visibles: { "meubles-hauts": { visible: true, description: "left" }, credence: { visible: false, description: "" } }, qualite_photo: { verdict: "sombre", conseil: "Allumez la lumière." } } });
    assert.deepEqual([prete.zonesVisibles, prete.zonesNonVisibles, prete.verdict, prete.conseil, prete.raison], [["meubles-hauts"], ["credence"], "sombre", "Allumez la lumière.", null]);
    const bonne = reduireAnalyse({ empreinte: "e", statut: "PRETE", analyse: { zones_visibles: {}, qualite_photo: { verdict: "bonne", conseil: "" } } });
    assert.deepEqual([bonne.verdict, bonne.conseil], ["bonne", null]);
    const sautee = reduireAnalyse({ empreinte: "e", statut: "SAUTEE", analyse: null, raison: "budget" });
    assert.deepEqual([sautee.statut, sautee.raison, sautee.verdict], ["SAUTEE", "budget", null]);
    assert.doesNotMatch(MESSAGE_ANALYSE_SAUTEE, /budget|euro|clé/i, "la phrase dite au visiteur ne porte aucun détail interne");
  });

  test("zone non visible : grisée seulement si toutes ses composantes connues le sont ; une zone inconnue de l'analyse ne l'est jamais", () => {
    const analyse = reduireAnalyse({ empreinte: "e", statut: "PRETE", analyse: { zones_visibles: { "meubles-hauts": { visible: true, description: "" }, "meubles-bas": { visible: false, description: "" }, credence: { visible: false, description: "" } } } });
    assert.equal(zoneNonVisible(analyse, ["credence"]), true);
    assert.equal(zoneNonVisible(analyse, ["meubles-hauts"]), false);
    // « Façades (toutes) » = hauts + bas : visible si l'un des deux l'est.
    assert.equal(zoneNonVisible(analyse, ["meubles-hauts", "meubles-bas"]), false);
    assert.equal(zoneNonVisible(analyse, ["plan-de-travail"]), false, "zone inconnue de l'analyse : jamais grisée");
    assert.equal(zoneNonVisible(null, ["credence"]), false);
    assert.equal(zoneNonVisible({ ...analyse, statut: "EN_COURS" }, ["credence"]), false);
  });
});

describe("décision au montage", () => {
  test("travail en cours → reprise du sondage ; ?reprise= (lien du mail) ouvre ce travail même sans état, et adopte le parcours du lien", () => {
    const travail = { travailId: "cmun000000000001", lanceLe: 1, attenteEstimeeS: 75 };
    assert.deepEqual(decisionAuMontage(etatV2({ travailEnCours: travail })), { ecran: "attente", travail });
    const lien = decisionAuMontage(null, { reprise: "cmun000000000009", maintenant: 42 });
    assert.deepEqual(lien, { ecran: "attente", travail: { travailId: "cmun000000000009", lanceLe: 42, attenteEstimeeS: 0 } });
    // Lien complet (travail + parcours) sans mémoire locale : c'est CE parcours qui sonde, pas un parcours neuf (→ 404).
    const complet = decisionAuMontage(null, { reprise: "cmun000000000009", p: "aaaaaaaa-1500-4000-8000-000000000009", maintenant: 42 });
    assert.deepEqual(complet, { ecran: "attente", travail: { travailId: "cmun000000000009", lanceLe: 42, attenteEstimeeS: 0 }, parcoursId: "aaaaaaaa-1500-4000-8000-000000000009" });
    assert.ok(!("parcoursId" in decisionAuMontage(null, { reprise: "cmun000000000009", p: "../etc" })), "un parcours mal formé est ignoré");
    assert.deepEqual(decisionAuMontage(null, { reprise: "../etc" }), { ecran: "direct", etape: 1 }, "un identifiant mal formé est ignoré");
  });

  test("parcours récent → bandeau (étape 3 si un rendu existe, sinon 2) ; trop vieux → étape 1", () => {
    const maintenant = Date.now();
    assert.deepEqual(decisionAuMontage(etatV2(), { maintenant }), { ecran: "bandeau", etape: 2 });
    const avecRendu = etatV2({ rendus: [{ travailId: "cmun000000000002", simulationSiteId: "s", urlApres: "https://crm/image", urlAvant: null, references: [], le: maintenant }] });
    assert.deepEqual(decisionAuMontage(avecRendu, { maintenant }), { ecran: "bandeau", etape: 3 });
    assert.deepEqual(decisionAuMontage(etatV2({ majLe: maintenant - REPRISE_MAX_MS - 1 }), { maintenant }), { ecran: "direct", etape: 1 });
    assert.deepEqual(decisionAuMontage(etatV2({ photo: null }), { maintenant }), { ecran: "direct", etape: 1 });
    assert.deepEqual(decisionAuMontage(null), { ecran: "direct", etape: 1 });
  });
});

describe("décision au montage : un picto de l'accueil (site 3.0, lot B6)", () => {
  test("?choix=1 sans photo en mémoire → pièce choisie, écran Photo ; sans choix, rien ne change", () => {
    const maintenant = Date.now();
    assert.deepEqual(decisionAuMontage(null, { choix: true, maintenant }), { ecran: "direct", etape: 1, pieceChoisie: true });
    assert.deepEqual(decisionAuMontage(etatV2({ photo: null }), { choix: true, maintenant }), { ecran: "direct", etape: 1, pieceChoisie: true });
    // Sans `choix` (prestations, villes, anciens liens `?projet=`) : la carte est seulement présélectionnée, comme avant.
    assert.deepEqual(decisionAuMontage(null, { maintenant }), { ecran: "direct", etape: 1 });
    assert.deepEqual(decisionAuMontage(etatV2({ photo: null }), { maintenant }), { ecran: "direct", etape: 1 });
    assert.deepEqual(decisionAuMontage(null, { choix: false, maintenant }), { ecran: "direct", etape: 1 });
  });

  test("une photo en mémoire ou un travail en cours passent avant le choix", () => {
    const maintenant = Date.now();
    assert.deepEqual(decisionAuMontage(etatV2(), { choix: true, maintenant }), { ecran: "bandeau", etape: 2 }, "photo récente : le bandeau de reprise, rien n'est écrasé");
    // Relecture des lots B et C : décision gardée (la plus simple) — une photo trop vieille pour le bandeau : l'écran 1,
    // la pièce de l'adresse présélectionnée, sans PIECE_CHOISIE au montage (elle part au clic).
    assert.deepEqual(decisionAuMontage(etatV2({ majLe: maintenant - REPRISE_MAX_MS - 1 }), { choix: true, maintenant }), { ecran: "direct", etape: 1 });
    const travail = { travailId: "cmun000000000003", lanceLe: 1, attenteEstimeeS: 75 };
    assert.deepEqual(decisionAuMontage(etatV2({ travailEnCours: travail, photo: null }), { choix: true, maintenant }), { ecran: "attente", travail });
    assert.equal(decisionAuMontage(null, { choix: true, reprise: "cmun000000000009", maintenant }).ecran, "attente", "le lien du mail d'abord");
  });

  test("relecture des lots B et C : le retour « suite=1 » du module photo de l'accueil (retiré au lot B6) n'est plus lu ; la pièce de l'adresse reste présélectionnée", () => {
    const simulateur = readFileSync(path.join(process.cwd(), "src/app/simulateur/_components/Simulateur.tsx"), "utf8");
    assert.doesNotMatch(simulateur, /parametres\.get\("suite"\)|depuisAccueil/);
    assert.doesNotMatch(readFileSync(path.join(process.cwd(), "src/lib/simulateur/reprise.ts"), "utf8"), /depuisAccueil|suite=1/);
    // Aucun événement compté d'avance au montage : l'émetteur part vide (PIECE_CHOISIE et PHOTO_CHARGEE partent du simulateur).
    assert.equal((simulateur.match(/creerEmetteur\(/g) ?? []).length, 1);
    assert.match(simulateur, /const projet = !base\.travailEnCours && demandee && zones\.pieces\.some\(\(p\) => p\.id === demandee\) \? demandee : base\.projet;/);
  });

  test("le simulateur : `choix` seulement pour la pièce de l'adresse, PIECE_CHOISIE émise par marquerPiece au montage, au clic et avec la photo (une fois par parcours)", () => {
    const simulateur = readFileSync(path.join(process.cwd(), "src/app/simulateur/_components/Simulateur.tsx"), "utf8");
    assert.match(simulateur, /choix: parametres\.get\("choix"\) === "1" && projet === demandee/);
    assert.match(simulateur, /if \(decision\.ecran === "direct" && decision\.pieceChoisie\) marquerPiece\(projet\);/);
    assert.equal(simulateur.split("const marquerPiece = (id: string) =>").length - 1, 1, "définie une fois");
    assert.equal(simulateur.split("marquerPiece(").length - 1, 3, "au montage, au clic sur une tuile, et juste avant PHOTO_CHARGEE pour qui garde la pièce proposée");
    assert.match(simulateur, /marquerPiece\(etat\.projet\);\s+changerDeSource\(/);
  });
});

describe("machine d'état du sondage", () => {
  const depart = debuterSondage({ travailId: "cmun000000000001", lanceLe: 1_000, attenteEstimeeS: 75 });

  test("en attente puis en cours → continuer (étape et attente mises à jour) ; PRETE → prêt ; ECHEC → échec avec la raison", () => {
    const c1 = reduireSondage(depart, { type: "reponse", reponse: { statut: "EN_ATTENTE", etape: null, attenteEstimeeS: 60 } }, 2_000);
    assert.equal(c1.suite, "continuer");
    assert.deepEqual([c1.etat.statut, c1.etat.attenteEstimeeS, c1.etat.etape, c1.etat.horsLigne], ["EN_ATTENTE", 60, null, false]);
    const c2 = reduireSondage(c1.etat, { type: "reponse", reponse: { statut: "EN_COURS", etape: "rendu" } }, 5_000);
    assert.equal(c2.suite, "continuer");
    assert.deepEqual([c2.etat.statut, c2.etat.etape, c2.etat.attenteEstimeeS], ["EN_COURS", "rendu", 60]);
    const pret = reduireSondage(c2.etat, { type: "reponse", reponse: { statut: "PRETE", simulationSiteId: "s1", references: [] } }, 60_000);
    assert.equal(pret.suite, "pret");
    if (pret.suite === "pret") assert.equal(pret.reponse.simulationSiteId, "s1");
    const echec = reduireSondage(c2.etat, { type: "reponse", reponse: { statut: "ECHEC", erreur: { raison: "photo-refusee", message: "Cette photo…" } } }, 60_000);
    assert.deepEqual(echec.suite === "echec" ? [echec.raison, echec.message] : null, ["photo-refusee", "Cette photo…"]);
  });

  test("réseau coupé ou 5xx → continuer hors ligne, sans abandonner avant 10 min ; 404 → introuvable ; EN_COURS depuis plus de 10 min (demarreLe du CRM) → délai, jamais en file d'attente", () => {
    const r1 = reduireSondage(depart, { type: "reseau" }, 4_000);
    assert.equal(r1.suite, "continuer");
    assert.deepEqual([r1.etat.horsLigne, r1.etat.echecsReseau], [true, 1]);
    const r2 = reduireSondage(r1.etat, { type: "http", status: 503 }, 7_000);
    assert.equal(r2.suite, "continuer");
    assert.equal(r2.etat.echecsReseau, 2);
    const retour = reduireSondage(r2.etat, { type: "reponse", reponse: { statut: "EN_COURS", etape: "rendu" } }, 10_000);
    assert.deepEqual([retour.suite, retour.etat.horsLigne, retour.etat.echecsReseau], ["continuer", false, 0]);
    const abandon = reduireSondage(r2.etat, { type: "reseau" }, 1_000 + 10 * 60_000 + 1);
    assert.equal(abandon.suite, "echec");
    if (abandon.suite === "echec") assert.equal(abandon.raison, "injoignable");
    const introuvable = reduireSondage(depart, { type: "http", status: 404 }, 4_000);
    assert.equal(introuvable.suite === "echec" ? introuvable.raison : null, "introuvable");
    // Même règle que le CRM : 10 min EN_COURS, comptées depuis `demarreLe` (pas depuis le lancement côté navigateur).
    const demarreLe = new Date(1_000_000).toISOString();
    const enCours = reduireSondage(depart, { type: "reponse", reponse: { statut: "EN_COURS", etape: "rendu", demarreLe } }, 1_000_000 + 10 * 60_000);
    assert.equal(enCours.suite, "continuer", "10 min tout juste : on continue");
    const perdu = reduireSondage(depart, { type: "reponse", reponse: { statut: "EN_COURS", etape: "rendu", demarreLe } }, 1_000_000 + 10 * 60_000 + 1);
    assert.deepEqual(perdu.suite === "echec" ? [perdu.raison, perdu.message] : null, ["delai", MESSAGE_DELAI]);
    // Sans `demarreLe` (ancien CRM), le lancement sert de repère — seulement EN_COURS.
    assert.equal(reduireSondage(depart, { type: "reponse", reponse: { statut: "EN_COURS" } }, 1_000 + 10 * 60_000 + 1).suite, "echec");
    // En file d'attente (campagne : plus de deux générations en parallèle), le navigateur attend tant que le CRM ne dit pas ECHEC.
    const enFile = reduireSondage(depart, { type: "reponse", reponse: { statut: "EN_ATTENTE" } }, 1_000 + 25 * 60_000);
    assert.deepEqual([enFile.suite, enFile.etat.statut], ["continuer", "EN_ATTENTE"]);
    // Aucun message ne répète le titre de l'écran (« Nous n'avons pas réussi cette fois-ci. »).
    for (const message of [MESSAGE_DELAI, MESSAGE_ECHEC_GENERIQUE, MESSAGE_INJOIGNABLE, MESSAGE_INTROUVABLE, MESSAGE_SANS_PHOTO]) assert.doesNotMatch(message, /Nous n'avons pas réussi/);
  });
});

describe("écran d'attente", () => {
  test("étape → cases cochées : rendu coche les deux premières, PRETE tout, rien avant l'analyse", () => {
    assert.deepEqual(etapesCochees("rendu"), [true, true, false]);
    assert.deepEqual(etapesCochees("matieres"), [true, false, false]);
    assert.deepEqual(etapesCochees("analyse"), [false, false, false]);
    assert.deepEqual(etapesCochees(null, "EN_ATTENTE"), [false, false, false]);
    assert.deepEqual(etapesCochees("rendu", "PRETE"), [true, true, true]);
  });

  test("attente en mots, arrondie à 15 s", () => {
    assert.equal(texteAttente(75), "environ 1 min 15");
    assert.equal(texteAttente(88), "environ 1 min 30");
    assert.equal(texteAttente(120), "environ 2 min");
    assert.equal(texteAttente(40), "environ 45 s");
    assert.equal(texteAttente(0), "environ 15 s");
  });
});

describe("site 4.0, lot 4 : le contact, l'attente et le résultat déjà fait", () => {
  test("le contact et la date de la photo survivent à un rechargement ; un contact incomplet est oublié, donc redemandé", () => {
    const etat = migrerEtat({ version: 2, projet: "cuisine", photo: PHOTO, photoLe: 12, contact: { name: "Camille", phone: "0600000000", email: "" } });
    assert.deepEqual([etat?.photoLe, etat?.contact], [12, { name: "Camille", phone: "0600000000", email: "" }]);
    assert.equal(migrerEtat({ version: 2, projet: "cuisine", contact: { name: "Camille", phone: "06" } })?.contact, null);
    assert.equal(migrerEtat({ version: 2, projet: "cuisine" })?.contact, null);
  });

  test("la pièce d'exemple d'une génération en cours est gardée avec elle", () => {
    const travail = { travailId: "cmun000000000001", lanceLe: 5, attenteEstimeeS: 90, exemple: "cuisine-merisier" };
    assert.deepEqual(migrerEtat({ version: 2, projet: "cuisine", travailEnCours: travail })?.travailEnCours, travail);
  });

  test("temps restant : l'estimation du CRM moins le temps passé, par pas de 5 s ; plus de chiffre une fois dépassée, une barre jamais pleine", () => {
    assert.deepEqual(tempsRestant(75, 0, 0), { texte: "Encore 1 min 15", part: 0 });
    assert.equal(tempsRestant(75, 0, 30_000).texte, "Encore 45 secondes");
    assert.equal(tempsRestant(120, 0, 0).texte, "Encore 2 min");
    assert.equal(tempsRestant(75, 0, 73_000).texte, "Encore un instant");
    assert.deepEqual(tempsRestant(75, 0, 500_000), { texte: "Encore un instant", part: 0.95 });
    assert.equal(tempsRestant(75, 10_000, 0).part, 0, "horloge reculée");
    assert.equal(tempsRestant(0, 0, 0).texte, tempsRestant(ATTENTE_PAR_DEFAUT_S, 0, 0).texte, "sans estimation, celle du site");
  });

  test("les mêmes teintes sur la même photo rouvrent le résultat ; une autre teinte, une autre photo ou un rendu sans image, non", () => {
    const choix = [{ zone: "facades-cuisine", ref: "NF13" }, { zone: "credence", ref: "NE31" }];
    const rendu = { travailId: "a", simulationSiteId: null, urlApres: "https://crm/a", urlAvant: null, references: [{ zone: "credence", libelle: "Crédence", ref: "NE31", nom: "x" }, { zone: "facades-cuisine", libelle: "Façades", ref: "NF13", nom: "y" }], le: 20 };
    assert.equal(renduDejaFait({ rendus: [rendu], photoLe: 10 }, choix)?.travailId, "a", "l'ordre des zones ne compte pas");
    assert.equal(renduDejaFait({ rendus: [rendu], photoLe: 10 }, choix.slice(0, 1)), null);
    assert.equal(renduDejaFait({ rendus: [rendu], photoLe: 10 }, []), null);
    assert.equal(renduDejaFait({ rendus: [rendu], photoLe: 30 }, choix), null, "photo changée depuis");
    assert.equal(renduDejaFait({ rendus: [rendu], photoLe: null }, choix), null, "photo d'avant le site 4.0, de date inconnue");
    assert.equal(renduDejaFait({ rendus: [{ ...rendu, urlApres: "" }], photoLe: 10 }, choix), null);
    assert.equal(renduDejaFait({ rendus: [rendu, { ...rendu, travailId: "b", le: 25 }], photoLe: 10 }, choix)?.travailId, "b", "le plus récent");
  });
});

describe("site 3.0, lot E3 : la pièce d'exemple dans la mémoire", () => {
  test("un état d'avant le lot (sans `exemple`) se relit tel quel ; un exemple lisible est gardé, avec la photo seulement ; celui d'un rendu aussi", () => {
    const ancien = { version: 2, projet: "cuisine", photo: PHOTO, selections: {}, parcoursId: "p", rendus: [{ travailId: "cmun000000000002", simulationSiteId: null, urlApres: "https://crm/x", urlAvant: null, references: [], le: 7 }], majLe: 9 };
    const relu = migrerEtat(ancien);
    assert.ok(relu);
    assert.ok(!("exemple" in relu), "pas de champ ajouté à un état ancien");
    assert.ok(!("exemple" in relu.rendus[0]));
    assert.equal(decisionAuMontage(relu, { maintenant: 10 }).ecran, "bandeau", "la reprise ne change pas");
    const avecExemple = migrerEtat({ ...ancien, exemple: "cuisine-merisier", rendus: [{ ...ancien.rendus[0], exemple: "cuisine-merisier" }] });
    assert.equal(avecExemple?.exemple, "cuisine-merisier");
    assert.equal(avecExemple?.rendus[0].exemple, "cuisine-merisier");
    assert.ok(!("exemple" in (migrerEtat({ ...ancien, photo: null, exemple: "cuisine-merisier" }) ?? {})), "sans photo, pas d'exemple");
    for (const illisible of ["<script>", "A B", 42, "x".repeat(61)]) assert.ok(!("exemple" in (migrerEtat({ ...ancien, exemple: illisible }) ?? {})), String(illisible));
  });
});
