import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { creneauxProposes, creneauxRappel, estCreneauRappel, joursProposes, libelleRappel, lireMomentRappel, momentEnLettres, phraseDuCreneau, phraseRappel, rappelDuCreneau } from "./rappel";

/**
 * Mission 16 (partie 4) — « Être rappelé » : les libellés des trois créneaux selon l'heure et le jour, en heure de
 * Paris ; le week-end passe au lundi ; les instants sont ceux que le CRM calcule (mêmes cas que
 * `crm/src/lib/base/mission-16-partie-4.test.ts`).
 */

const libelles = (maintenant: Date) => creneauxRappel(maintenant).map((o) => [o.code, o.libelle]);
const iso = (d: Date) => d.toISOString();

describe("creneauxRappel : les trois boutons", () => {
  test("mercredi 10 h : ce soir 18 h, demain 10 h, demain 18 h", () => {
    assert.deepEqual(libelles(new Date("2026-09-30T08:00:00Z")), [
      ["ce-soir-18h", "Ce soir 18 h"],
      ["demain-10h", "Demain 10 h"],
      ["demain-18h", "Demain 18 h"],
    ]);
  });

  test("mercredi 17 h 45 : « ce soir » devient demain 18 h, un seul bouton pour deux codes", () => {
    const options = creneauxRappel(new Date("2026-09-30T15:45:00Z"));
    assert.deepEqual(options.map((o) => o.libelle), ["Demain 10 h", "Demain 18 h"]);
    assert.equal(iso(options[1].le), "2026-10-01T16:00:00.000Z");
  });

  test("vendredi midi : ce soir, puis lundi 10 h et lundi 18 h", () => {
    assert.deepEqual(libelles(new Date("2026-10-02T10:00:00Z")), [
      ["ce-soir-18h", "Ce soir 18 h"],
      ["demain-10h", "Lundi 10 h"],
      ["demain-18h", "Lundi 18 h"],
    ]);
  });

  test("samedi et dimanche : lundi (« demain » le dimanche)", () => {
    assert.deepEqual(creneauxRappel(new Date("2026-10-03T09:00:00Z")).map((o) => o.libelle), ["Lundi 10 h", "Lundi 18 h"]);
    assert.deepEqual(creneauxRappel(new Date("2026-10-04T09:00:00Z")).map((o) => o.libelle), ["Demain 10 h", "Demain 18 h"]);
  });

  test("changement d'heure (samedi 24 octobre 2026) : lundi 10 h est 9 h UTC", () => {
    const options = creneauxRappel(new Date("2026-10-24T09:00:00Z"));
    assert.deepEqual(options.map((o) => [o.libelle, iso(o.le)]), [["Lundi 10 h", "2026-10-26T09:00:00.000Z"], ["Lundi 18 h", "2026-10-26T17:00:00.000Z"]]);
  });
});

describe("rappelDuCreneau : les instants du CRM", () => {
  test("mêmes cas que le CRM : 17:29 ce soir, 17:30 demain ; vendredi → lundi ; l'hiver", () => {
    assert.equal(iso(rappelDuCreneau("ce-soir-18h", new Date("2026-09-30T15:29:00Z"))), "2026-09-30T16:00:00.000Z");
    assert.equal(iso(rappelDuCreneau("ce-soir-18h", new Date("2026-09-30T15:30:00Z"))), "2026-10-01T16:00:00.000Z");
    assert.equal(iso(rappelDuCreneau("demain-10h", new Date("2026-10-02T10:00:00Z"))), "2026-10-05T08:00:00.000Z");
    assert.equal(iso(rappelDuCreneau("ce-soir-18h", new Date("2026-10-02T17:00:00Z"))), "2026-10-05T16:00:00.000Z");
    assert.equal(iso(rappelDuCreneau("ce-soir-18h", new Date("2026-11-04T09:00:00Z"))), "2026-11-04T17:00:00.000Z");
  });

  test("la phrase de confirmation et les libellés", () => {
    const mercredi = new Date("2026-09-30T08:00:00Z");
    assert.equal(phraseRappel(new Date("2026-10-01T08:00:00Z"), mercredi), "Lucas vous appelle demain à 10 h.");
    assert.equal(phraseRappel(new Date("2026-09-30T16:00:00Z"), mercredi), "Lucas vous appelle ce soir à 18 h.");
    assert.equal(phraseRappel(new Date("2026-10-05T08:00:00Z"), new Date("2026-10-02T10:00:00Z")), "Lucas vous appelle lundi à 10 h.");
    assert.equal(libelleRappel(new Date("2026-09-30T12:30:00Z"), mercredi), "Aujourd'hui 14 h 30");
    assert.deepEqual(["des-que-possible", "ce-soir-18h", "demain-10h", "demain-18h", "demain-9h", "", null].map(estCreneauRappel), [true, true, true, true, false, false, false]);
  });
});

