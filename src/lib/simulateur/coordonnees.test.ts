import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { validerContactSimulation } from "@/app/api/simulation/contact/validation";
import { corpsDemandeSimulation } from "./demande";
import { emailValide, envoyerPuisLancer, erreursContact, erreursDevis, erreursFenetre, lireContact, sansErreur } from "./coordonnees";

/**
 * LA GARANTIE (décembre 2026, gardée au site 4.0) : aucune génération sans prénom ni téléphone, pièce d'exemple comprise,
 * donc aucun résultat. Elle tient par construction : `lancerGeneration` n'est appelé qu'à un endroit (`useGeneration ›
 * lancer`), qui exige un contact ; et le lead est créé AVANT. L'écran, le retour, le rechargement et la pièce d'exemple sont
 * joués au navigateur par `scripts/parcours-simulateur.mjs`. Jeux de test fictifs, aucun réseau.
 */
const lire = (f: string) => readFileSync(path.join(process.cwd(), "src", f), "utf8").replace(/\r\n/g, "\n");
const sources = (dossier: string): string[] => readdirSync(path.join(process.cwd(), "src", dossier), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sources(`${dossier}/${e.name}`) : /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [`${dossier}/${e.name}`] : []));
const FICTIF = { name: "Camille", phone: "06 00 00 00 00", email: "" };

describe("le contact : prénom et téléphone", () => {
  test("la petite fenêtre demande aussi l'e-mail (mission 2027), jamais la ville", () => {
    assert.deepEqual(erreursFenetre({ ...FICTIF, email: "camille@example.com" }), {});
    assert.deepEqual(Object.keys(erreursFenetre({ name: "", phone: "", email: "" })), ["name", "phone", "email"]);
    assert.deepEqual(Object.keys(erreursFenetre({ ...FICTIF, email: "camille@" })), ["email"]);
  });

  test("prénom et téléphone sont exigés partout, un message par champ", () => {
    assert.deepEqual(erreursContact(FICTIF), {});
    assert.deepEqual(Object.keys(erreursContact({ name: " ", phone: "" })), ["name", "phone"]);
    assert.match(erreursContact({ ...FICTIF, name: "" }).name ?? "", /prénom/);
    assert.match(erreursContact({ ...FICTIF, phone: "" }).phone ?? "", /Indiquez votre téléphone/);
    assert.match(erreursContact({ ...FICTIF, phone: "06 12" }).phone ?? "", /dix chiffres/);
    for (const bon of ["0612345678", "+33 6 12 34 56 78", "06.12.34.56.78", "612345678"]) assert.ok(sansErreur(erreursContact({ ...FICTIF, phone: bon })), bon);
    assert.ok(!sansErreur(erreursContact({ ...FICTIF, phone: "0".repeat(16) })));
  });

  test("le devis : e-mail, ville, code postal à cinq chiffres", () => {
    assert.deepEqual(erreursDevis({ email: "camille@exemple.test", ville: "Lattes", codePostal: "34970" }), {});
    assert.deepEqual(Object.keys(erreursDevis({ email: "camille@", ville: " ", codePostal: "3497" })), ["email", "ville", "codePostal"]);
    assert.equal(emailValide(" a@b.fr "), true);
    assert.equal(emailValide("a@b"), false);
  });

  test("relu dans la mémoire de l'appareil : complet, ou redemandé", () => {
    assert.deepEqual(lireContact(FICTIF), FICTIF);
    assert.deepEqual(lireContact({ name: " Camille ", phone: "0600000000" }), { name: "Camille", phone: "0600000000", email: "" });
    for (const v of [null, undefined, "x", {}, { name: "Camille" }, { name: "", phone: "0600000000" }, { name: "Camille", phone: "06" }, { name: 3, phone: "0600000000" }]) assert.equal(lireContact(v), null, JSON.stringify(v));
  });
});

