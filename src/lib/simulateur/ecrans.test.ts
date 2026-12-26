import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { NB_ETAPES, ecranDepuisEtape, ecranPrecedent, profondeur, teintesAVider, type Ecran, type Progression } from "./ecrans";

/** Site 4.0, lot 4 : les quatre écrans (pièce, teinte, attente, résultat), le retour sans perte, la place dans l'historique. */

const PHOTO = "data:image/jpeg;base64,AAAA";
const rendu = { travailId: "cmun000000000002", simulationSiteId: "s", urlApres: "https://crm/image", urlAvant: null, references: [], le: 1 };
const sansRien: Progression = { photo: null, rendus: [] };
const avecPhoto: Progression = { photo: PHOTO, rendus: [] };
const avecRendu: Progression = { photo: PHOTO, rendus: [rendu] };

describe("les écrans du simulateur", () => {
  test("deux étapes comptées : l'attente et le résultat n'en sont pas", () => {
    assert.equal(NB_ETAPES, 2);
  });

  test("écran de départ d'après la décision de reprise : jamais un écran sans ce qu'il lui faut", () => {
    assert.equal(ecranDepuisEtape(1, sansRien), 1);
    assert.equal(ecranDepuisEtape(1, avecRendu), 1);
    assert.equal(ecranDepuisEtape(2, avecPhoto), 2);
    assert.equal(ecranDepuisEtape(2, sansRien), 1);
    assert.equal(ecranDepuisEtape(3, avecRendu), 4);
    assert.equal(ecranDepuisEtape(3, { photo: null, rendus: [rendu] }), 4, "résultat ouvert par un lien, sans la photo sur cet appareil");
    assert.equal(ecranDepuisEtape(3, avecPhoto), 2, "étape 3 sans résultat affichable : la teinte");
    assert.equal(ecranDepuisEtape(3, { photo: PHOTO, rendus: [{ ...rendu, urlApres: "" }] }), 2, "un identifiant sans image n'est pas un résultat");
  });

  test("le retour : une étape en arrière ; du résultat ou de l'attente, la teinte ; sans photo sur l'appareil, la pièce", () => {
    assert.deepEqual(([1, 2, 3, 4] as Ecran[]).map((e) => ecranPrecedent(e, avecRendu)), [1, 1, 2, 2]);
    assert.equal(ecranPrecedent(4, { photo: null, rendus: [rendu] }), 1);
  });

  test("l'historique du navigateur : une marche par étape, le résultat prend la place de l'attente", () => {
    assert.deepEqual(([1, 2, 3, 4] as Ecran[]).map(profondeur), [0, 1, 2, 2]);
  });

  test("changer de pièce vide les teintes, la même pièce les garde", () => {
    assert.equal(teintesAVider("cuisine", "cuisine"), false);
    assert.equal(teintesAVider("meubles", "cuisine"), true);
  });
});