describe("« Dès que possible » (site 4.0) : la règle du CRM, et la phrase qui va avec", () => {
  const le = (instant: string) => iso(rappelDuCreneau("des-que-possible", new Date(instant)));
  const phrase = (instant: string) => phraseDuCreneau("des-que-possible", new Date(instant));

  test("en semaine, aux heures d'appel : le quart d'heure qui suit, cinq minutes au moins après", () => {
    assert.equal(le("2026-09-30T08:02:00Z"), "2026-09-30T08:15:00.000Z");
    assert.equal(le("2026-09-30T08:10:00Z"), "2026-09-30T08:15:00.000Z", "cinq minutes tout juste");
    assert.equal(le("2026-09-30T08:11:00Z"), "2026-09-30T08:30:00.000Z", "moins de cinq minutes : le quart d'après");
    assert.equal(le("2026-09-30T16:39:00Z"), "2026-09-30T16:45:00.000Z", "18 h 39 à Paris");
    for (const instant of ["2026-09-30T08:02:00Z", "2026-09-30T16:39:00Z"]) assert.equal(phrase(instant), "Lucas vous appelle dès que possible.");
  });

  test("tôt, tard, le week-end : la prochaine ouverture, à 9 h, et la phrase dit le jour et l'heure", () => {
    const cas: [string, string, string][] = [
      ["2026-09-30T04:00:00Z", "2026-09-30T07:00:00.000Z", "Lucas vous appelle aujourd'hui à 9 h."],
      ["2026-09-30T16:50:00Z", "2026-10-01T07:00:00.000Z", "Lucas vous appelle demain à 9 h."],
      ["2026-10-02T18:00:00Z", "2026-10-05T07:00:00.000Z", "Lucas vous appelle lundi à 9 h."],
      ["2026-10-03T09:00:00Z", "2026-10-05T07:00:00.000Z", "Lucas vous appelle lundi à 9 h."],
      ["2026-12-27T10:00:00Z", "2026-12-28T08:00:00.000Z", "Lucas vous appelle demain à 9 h."],
    ];
    for (const [instant, attendu, dit] of cas) assert.deepEqual([le(instant), phrase(instant)], [attendu, dit], instant);
    assert.equal(phraseDuCreneau("demain-10h", new Date("2026-10-02T10:00:00Z")), "Lucas vous appelle lundi à 10 h.", "un créneau fixe dit toujours son heure");
  });

  test("la feuille et l'accueil : « Dès que possible » d'abord, puis deux créneaux ; le simulateur garde les siens", () => {
    const proposes = (instant: string) => creneauxProposes(new Date(instant)).map((o) => o.libelle);
    assert.deepEqual(proposes("2026-09-30T08:00:00Z"), ["Dès que possible", "Ce soir 18 h", "Demain 10 h"]);
    assert.deepEqual(proposes("2026-09-30T15:45:00Z"), ["Dès que possible", "Demain 10 h", "Demain 18 h"]);
    assert.deepEqual(proposes("2026-10-03T09:00:00Z"), ["Dès que possible", "Lundi 10 h", "Lundi 18 h"]);
    assert.ok(!creneauxRappel(new Date("2026-09-30T08:00:00Z")).some((o) => o.code === "des-que-possible"));
  });
});

