import assert from "node:assert/strict";
import { describe, test } from "node:test";
import revetements from "@/data/revetements.json";
import type { Matiere } from "@/lib/matieres";
import { CLARTES, FAMILLE_DE_DEPART, FAMILLES_TEINTES, PREMIER_LOT, TEINTES_PAR_LOT, TEINTES_PROPOSEES, clarteDe, familleDeLaRecherche, premieresTeintes, rangerTeintes, teintesProposees } from "./teintes-proposees";

/** Site 4.0, lot 4 : les teintes mises en avant sont une sélection écrite dans le code, contrôlée ici contre le vrai catalogue. */
const CATALOGUE = revetements as unknown as Matiere[];

describe("« Les plus choisies » : notre sélection", () => {
  test("quatre références par famille, toutes au catalogue, dans leur famille, sans doublon", () => {
    assert.deepEqual(Object.keys(TEINTES_PROPOSEES), FAMILLES_TEINTES.map((f) => f.id));
    assert.deepEqual(new Set(CATALOGUE.map((m) => m.famille)), new Set(FAMILLES_TEINTES.map((f) => f.id)), "aucune famille du catalogue oubliée");
    assert.equal(FAMILLES_TEINTES[0].id, FAMILLE_DE_DEPART);
    for (const [famille, refs] of Object.entries(TEINTES_PROPOSEES)) {
      assert.equal(new Set(refs).size, 4, famille);
      for (const ref of refs) assert.equal(CATALOGUE.find((m) => m.id === ref)?.famille, famille, ref);
    }
  });

  test("à l'étape « Teinte » : les quatre de la famille ; une teinte choisie ailleurs dans cette famille passe devant", () => {
    const ids = (famille: string, choisie: string | null) => teintesProposees(CATALOGUE, famille, choisie).map((m) => m.id);
    assert.deepEqual(ids("couleur", null), [...TEINTES_PROPOSEES.couleur]);
    assert.deepEqual(ids("couleur", "NF13"), [...TEINTES_PROPOSEES.couleur], "déjà proposée : l'ordre ne bouge pas");
    const autre = CATALOGUE.find((m) => m.famille === "couleur" && !TEINTES_PROPOSEES.couleur.includes(m.id))!.id;
    assert.deepEqual(ids("couleur", autre), [autre, ...TEINTES_PROPOSEES.couleur.slice(0, 3)]);
    assert.deepEqual(ids("couleur", "NE31"), [...TEINTES_PROPOSEES.couleur], "la teinte d'une autre famille ne s'invite pas");
    assert.deepEqual(ids("inconnue", null), []);
  });

  test("dans « Tout voir » : nos choix d'abord, puis tout le reste, sans perte ni doublon", () => {
    const bois = CATALOGUE.filter((m) => m.famille === "bois");
    const { choisies, autres } = rangerTeintes(bois, "bois");
    assert.deepEqual(choisies.map((m) => m.id), [...TEINTES_PROPOSEES.bois]);
    assert.equal(choisies.length + autres.length, bois.length);
    assert.equal(new Set([...choisies, ...autres].map((m) => m.id)).size, bois.length);
    assert.equal(rangerTeintes(CATALOGUE, null).choisies.length, 8, "deux lignes de quatre");
    // Un filtre (« foncé ») s'applique aussi à nos choix.
    const fonces = bois.filter((m) => clarteDe(m.hex) === "fonce");
    assert.ok(rangerTeintes(fonces, "bois").choisies.every((m) => clarteDe(m.hex) === "fonce"));
  });

  test("le premier lot d'une page Matières : des lignes entières, et le navigateur le range comme le serveur (rien ne saute)", () => {
    for (const n of [PREMIER_LOT, TEINTES_PAR_LOT]) assert.equal(n % 4, 0);
    for (const famille of [null, ...FAMILLES_TEINTES.map((f) => f.id)]) {
      const premieres = premieresTeintes(CATALOGUE, famille);
      assert.ok(premieres.length === PREMIER_LOT || premieres.length === CATALOGUE.filter((m) => m.famille === famille).length, String(famille));
      const { choisies, autres } = rangerTeintes(premieres, famille);
      assert.deepEqual([...choisies, ...autres].map((m) => m.id), premieres.map((m) => m.id), String(famille));
    }
  });
});

describe("chercher : partout, pas dans la seule famille ouverte", () => {
  test("une recherche qui commence ouvre « Tout » ; ensuite la famille touchée reste ; les favoris restent les favoris", () => {
    assert.equal(familleDeLaRecherche("couleur", "", "c"), "tout", "« chêne » sous « Unis » ne trouverait rien");
    assert.equal(familleDeLaRecherche("bois", "ch", "chê"), "bois", "une famille touchée pendant la recherche la resserre");
    assert.equal(familleDeLaRecherche("bois", "chêne", ""), "bois");
    assert.equal(familleDeLaRecherche("couleur", "", "  "), "couleur");
    assert.equal(familleDeLaRecherche("favoris", "", "c"), "favoris");
  });
});

describe("clair, moyen, foncé : calculés sur la couleur du catalogue", () => {
  test("le blanc est clair, le noir foncé ; chaque case a du choix sur les 497 références", () => {
    assert.deepEqual([clarteDe("#ffffff"), clarteDe("#808080"), clarteDe("#000000")], ["clair", "moyen", "fonce"]);
    const compte = Object.fromEntries(CLARTES.map((c) => [c.id, CATALOGUE.filter((m) => clarteDe(m.hex) === c.id).length]));
    assert.deepEqual(compte, { clair: 186, moyen: 193, fonce: 118 });
    // Le total est celui du catalogue : aucune couleur illisible n'est perdue.
    assert.equal(compte.clair + compte.moyen + compte.fonce, CATALOGUE.length);
  });
});
