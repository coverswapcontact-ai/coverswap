import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TEINTE_PRINCIPALE } from "@/components/simulation/Bouton";
import { corpsDemandeSimulation, messageDemande } from "@/lib/simulateur/demande";
import type { RenduSimulateur, Selection } from "@/lib/simulateur/reprise";
import { CartelComposition } from "./CartelComposition";
import EcranResultat from "./EcranResultat";

/**
 * Site 3.0, lot E4 ; site 4.0, lot 4 : sous le résultat, le cartel de la composition (références réelles, zones, liens vers
 * les fiches) et « Recevoir ces échantillons chez moi », qui ouvre la demande de devis avec la case des échantillons cochée ;
 * la demande dit les références. Rien n'est envoyé ici : rendus statiques, aucun réseau.
 */
const lire = (f: string) => readFileSync(path.join(process.cwd(), "src", f), "utf8");
const texte = (html: string) => html.replace(/&#x27;|&apos;/g, "'");
const rien = () => undefined;
const principaux = (html: string) => [...html.matchAll(/class="([^"]*)"/g)].filter(([, classes]) => classes.includes(TEINTE_PRINCIPALE)).length;
const choix = (ref: string, nom: string, famille: string, finition = "Soft"): Selection => ({ ref, nom, famille, finition, categorie: "", tags: [], image: "" });
const RENDU: RenduSimulateur = {
  travailId: "cmun000000000001",
  simulationSiteId: "cmun000000000002",
  urlApres: "https://crm.coverswap.fr/api/simulate/image?id=1",
  urlAvant: null,
  references: [
    { zone: "facades-cuisine", libelle: "Façades", ref: "NF13", nom: "Deep Green" },
    { zone: "plan-de-travail", libelle: "Plan de travail", ref: "AG13", nom: "Pale Oak" },
  ],
  le: 1,
};
const SELECTIONS = { "facades-cuisine": choix("NF13", "Deep Green", "couleur"), "plan-de-travail": choix("K1", "Black", "couleur") };
const cartel = (onEchantillons?: () => void, references = RENDU.references) => texte(renderToStaticMarkup(createElement(CartelComposition, { references, selections: SELECTIONS, onEchantillons })));
const DEVIS_ENVOYE = { travailId: RENDU.travailId, lienEspace: null, phraseRappel: null };
const resultat = (devis: typeof DEVIS_ENVOYE | null = null) =>
  texte(
    renderToStaticMarkup(
      createElement(EcranResultat, { projet: "cuisine", rendu: RENDU, rendus: [RENDU], photo: null, fondu: false, onFonduFini: rien, onChoisirRendu: rien, selections: SELECTIONS, estimation: { type: "sur-devis" }, onRappel: rien, rappelEnCours: false, rappel: null, devis, erreur: null, onAutreTeinte: rien, onDevis: rien, onEchantillons: rien, onRecommencer: rien, onRetour: rien, captcha: null, contact: null })
    )
  );

describe("lot E4 : le cartel de la composition", () => {
  test("les références réelles du rendu, leurs zones, nom et vignette ; famille et finition quand la sélection est ce film ; un lien vers chaque fiche", () => {
    const html = cartel(rien);
    assert.match(html, /La composition/);
    assert.match(html, /aria-label="Films utilisés"/);
    for (const r of RENDU.references) {
      assert.ok(html.includes(`>${r.libelle}</span>`), r.libelle);
      assert.ok(html.includes(r.nom) && html.includes(r.ref), r.ref);
      assert.ok(html.includes(`/api/site/echantillons/${r.ref}?l=320`), `vignette ${r.ref}`);
    }
    assert.match(html, /href="\/matieres\/couleur\/NF13"/, "famille connue : la fiche");
    assert.match(html, /Couleur · Standard/);
    // AG13 rendu alors que la zone porte K1 aujourd'hui : rien n'est deviné, le présentoir s'ouvre sur la référence.
    assert.match(html, /href="\/matieres\?ref=AG13"/);
    assert.equal((html.match(/>Voir la fiche</g) ?? []).length, 2);
    assert.equal(principaux(html), 0);
  });

  test("« Recevoir ces échantillons chez moi » : un bouton de 44 px, seulement avant l'envoi du devis ; rien ne part du cartel", () => {
    assert.match(cartel(rien), /<button type="button"[^>]*min-h-\[44px\][^>]*>Recevoir ces échantillons chez moi<\/button>/);
    assert.doesNotMatch(cartel(), /Recevoir ces échantillons/);
    assert.equal(cartel(rien, []), "", "pas de film, pas de cartel");
    assert.match(resultat(), /La composition[\s\S]*>Recevoir ces échantillons chez moi</);
    assert.doesNotMatch(resultat(DEVIS_ENVOYE), /Recevoir ces échantillons/);
    assert.doesNotMatch(resultat(), /Essayer cette composition chez moi/);
    assert.doesNotMatch(lire("app/simulateur/_components/CartelComposition.tsx"), /fetch\(|sendBeacon/);
  });

  test("la feuille du devis : la case des échantillons décochée par « Recevoir mon devis », cochée par le lien, avec les références en clair", () => {
    // La feuille est un portail, que React ne rend pas côté serveur : la source ici, le geste dans `scripts/parcours-simulateur.mjs`.
    const s = lire("app/simulateur/_components/Simulateur.tsx");
    assert.match(s, /onDevis=\{\(\) => setDevis\(\{ genre: "devis", echantillons: false \}\)\}/);
    assert.match(s, /onEchantillons=\{\(\) => setDevis\(\{ genre: "devis", echantillons: true \}\)\}/);
    const f = lire("app/simulateur/_components/FeuilleDevis.tsx");
    assert.match(f, /const \[echantillons, setEchantillons\] = useState\(devis && ouverture\.echantillons\);/);
    assert.match(f, /name="echantillons" checked=\{echantillons\}/);
    assert.match(f, /\{rendu\.references\.map\(\(r\) => `\$\{r\.libelle\} : \$\{r\.ref\}`\)\.join\(" · "\)\}/);
    assert.match(lire("app/simulateur/_components/useDemande.ts"), /echantillons: d\.echantillons,/);
    // Seule la feuille du devis en parle : ni le rappel, ni la demande faite à la main après un échec.
    assert.equal((s.match(/echantillons/g) ?? []).length, 2);
  });

  test("le message de la demande : « Souhaite recevoir les échantillons : RÉF (zone), … », seulement si la case est cochée ; avec l'exemple, deux lignes", () => {
    assert.equal(messageDemande({ echantillons: true, references: RENDU.references }), "Souhaite recevoir les échantillons : NF13 (Façades), AG13 (Plan de travail)");
    assert.equal(messageDemande({ echantillons: false, references: RENDU.references }), "");
    assert.equal(messageDemande({ echantillons: true, references: [] }), "");
    const base = { formulaire: { name: "Aline", phone: "0611000001", email: "", ville: "Lattes", codePostal: "34970" }, connus: { ville: null, codePostal: null }, projet: "cuisine", parcoursId: null, simulationIds: [], references: RENDU.references, echec: null, jetonCaptcha: null, acquisition: {}, consentement: {}, page: "/simulateur" };
    assert.equal(corpsDemandeSimulation({ ...base, echantillons: true, exemple: "cuisine-l-hetre" }).message, "Simulation sur une pièce d'exemple : cuisine-l-hetre\nSouhaite recevoir les échantillons : NF13 (Façades), AG13 (Plan de travail)");
    assert.ok(!("echantillons" in corpsDemandeSimulation({ ...base, echantillons: true })), "pas de champ à part : la note seulement");
  });
});