describe("« Choisir un autre moment » (mission 2027) : le jour, puis matin, midi ou fin de journée", () => {
  const jours = (instant: string) => joursProposes(new Date(instant));
  const libelles = (instant: string) => jours(instant).map((j) => j.libelle);
  const aujourdhui = (instant: string) => jours(instant)[0].moments.map((m) => m.code);

  test("cinq jours ouvrés : ni samedi, ni dimanche, ni jour férié (fixes et mobiles)", () => {
    assert.deepEqual(libelles("2026-12-27T10:00:00Z"), ["Demain", "Mardi 29", "Mercredi 30", "Jeudi 31", "Lundi 4"], "le 1er janvier est sauté");
    assert.deepEqual(libelles("2027-03-26T09:00:00Z"), ["Aujourd'hui", "Mardi 30", "Mercredi 31", "Jeudi 1", "Vendredi 2"], "lundi de Pâques 2027 : le 29 mars");
    assert.ok(!jours("2027-05-05T20:00:00Z").some((j) => j.jour === "2027-05-06"), "Ascension 2027");
    assert.ok(!jours("2027-05-14T20:00:00Z").some((j) => j.jour === "2027-05-17"), "lundi de Pentecôte 2027");
  });

  test("aujourd'hui : seulement ce qui commence dans une demi-heure au moins, à l'heure de Paris ; sinon le jour ouvré suivant", () => {
    assert.deepEqual(aujourdhui("2026-12-28T08:00:00Z"), ["2026-12-28-matin", "2026-12-28-midi", "2026-12-28-fin-de-journee"]);
    assert.deepEqual(aujourdhui("2026-12-28T08:31:00Z"), ["2026-12-28-midi", "2026-12-28-fin-de-journee"]);
    assert.deepEqual(aujourdhui("2026-12-28T16:30:00Z"), ["2026-12-28-fin-de-journee"]);
    assert.equal(libelles("2026-12-28T16:31:00Z")[0], "Demain");
    // 23 h 30 à Paris le lundi : « demain » est mardi, même si l'heure universelle est encore lundi.
    assert.equal(jours("2026-12-28T22:30:00Z")[0].jour, "2026-12-29");
  });

  test("chaque code proposé se relit ; une date impossible, un moment inconnu ou un créneau rapide, non", () => {
    for (const j of jours("2026-12-27T10:00:00Z")) for (const m of j.moments) assert.ok(lireMomentRappel(m.code), m.code);
    for (const faux of ["2026-02-30-matin", "2026-13-01-midi", "2026-12-29-soir", "demain-10h", "des-que-possible", "", null, 3]) assert.equal(lireMomentRappel(faux), null, String(faux));
  });

  test("en toutes lettres, pour la confirmation et pour Lucas", () => {
    assert.equal(momentEnLettres(lireMomentRappel("2026-12-29-fin-de-journee")!), "mardi 29 décembre, en fin de journée");
    assert.equal(momentEnLettres(lireMomentRappel("2027-02-01-matin")!), "lundi 1er février, le matin");
    assert.equal(phraseDuCreneau("2026-12-30-midi", new Date("2026-12-27T10:00:00Z")), "Lucas vous appelle mercredi 30 décembre, vers midi.");
  });

  test("la route de contact transmet le code et l'écrit en toutes lettres dans le message", () => {
    const route = readFileSync("src/app/api/contact/route.ts", "utf8");
    assert.match(route, /moment \? `Souhaite être rappelé \$\{momentEnLettres\(moment\)\}\.` : null/);
    assert.match(route, /estCreneauRappel\(body\.rappelCreneau\) \|\| moment \?/);
  });
});