describe("la garantie : pas de contact, pas de génération", () => {
  test("le lead est envoyé AVANT la génération ; lead refusé : rien n'est lancé", async () => {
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

  test("`lancerGeneration` n'est appelé qu'une fois dans tout le site, dans `lancer`, qui s'arrête sans téléphone", () => {
    const appelants = sources("app").concat(sources("components"), sources("lib")).filter((f) => /\blancerGeneration\(/.test(lire(f)) && f !== "lib/simulateur/generation-client.ts");
    assert.deepEqual(appelants, ["app/simulateur/_components/useGeneration.ts"]);
    const g = lire("app/simulateur/_components/useGeneration.ts");
    assert.equal((g.match(/\blancerGeneration\(/g) ?? []).length, 1);
    assert.match(g, /const lancer = async \(contact: ContactSimulateur, jetonCaptcha: string \| null\) => \{\s*if \(!contact\.phone \|\| /);
    // `lancer` n'est pas rendu : seuls `valider` (le lead d'abord) et `relancer` (contact déjà laissé) y mènent.
    assert.match(g, /return \{ occupe, erreur, echec, setEchec, refus, setRefus, effacer, valider, relancer \};/);
    assert.match(g, /envoyerPuisLancer\(\{\s*envoyerLead: async \(\) => \{\s*const lead = await envoyerLead\(contact\);\s*\/\/[^\n]*\n\s*if \(lead\.ok\) mettreAJour\(\{ contact \}\);/, "le contact n'est retenu que si le lead existe");
  });

  test("le simulateur : « Voir ma cuisine en… » ne relance que si le contact est connu ; aucune exception pour une pièce d'exemple", () => {
    const s = lire("app/simulateur/_components/Simulateur.tsx");
    assert.match(s, /if \(etat\.contact\) void gen\.relancer\(etat\.contact\);/);
    assert.equal((s.match(/gen\.(relancer|valider)\(/g) ?? []).length, 2, "deux portes, pas une de plus");
    assert.match(s, /onValider=\{\(contact\) => void gen\.valider\(contact\)\}/);
    assert.doesNotMatch(s, /exemple[^\n]*gen\.(relancer|valider)/);
    // Et un résultat ne s'affiche que s'il existe : un rendu gardé, jamais une image de la bibliothèque.
    assert.match(s, /\{ecran === 4 && rendu \? \(/);
    for (const f of sources("app/simulateur/_components")) assert.doesNotMatch(lire(f), /\bapres-(bois|couleur|pierre)\b|versions\[/, f);
  });

  test("le corps du lead avant génération : photo, matières, drapeau, jamais le lien d'espace ; la route le garde", () => {
    const base = { formulaire: { ...FICTIF, ville: "", codePostal: "" }, connus: { ville: null, codePostal: null }, projet: "cuisine", parcoursId: "0b6c1d1e-0000-4000-8000-000000000001", simulationIds: [], references: [{ libelle: "Façades", ref: "NF13", nom: "Blanc" }], echec: null, avantGeneration: { photo: "data:image/jpeg;base64,AAAA" }, jetonCaptcha: null, acquisition: {}, consentement: {}, page: "/simulateur" };
    const corps = corpsDemandeSimulation(base);
    assert.equal(corps.avantGeneration, true);
    assert.equal(corps.photoAvant, "data:image/jpeg;base64,AAAA");
    assert.equal(corps.afficherLienEspace, undefined);
    assert.match(String(corps.references), /NF13/);
    // Sans e-mail ni ville (un contact gardé d'avant n'a pas d'e-mail), le lead est valable ; la case des e-mails commerciaux n'étant pas à l'écran, rien n'en est dit.
    const v = validerContactSimulation(corps);
    assert.ok(v.ok && v.contact.avantGeneration === true && v.contact.photoAvant);
    assert.ok(!("consentementMail" in corps));
    // Sur une pièce d'exemple, l'avant ne part jamais comme photo du visiteur.
    assert.equal(corpsDemandeSimulation({ ...base, exemple: "cuisine-bordeaux-brillante" }).photoAvant, undefined);
  });

  test("les e-mails commerciaux : la preuve de la case ne part que de la feuille du devis, la seule qui la montre, jamais cochée d'avance", () => {
    assert.match(lire("app/simulateur/_components/useGeneration.ts"), /consentement: \{\},/);
    assert.match(lire("app/simulateur/_components/useDemande.ts"), /consentement: d\.genre === "devis" \? consentementPourEnvoi\(!!d\.consentement, "simulateur"\) : \{\},/);
    assert.deepEqual(sources("app/simulateur/_components").filter((f) => lire(f).includes("<CaseConsentement")), ["app/simulateur/_components/FeuilleDevis.tsx"]);
    assert.match(lire("app/simulateur/_components/FeuilleDevis.tsx"), /const \[consentement, setConsentement\] = useState\(false\);/);
  });

  test("plus aucune promesse inverse sur le site", () => {
    for (const f of ["app/simulateur/page.tsx", "app/simulateur/_components/EcranPiece.tsx", "app/simulateur/_components/EcranTeinte.tsx", "app/simulateur/_components/EcranGeneration.tsx", "app/comment-ca-marche/page.tsx", "components/accueil/DernierAppel.tsx", "data/faq.ts", "app/llms.txt/route.ts"]) {
      const code = lire(f);
      for (const motif of [/sans inscription/i, /ne sont pas demandées/, /ne sont demandées que/, /Dois-je laisser mes coordonnées/, /sans e-mail ni téléphone/]) assert.doesNotMatch(code, motif, `${f} ${motif}`);
    }
  });
});
