import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { ELEMENTS } from "./elements";
import { boutonVoir, ongletDeZone, phraseAttente, questionPiece, questionTeinte, textesPiece, titreResultat } from "./textes-piece";
import { ZONES_REPLI } from "./zones";

/** Site 4.0, lot 4 : les phrases accordées à la pièce et à la zone, écrites à la main, avec un repli pour ce que le CRM ajouterait. */
const espaces = (t: string) => t.replace(/\u00a0/g, " ");

describe("les phrases du simulateur", () => {
  test("chaque pièce et chaque zone publiées ont leur phrase, jamais le repli", () => {
    for (const p of ZONES_REPLI.pieces) {
      assert.match(questionPiece(p.id), /voulez-vous voir refai(t|te) \?$/, p.id);
      if (p.id !== "mur-plafond") assert.notEqual(textesPiece(p.id).ma, "ma pièce", p.id);
      for (const z of p.zones) {
        assert.match(questionTeinte(z), /^Quelle teinte pour (vos|votre|la façade de votre|le plateau de votre) .+ \?$/, z.id);
        assert.match(phraseAttente(p.id, [z.id]), /^(Vos .+ prennent leur|Votre .+ prend sa|La façade de votre bar prend sa|Le plateau de votre bar prend sa) teinte…$/, z.id);
        assert.ok(ongletDeZone(z).length <= 17, `${z.id} : l'onglet reste court`);
      }
    }
    assert.equal(questionTeinte({ id: "nouvelle", libelle: "Niche" }), "Quelle teinte ? (Niche)");
    assert.equal(phraseAttente("cuisine", ["nouvelle"]), "Votre cuisine prend ses teintes…");
    assert.equal(textesPiece("piece-nouvelle").votre, "votre pièce");
    assert.equal(textesPiece("constructor").votre, "votre pièce", "un nom de propriété d'objet n'est pas une pièce");
  });

  test("les éléments précis : une question à leur nom ; un élément inconnu : celle de la pièce", () => {
    for (const e of ELEMENTS) assert.notEqual(questionPiece(e.piece, e.id), questionPiece(e.piece), e.id);
    assert.equal(questionPiece("cuisine", "four"), "Quelle cuisine voulez-vous voir refaite ?");
  });

  test("le bouton et le titre répètent la teinte ; plusieurs teintes ; aucune", () => {
    assert.equal(boutonVoir("cuisine", ["Deep Green"]), "Voir ma cuisine en Deep Green");
    assert.equal(boutonVoir("cuisine", ["Deep Green", "Pale Oak"]), "Voir ma cuisine avec ces 2 teintes");
    assert.equal(boutonVoir("cuisine", ["Deep Green", "Deep Green"]), "Voir ma cuisine en Deep Green", "un même film sur deux zones ne compte qu'une fois");
    assert.equal(boutonVoir("meubles", []), "Voir mon meuble");
    assert.equal(espaces(titreResultat("cuisine", ["Deep Green", "Pale Oak"])), "Votre cuisine en Deep Green et Pale Oak");
    assert.equal(espaces(titreResultat("cuisine", ["A", "B", "C"])), "Votre cuisine avec ces 3 teintes");
    assert.equal(titreResultat("cuisine", []), "Votre cuisine");
  });

  test("sur une pièce d'exemple : jamais « ma », « vos » ni « votre »", () => {
    for (const p of ZONES_REPLI.pieces) {
      const phrases = [boutonVoir(p.id, ["X"], true), titreResultat(p.id, ["X"], true), phraseAttente(p.id, [], true), ...p.zones.flatMap((z) => [questionTeinte(z, true), phraseAttente(p.id, [z.id], true)])];
      for (const phrase of phrases) assert.doesNotMatch(phrase, /\b(ma|mon|mes|vos|votre)\b/i, phrase);
    }
  });
});
