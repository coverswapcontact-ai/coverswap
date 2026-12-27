import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { CATALOGUE, TOUTES_LES_REFERENCES } from "./catalogue";
import { catalogueServi } from "./catalogue-servi";

/** `GET /api/catalogue`, le contrat lu par le CRM : ce qu'on propose d'un côté, ce qu'on sait encore nommer de l'autre. */

describe("le catalogue servi au CRM", () => {
  const servi = catalogueServi(TOUTES_LES_REFERENCES);

  test("les arrêtées sont à part et marquées ; ce qu'on propose ne les contient jamais", () => {
    assert.equal(servi.total, CATALOGUE.length);
    assert.deepEqual(servi.references.map((r) => r.id), CATALOGUE.map((r) => r.id));
    assert.ok(!servi.references.some((r) => r.horsCatalogue));
    assert.ok(servi.horsCatalogue.every((r) => r.horsCatalogue === true));
    assert.equal(servi.horsCatalogue.length + servi.total, TOUTES_LES_REFERENCES.length);
    const ag13 = servi.horsCatalogue.find((r) => r.id === "AG13");
    assert.ok(ag13?.nom === "Pale Oak" && ag13.image && ag13.hex, "nommée et montrée, dans un dossier d'avant");
  });

  test("les champs que le CRM lit déjà restent remplis ; la recherche y trouve l'ancien nom", () => {
    for (const r of [...servi.references, ...servi.horsCatalogue]) {
      for (const champ of ["id", "nom", "famille", "categorie", "finition", "image"] as const) assert.ok(typeof r[champ] === "string" && r[champ], `${r.id} : ${champ}`);
      assert.ok(Array.isArray(r.tags) && r.image.startsWith("https://"), r.id);
    }
    const rm20 = servi.references.find((r) => r.id === "RM20");
    assert.ok(rm20?.nom === "Sage" && rm20.tags.some((t) => t.toLowerCase().includes("sage green")));
  });
});
