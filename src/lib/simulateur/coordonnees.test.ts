import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EcranCoordonnees } from "@/app/simulateur/_components/EcranCoordonnees";
import { FORMULAIRE_VIDE } from "@/app/simulateur/_components/Formulaires";
import { validerContactSimulation } from "@/app/api/simulation/contact/validation";
import { corpsDemandeSimulation } from "./demande";
import { envoyerPuisLancer, erreurCoordonnees, etapeAuClic } from "./coordonnees";

/**
 * Aucune vraie génération sans contact (décembre 2026) : « Voir le résultat » mène à l'écran des coordonnées tant que
 * le contact n'est pas pris ; le lead part AVANT `lancerGeneration` ; les pièces d'exemple déjà calculées n'y passent
 * pas. Jeux de test fictifs, aucun réseau.
 */
const lire = (f: string) => readFileSync(path.join(process.cwd(), "src", f), "utf8");
const FICTIF = { name: "Camille", phone: "06 00 00 00 00", email: "camille@exemple.test", codePostal: "" };

describe("coordonnées avant la génération", () => {
  test("sans contact, le clic mène à l'écran des coordonnées ; avec, à la génération", () => {
    assert.equal(etapeAuClic(null), "coordonnees");
    assert.equal(etapeAuClic(FICTIF), "generation");
  });

  test("prénom, téléphone et e-mail exigés ; code postal facultatif mais à 5 chiffres", () => {
    assert.equal(erreurCoordonnees(FICTIF), null);
    assert.match(erreurCoordonnees({ ...FICTIF, name: " " }) ?? "", /prénom/);
    assert.match(erreurCoordonnees({ ...FICTIF, phone: "06" }) ?? "", /téléphone/);
    assert.match(erreurCoordonnees({ ...FICTIF, email: "" }) ?? "", /e-mail/);
    assert.match(erreurCoordonnees({ ...FICTIF, codePostal: "123" }) ?? "", /5 chiffres/);
    assert.equal(erreurCoordonnees({ ...FICTIF, codePostal: "33000" }), null);
  });

  test("le lead est envoyé AVANT lancerGeneration ; lead refusé : rien n'est lancé", async () => {
    const ordre: string[] = [];
    const ok = await envoyerPuisLancer({
      envoyerLead: async () => (ordre.push("lead"), { ok: true, leadId: "lead-fictif" }),
      attendreJeton: async () => (ordre.push("jeton"), "jeton-2"),
      lancer: async (jeton) => (ordre.push(`lancer:${jeton}`), "lance"),
    });
    assert.deepEqual(ordre, ["lead", "jeton", "lancer:jeton-2"]);
    assert.deepEqual(ok, { ok: true, leadId: "lead-fictif", lancement: "lance" });

    let lance = false;
    const refus = await envoyerPuisLancer({ envoyerLead: async () => ({ ok: false, message: "non" }), attendreJeton: async () => null, lancer: async () => void (lance = true) });
    assert.deepEqual(refus, { ok: false, message: "non" });
    assert.equal(lance, false);
  });

  test("le corps du lead avant génération : photo, matières, drapeau, jamais le lien d'espace ; la route le garde", () => {
    const corps = corpsDemandeSimulation({
      formulaire: { ...FICTIF, ville: "" },
      connus: { ville: null, codePostal: null },
      projet: "cuisine",
      parcoursId: "0b6c1d1e-0000-4000-8000-000000000001",
      simulationIds: [],
      references: [{ libelle: "Façades", ref: "NF13", nom: "Blanc" }],
      echec: null,
      avantGeneration: { photo: "data:image/jpeg;base64,AAAA" },
      jetonCaptcha: null,
      acquisition: {},
      consentement: {},
      page: "/simulateur",
    });
    assert.equal(corps.avantGeneration, true);
    assert.equal(corps.photoAvant, "data:image/jpeg;base64,AAAA");
    assert.equal(corps.afficherLienEspace, undefined);
    assert.match(String(corps.references), /NF13/);
    const v = validerContactSimulation(corps);
    assert.ok(v.ok && v.contact.avantGeneration === true && v.contact.photoAvant);
    // Sur une pièce d'exemple, l'avant ne part jamais comme photo du visiteur.
    const exemple = corpsDemandeSimulation({ formulaire: { ...FICTIF, ville: "" }, connus: { ville: null, codePostal: null }, projet: "cuisine", parcoursId: null, simulationIds: [], references: [], echec: null, avantGeneration: { photo: "data:image/jpeg;base64,AAAA" }, exemple: "cuisine-bordeaux-brillante", jetonCaptcha: null, acquisition: {}, consentement: {}, page: "/simulateur" });
    assert.equal(exemple.photoAvant, undefined);
  });

  test("l'écran : prénom, téléphone, e-mail exigé, code postal facultatif, consentement et mention RGPD, texte honnête", () => {
    const html = renderToStaticMarkup(createElement(EcranCoordonnees, { formulaire: FORMULAIRE_VIDE, onFormulaire: () => {}, occupe: false, erreur: null, onValider: () => {}, onRetour: () => {}, captcha: null }));
    for (const id of ["avant-nom", "avant-tel", "avant-email", "avant-cp", "consentement-avant"]) assert.match(html, new RegExp(`id="${id}"`), id);
    assert.match(html, /id="avant-email"[^>]*required|required[^>]*id="avant-email"/);
    assert.doesNotMatch(html, /id="avant-cp"[^>]*required/);
    assert.match(html, /Le rendu est gratuit/);
    assert.match(html, /politique-confidentialite/);
  });

  test("le simulateur : « Voir le résultat » passe par l'écran des coordonnées, le lead part avant lancerGeneration, le rendu est rattaché et envoyé", () => {
    const s = lire("app/simulateur/_components/Simulateur.tsx");
    assert.match(s, /if \(etapeAuClic\(coord\.contact\) === "generation"\) return lancer\(jetonCaptcha, coord\.contact\);\s+setFormulaire[^\n]+\s+coord\.ouvrir\(\);/, "sans contact : l'écran, pas la génération");
    assert.equal((s.match(/lancerGeneration\(\{/g) ?? []).length, 1, "un seul appel, dans `lancer`");
    assert.match(s, /onGenerer=\{\(\) => void generer\(\)\}/, "le bouton passe par `generer`, jamais directement par `lancer`");
    assert.match(s, /if \(connu\) void demanderAEtrePrevenu\(\{ travailId: lancement\.travailId/, "le rendu rattaché et envoyé par e-mail");
    assert.match(s, /contactConnu=\{coord\.contact\}/, "après le rendu, les coordonnées ne sont pas redemandées");
    const h = lire("app/simulateur/_components/useCoordonnees.ts");
    assert.match(h, /envoyerPuisLancer\(\{\s*envoyerLead,/);
    assert.match(h, /avantGeneration: etat\.photo \? \{ photo: etat\.photo \} : null/);
    assert.match(h, /fetch\("\/api\/simulation\/contact"/);
  });

  test("les exemples déjà calculés restent visibles sans coordonnées : rien n'y appelle la génération ni l'écran", () => {
    for (const f of ["app/simulateur/_components/ExemplesPhoto.tsx", "app/simulateur/_components/useExemple.ts"]) {
      const code = lire(f);
      for (const motif of [/lancerGeneration/, /generation-client/, /EcranCoordonnees/, /coordonnees/]) assert.doesNotMatch(code, motif, `${f} ${motif}`);
    }
  });

  test("plus aucune promesse inverse sur le site", () => {
    for (const f of ["app/simulateur/page.tsx", "app/simulateur/_components/EcranPhoto.tsx", "app/simulateur/_components/EcranPiece.tsx", "app/comment-ca-marche/page.tsx", "components/accueil/DernierAppel.tsx", "data/faq.ts", "app/llms.txt/route.ts"]) {
      const code = lire(f);
      for (const motif of [/sans inscription/i, /ne sont pas demandées/, /ne sont demandées que/, /Dois-je laisser mes coordonnées/, /sans e-mail ni téléphone/]) assert.doesNotMatch(code, motif, `${f} ${motif}`);
    }
  });
});
