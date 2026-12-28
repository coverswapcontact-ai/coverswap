import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import EcranResultat from "@/app/simulateur/_components/EcranResultat";
import { EspacePret } from "@/app/simulateur/_components/EspacePret";
import { TaillePiece } from "@/app/simulateur/_components/TaillePiece";
import { ARGUMENTS_PRO, LIGNE_PRO, PAIRE_COMPTOIR_PRO, REFERENCES_PRO, SOURCE_FORMULAIRE_PRO, TITRE_PRO } from "@/app/pro/contenu";
import { AVANTAGES_DEVIS_EN_LIGNE, ETAPES_DEVIS_EN_LIGNE, INTRO_DEVIS_EN_LIGNE, LIEN_DEVIS_EN_LIGNE, TITRE_DEVIS_EN_LIGNE } from "@/app/comment-ca-marche/devis-en-ligne";
import ContenuPrestation from "@/components/ContenuPrestation";
import { classesBouton, TEINTE_PRINCIPALE } from "@/components/simulation/Bouton";
import { getPrestation } from "@/data/prestations";
import { resolveSource } from "./crm";
import { estimer, texteEstimation } from "./estimation";
import { MAX_PHOTOS, photosARetenir } from "./photos-formulaire";
import { creneauxProposes } from "./rappel";
import { corpsDemandeSimulation } from "./simulateur/demande";
import { appliquerMatiereDemandee, lireRefDemandee } from "./simulateur/matiere-demandee";
import { migrerEtat, type RenduSimulateur } from "./simulateur/reprise";
import { ZONES_REPLI } from "./simulateur/zones";
import { chargerTarifs, tarifsLisibles, type TarifsSite } from "./tarifs-site";
import { messageWhatsAppSimulation } from "./whatsapp";

/**
 * Mission 16 (partie 4) — le tunnel côté site, hors estimation et rappel (leurs fichiers) : sources des
 * formulaires, message WhatsApp qui cite la simulation, corps de la demande, matière présélectionnée, tarifs du CRM
 * (lecture et repli), mémoire du parcours, écrans rendus (un seul bouton principal, champs réduits, espace affiché
 * sans rien envoyer), /pro (comptoir et lieux « Ambiance », réalisations PRO d'abord, textes de l'ancienne page repris) et /contact.
 */

const SRC = join(process.cwd(), "src");
const lire = (chemin: string) => readFileSync(join(SRC, chemin), "utf8");
/** Les boutons principaux d'un écran rendu : les éléments qui portent les teintes de `classesBouton("principal")` (le rouge depuis le lot B2). */
const principaux = (html: string) => [...html.matchAll(/class="([^"]*)"/g)].filter(([, classes]) => classes.includes(TEINTE_PRINCIPALE)).length;

const TARIFS: TarifsSite = {
  version: 1,
  familles: [
    {
      id: "CUISINE",
      sousParties: [
        { id: "facades-hautes", libelle: "Façades hautes", metrage: true, prixUnitaire: 170, unite: "ml" },
        { id: "facades-basses", libelle: "Façades basses", metrage: true, prixUnitaire: 170, unite: "ml" },
      ],
      formats: [
        { id: "une-rangee", libelle: "Petite", aide: "Un seul mur, ≈ 3 m", metres: 3 },
        { id: "en-l", libelle: "Moyenne", aide: "En L, ≈ 5 m", metres: 5 },
        { id: "ilot", libelle: "Grande", aide: "Avec îlot, ≈ 8 m", metres: 8 },
      ],
    },
  ],
};
const RENDU: RenduSimulateur = { travailId: "cmun000000000001", simulationSiteId: "cmun000000000002", urlApres: "https://crm.example.test/a.jpg", urlAvant: null, references: [{ zone: "facades-cuisine", libelle: "Façades (toutes)", ref: "K1", nom: "Black Mat" }, { zone: "plan-de-travail", libelle: "Plan de travail", ref: "MK15", nom: "Travertin" }], le: 1 };

describe("sources des formulaires (resolveSource)", () => {
  test("/contact → SITE_CONTACT (plus SITE_DEVIS) ; SITE_PRO explicite ; simulateur ; l'ancien /devis reste lu", () => {
    const cas: [string | undefined, string][] = [
      ["coverswap.fr/contact", "SITE_CONTACT"],
      ["SITE_PRO", "SITE_PRO"],
      ["coverswap.fr/pro", "SITE_PRO"],
      ["SITE_CONTACT", "SITE_CONTACT"],
      ["coverswap.fr/simulateur", "SITE_SIMULATEUR"],
      ["coverswap.fr/devis", "SITE_DEVIS"],
      ["coverswap.fr/prestations/professionnel", "SITE_CONTACT"],
      [undefined, "SITE_CONTACT"],
    ];
    for (const [brut, attendu] of cas) assert.equal(resolveSource(brut), attendu, String(brut));
    assert.equal(SOURCE_FORMULAIRE_PRO, "SITE_PRO");
    assert.match(lire("app/pro/_components/FormulairePro.tsx"), /source: SOURCE_FORMULAIRE_PRO/);
    assert.match(lire("app/contact/_components/FormulaireContact.tsx"), /source="coverswap\.fr\/contact"/);
  });
});

describe("WhatsApp après le rendu", () => {
  test("le message cite la pièce et les films ; rien de personnel, jamais le lien de l'espace (un accès, dans l'adresse de wa.me)", () => {
    assert.equal(messageWhatsAppSimulation("cuisine", RENDU.references), "Bonjour, je viens de simuler ma cuisine (façades K1 Black Mat, plan de travail MK15 Travertin) sur coverswap.fr.");
    assert.equal(messageWhatsAppSimulation("meubles", []), "Bonjour, je viens de simuler mes meubles sur coverswap.fr.");
    assert.equal(messageWhatsAppSimulation.length, 2, "plus de paramètre pour le lien");
    const html = renderToStaticMarkup(createElement(EspacePret, { lienEspace: "https://coverswap.fr/e/abcd1234-signature", phraseRappel: null, messageWhatsApp: messageWhatsAppSimulation("cuisine", RENDU.references) }));
    const liensWhatsApp = html.match(/href="https:\/\/wa\.me\/[^"]*"/g) ?? [];
    assert.ok(liensWhatsApp.length > 0);
    assert.ok(liensWhatsApp.every((l) => !l.includes("%2Fe%2F") && !l.includes("/e/")), "le lien de l'espace n'est pas dans l'adresse de WhatsApp");
  });
});

describe("la demande de devis du simulateur", () => {
  test("corps : ville connue reprise, fourchette et taille, créneau ; pas de photo sans échec", () => {
    const corps = corpsDemandeSimulation({
      formulaire: { name: " Aline ", phone: "06 11 00 00 01", email: "", ville: "", codePostal: "" },
      connus: { ville: "Lattes", codePostal: "34970" },
      projet: "cuisine",
      parcoursId: "aaaaaaaa-1604-4000-8000-000000000001",
      simulationIds: ["cmun000000000002"],
      references: RENDU.references,
      echec: null,
      jetonCaptcha: null,
      acquisition: { campagne: "printemps", canal: "meta/paid", pageEntree: "/" },
      consentement: { consentementMail: false },
      page: "/simulateur",
      extra: { estimation: estimer({ famille: "CUISINE", format: "en-l", tarifs: TARIFS, zonesChoisies: ["facades-cuisine"] }), rappelCreneau: "demain-10h" },
    });
    assert.deepEqual(
      [corps.name, corps.ville, corps.codePostal, corps.referenceChoisie, corps.estimationMin, corps.estimationMax, corps.formatPiece, corps.rappelCreneau, corps.canal, corps.pageEntree, corps.formulaire, "photoAvant" in corps, corps.afficherLienEspace],
      ["Aline", "Lattes", "34970", "K1", 1500, 1900, "Moyenne · En L, ≈ 5 m", "demain-10h", "meta/paid", "/", "simulateur · /simulateur", false, true]
    );
    const secours = corpsDemandeSimulation({ formulaire: { name: "Basile", phone: "0611000002", email: "", ville: "Pérols", codePostal: "34470" }, connus: { ville: null, codePostal: null }, projet: "cuisine", parcoursId: null, simulationIds: [], references: [], echec: { photo: "data:image/jpeg;base64,AAAA", raison: "credit" }, jetonCaptcha: "jeton", acquisition: {}, consentement: {}, page: "/simulateur" });
    // Après un échec, l'écran ne montre pas de lien : la demande ne demande pas l'ouverture de l'espace.
    assert.deepEqual([secours.ville, secours.photoAvant, secours.simulationEchouee, "estimationMin" in secours, "rappelCreneau" in secours, "afficherLienEspace" in secours], ["Pérols", "data:image/jpeg;base64,AAAA", "credit", false, false, false]);
    assert.match(lire("app/api/simulation/contact/route.ts"), /afficherLienEspace: c\.afficherLienEspace/);
  });

  test("le simulateur : `?ref=` lu au montage, ESTIMATION_VUE une fois par parcours, RAPPEL_DEMANDE après l'envoi, lien de l'espace lu dans la réponse", () => {
    const s = lire("app/simulateur/_components/Simulateur.tsx");
    const d = lire("app/simulateur/_components/useDemande.ts");
    assert.match(s, /refDemandee: lireRefDemandee\(parametres\.get\("ref"\)\) \?\? base\.refDemandee/);
    assert.match(s, /if \(estimationVue\.current\) return;\s*estimationVue\.current = true;\s*envoyerEvenement\("ESTIMATION_VUE"/);
    assert.match(s, /estimationVue\.current = false;/, "« Nouvelle simulation » réarme (une fois par simulation)");
    assert.match(s, /setEtat\(\{ \.\.\.ETAT_VIDE, projet: etat\.projet, parcoursId: etat\.parcoursId, parcoursNeLe: etat\.parcoursNeLe, ville: etat\.ville, codePostal: etat\.codePostal, contact: etat\.contact \}\)/, "« Nouvelle simulation » garde la ville et le contact connus");
    assert.match(d, /if \(d\.creneau\) envoyerEvenement\("RAPPEL_DEMANDE"/);
    assert.ok(d.indexOf('envoyerEvenement("RAPPEL_DEMANDE"') > d.indexOf("if (!res.ok)"), "après l'envoi réussi seulement");
    assert.match(d, /lienEspace: typeof data\.lienEspace === "string"/);
    assert.match(lire("app/simulateur/page.tsx"), /chargerTarifs\(\)/);
  });
});

describe("matière présélectionnée (?ref=)", () => {
  test("une référence lisible est gardée, le reste ignoré ; posée sur la première zone, ses zones incompatibles vidées", () => {
    assert.deepEqual(["K1", " NE31 ", "AB02", "", null, "<script>", "x".repeat(21)].map((v) => lireRefDemandee(v)), ["K1", "NE31", "AB02", null, null, null, null]);
    const cuisine = ZONES_REPLI.pieces[0];
    const matiere = { ref: "K1", nom: "Black Mat", famille: "couleur", finition: "mat", categorie: "", tags: [], image: "" };
    const avant = { "meubles-hauts": { ...matiere, ref: "J3" }, credence: { ...matiere, ref: "NE31" } };
    assert.deepEqual(appliquerMatiereDemandee(avant, cuisine, matiere), { "facades-cuisine": matiere, "meubles-hauts": null, "meubles-bas": null, credence: { ...matiere, ref: "NE31" } });
    assert.equal(appliquerMatiereDemandee({}, { ...cuisine, zones: [] }, matiere), null);
    assert.match(lire("app/simulateur/_components/useMatiereDemandee.ts"), /mettreAJour\(\{ refDemandee: null/);
  });

  test("mémoire du parcours : ville, code postal et matière demandée survivent à la relecture", () => {
    const etat = migrerEtat({ version: 2, projet: "cuisine", ville: "Lattes", codePostal: "34970", refDemandee: "K1" });
    assert.deepEqual([etat?.ville, etat?.codePostal, etat?.refDemandee], ["Lattes", "34970", "K1"]);
    assert.equal(migrerEtat({ version: 2, codePostal: "3497" })?.codePostal, null);
  });
});

describe("tarifs du CRM (lecture, repli)", () => {
  const reponse = (corps: unknown, status = 200) => (async () => new Response(JSON.stringify(corps), { status })) as unknown as typeof fetch;
  test("forme lue ; illisible, erreur, silence : null (l'estimation retombe sur offre.ts)", async () => {
    assert.ok(tarifsLisibles(TARIFS));
    for (const mauvais of [null, {}, { familles: [{ id: "CUISINE", sousParties: [{ id: "x", metrage: true, prixUnitaire: -3 }], formats: [] }] }, { familles: [{ id: "CUISINE", sousParties: [], formats: [{ id: "f", libelle: "F", metres: "3" }] }] }]) assert.equal(tarifsLisibles(mauvais), false, JSON.stringify(mauvais));
    assert.deepEqual(await chargerTarifs({ fetch: reponse(TARIFS) }), TARIFS);
    assert.equal(await chargerTarifs({ fetch: reponse(TARIFS, 500) }), null);
    assert.equal(await chargerTarifs({ fetch: reponse({ familles: "non" }) }), null);
    assert.equal(await chargerTarifs({ fetch: (async () => { throw new Error("réseau"); }) as unknown as typeof fetch }), null);
  });
});

describe("photos des formulaires", () => {
  test("4 au plus, images seulement, 15 Mo au plus", () => {
    const f = (type: string, size = 1000) => ({ type, size });
    assert.deepEqual(photosARetenir([f("image/jpeg"), f("application/pdf"), f("image/png", 16 * 1024 * 1024), f("image/heic")], 0), [f("image/jpeg"), f("image/heic")]);
    assert.equal(photosARetenir([f("image/jpeg"), f("image/jpeg")], 3).length, 1);
    assert.equal(photosARetenir([f("image/jpeg")], MAX_PHOTOS).length, 0);
    assert.match(lire("components/DevisForm.tsx"), /<ChampPhotos /);
    assert.match(lire("app/pro/_components/FormulairePro.tsx"), /<ChampPhotos /);
  });
});

describe("écrans du tunnel (rendus)", () => {
  const rien = () => undefined;
  const cuisine = (zones: string[]) => estimer({ famille: "CUISINE", format: null, tarifs: TARIFS, zonesChoisies: zones });
  const resultat = (maj: Partial<ComponentProps<typeof EcranResultat>> = {}) =>
    renderToStaticMarkup(createElement(EcranResultat, { projet: "cuisine", rendu: RENDU, rendus: [RENDU], photo: null, fondu: false, onFonduFini: rien, onChoisirRendu: rien, selections: {}, estimation: cuisine(["facades-cuisine", "plan-de-travail"]), onRappel: rien, rappelEnCours: false, rappel: null, devis: null, erreur: null, onAutreTeinte: rien, onDevis: rien, onEchantillons: rien, onRecommencer: rien, onRetour: rien, captcha: null, contact: null, ...maj })).replace(/&#x27;/g, "'");

  test("« Quelle taille ? » : trois formats en boutons de 44 px (plan vu de dessus), aria-pressed, autant de colonnes que de formats", () => {
    const html = renderToStaticMarkup(createElement(TaillePiece, { famille: "CUISINE", formats: TARIFS.familles[0].formats, format: "en-l", onFormat: rien }));
    assert.equal((html.match(/<button/g) ?? []).length, 3);
    assert.equal((html.match(/min-h-\[44px\]/g) ?? []).length, 3);
    assert.deepEqual(html.match(/aria-pressed="(true|false)"/g), ['aria-pressed="false"', 'aria-pressed="true"', 'aria-pressed="false"']);
    assert.equal((html.match(/<svg/g) ?? []).length, 3);
    // Trois colonnes pour la cuisine, deux pour la salle de bain (pas de case vide).
    assert.match(html, /grid-template-columns:repeat\(3, minmax\(0, 1fr\)\)/);
    const deux = renderToStaticMarkup(createElement(TaillePiece, { famille: "SDB", formats: [{ id: "un-lavabo", libelle: "Un lavabo", aide: "≈ 80 cm", metres: 0.8 }, { id: "deux-lavabos", libelle: "Deux lavabos", aide: "≈ 1,40 m", metres: 1.4 }], format: null, onFormat: rien }));
    assert.match(deux, /grid-template-columns:repeat\(2, minmax\(0, 1fr\)\)/);
    assert.equal(texteEstimation(estimer({ famille: "CUISINE", format: "en-l", tarifs: TARIFS, zonesChoisies: ["facades-cuisine"] })).replace(/\s/g, " "), "Estimation : 1 500 à 1 900 €");
  });

  test("le prix du résultat : la fourchette du calcul existant avec son astérisque, « Une estimation, pas un prix » ; « Prix sur devis » sans chiffre", () => {
    const html = resultat().replace(/\s/g, " ");
    assert.match(html, />1 200 à 3 500 €\*</);
    assert.match(html, /\* Une estimation, pas un prix, selon les surfaces et les quantités\. Le prix exact, c'est votre devis, gratuit\./);
    const surDevis = resultat({ estimation: { type: "sur-devis" } });
    assert.match(surDevis, />Prix sur devis</);
    assert.doesNotMatch(surDevis.replace(/<[^>]+>/g, " "), /€|\*/);
  });

  test("le résultat : une seule action rouge, « Recevoir mon devis » ; « Autre teinte » à côté ; aucun champ ; le devis envoyé se relit", () => {
    const html = resultat();
    assert.equal(principaux(html), 1);
    assert.match(html, new RegExp(`<button[^>]*class="[^"]*${TEINTE_PRINCIPALE}[^"]*"[^>]*>Recevoir mon devis</button>`));
    assert.match(html, />Autre teinte<\/button>/);
    assert.doesNotMatch(html, /<input|<form/, "le long formulaire n'est plus sur le résultat");
    assert.match(resultat({ devis: { travailId: RENDU.travailId, lienEspace: null, phraseRappel: null } }), />Voir ma demande<\/button>/);
  });

  test("« Lucas vous rappelle quand ? » : les créneaux de `creneauxProposes`, trois au plus, 44 px, aucun choisi d'avance ; confirmé, ils laissent la place à la date", () => {
    const html = resultat();
    const bloc = html.slice(html.indexOf("Lucas vous rappelle quand ?"));
    const attendus = creneauxProposes(new Date()).map((c) => c.libelle);
    assert.ok(attendus.length >= 1 && attendus.length <= 3);
    for (const libelle of attendus) assert.match(bloc, new RegExp(`<button[^>]*min-h-\\[44px\\][^>]*>${libelle}</button>`), libelle);
    const confirme = resultat({ rappel: { travailId: RENDU.travailId, lienEspace: "https://coverswap.fr/e/abcd1234-signature", phraseRappel: "Lucas vous appelle demain à 10 h." } });
    assert.match(confirme, /Lucas vous appelle demain à 10 h\./);
    assert.match(confirme, />Ouvrir mon espace, votre résultat y est<\/a>/);
    assert.doesNotMatch(confirme, /Lucas vous rappelle quand/);
  });

  test("la feuille du devis : ville et code postal seulement ; le contact repris, l'e-mail s'il manque ; le reste dépliable ; la taille si elle change le chiffre", () => {
    // Un portail ne se rend pas côté serveur : la source ici, les gestes et l'envoi dans `scripts/parcours-simulateur.mjs`.
    const f = lire("app/simulateur/_components/FeuilleDevis.tsx");
    assert.match(f, /const \[modifie, setModifie\] = useState\(!contact\);/, "contact connu : rien n'est redemandé");
    for (const champ of ["email", "codePostal", "ville"]) assert.match(f, new RegExp(`<Champ etiquette="[^"]+"[^>]*\\{\\.\\.\\.champ\\("${champ}"\\)\\}`), champ);
    assert.match(f, /\{modifie \|\| sansEmail \? <Champ etiquette="E-mail"/, "l'e-mail donné avant le rendu n'est pas redemandé");
    // Moins de texte (mission 2027) : la taille et les mentions sont repliées, comme dans « Être rappelé » ; la case reste, telle quelle.
    assert.deepEqual([...f.matchAll(/<summary className="[^"]+">([^<]+)</g)].map((m) => m[1]), ["Préciser la taille (facultatif)", "Vos données et nos e-mails"]);
    assert.match(f, /<details onToggle=\{montrer\}>\s*<summary[^>]*>Vos données et nos e-mails<\/summary>\s*<div[^>]*>\s*<CaseConsentement /);
    assert.match(f, /estimationCalculable\(\{ famille, tarifs, zonesChoisies: zones \}\) \? formatsDeLaFamille\(famille, tarifs\) : \[\]/);
    assert.match(f, /Gratuit, \$\{DELAI_REPONSE\}, sans engagement\./);
    const s = lire("app/simulateur/_components/Simulateur.tsx");
    assert.match(s, /<BoutonWhatsApp depuis="simulateur-resultat" message=\{messageWhatsAppSimulation\(etat\.projet, rendu\.references\)\} \/>/, "WhatsApp cite la simulation");
    assert.match(s, /<a href=\{`tel:\$\{ENTREPRISE\.telephoneInternational\}`\} className="inline-flex min-h-\[44px\]/);
  });

  test("« Votre espace est prêt » : le lien en clair, « Ouvrir mon espace », copie, rappel ; rien n'est envoyé d'ici", () => {
    const lien = "https://coverswap.fr/e/abcd1234-signature";
    const html = renderToStaticMarkup(createElement(EspacePret, { lienEspace: lien, phraseRappel: "Lucas vous appelle demain à 10 h.", messageWhatsApp: "Bonjour" }));
    assert.match(html, /Votre espace est prêt/);
    assert.ok(html.includes(`>${lien}</p>`), "lien affiché en clair");
    assert.match(html, new RegExp(`<a href="${lien}"[^>]*>Ouvrir mon espace</a>`));
    assert.match(html, /Copier le lien/);
    assert.match(html, /Lucas vous appelle demain à 10 h\./);
    assert.equal(principaux(html), 1);
    assert.ok(html.includes(`class="${classesBouton("principal")}`), "le principal est le bouton du site (classesBouton)");
    const sansLien = renderToStaticMarkup(createElement(EspacePret, { lienEspace: null, phraseRappel: null, messageWhatsApp: "Bonjour" }));
    assert.match(sansLien, /Votre résultat et vos choix nous sont parvenus\./);
    assert.match(lire("app/simulateur/_components/FeuilleDevis.tsx"), /titre="Votre demande est bien reçue"/, "le titre est celui de la feuille");
    assert.match(sansLien, /Nous vous rappelons pour finaliser\./);
    for (const f of ["EspacePret.tsx", "EcranResultat.tsx", "FeuilleDevis.tsx", "TaillePiece.tsx"]) assert.doesNotMatch(lire(`app/simulateur/_components/${f}`), /fetch\(|sendBeacon|mailto:/, f);
  });
});

describe("/pro et /contact", () => {
  /** /pro rendue, le CRM simulé (`fetch` remplacé : aucune requête réseau) avec ces publications. */
  async function rendrePro(publications: unknown[] = []): Promise<string> {
    const fetchOrigine = globalThis.fetch;
    globalThis.fetch = (async (url: string | URL) => (String(url).endsWith("/api/site/publications") ? new Response(JSON.stringify({ publications }), { status: 200 }) : new Response("{}", { status: 404 }))) as typeof fetch;
    try {
      const { default: PagePro } = await import("@/app/pro/page");
      return renderToStaticMarkup((await PagePro()) as Parameters<typeof renderToStaticMarkup>[0]);
    } finally {
      globalThis.fetch = fetchOrigine;
    }
  }

  test("/pro : titre, le comptoir puis les lieux de la série 1 étiquetés « Ambiance », trois arguments, un bouton vers le formulaire, textes de l'ancienne page repris", async () => {
    const html = await rendrePro();
    assert.match(html, new RegExp(`<h1[^>]*>${TITRE_PRO}</h1>`));
    // L'ouverture : une ligne courte (l'accroche entière est plus bas, sous « en détail »).
    assert.ok(LIGNE_PRO.length <= 80);
    const ouverture = html.slice(html.indexOf("<h1"), html.indexOf(">Demander un devis pro</a>"));
    assert.ok(ouverture.includes(LIGNE_PRO.replace(/'/g, "&#x27;")));
    assert.ok(!ouverture.includes("sous-traitance"), "l'accroche longue n'est pas dans l'ouverture");
    // Site 3.0 (lot C2) : l'hôtel, la boutique, les bureaux en photo seule (« Ambiance ») ; le comptoir et le bar en paire (« Ambiance · avant / après ») ; jamais « Simulation » ni « Réalisation ».
    // Lot F5 (trois avant / après par prestation) : le même comptoir dans son autre direction, en paire lui aussi.
    // Site 4.0 (lot 6) : le curseur (« Ambiance · avant / après ») à l'ouverture ; les cinq lieux du bandeau, « Ambiance »,
    // dont deux avant / après en deux moitiés.
    assert.equal((html.match(/>Ambiance</g) ?? []).length, 5);
    assert.equal((html.match(/>Ambiance · avant \/ après</g) ?? []).length, 1);
    assert.equal((html.match(/>Avant</g) ?? []).length, 3);
    assert.ok(!html.includes(">Simulation<") && !/>Réalisation/.test(html));
    for (const r of REFERENCES_PRO) assert.ok(html.includes(`/images/prep/${r.nom}-`), r.nom);
    const echappe = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
    for (const a of ARGUMENTS_PRO) assert.ok(html.includes(a.titre) && html.includes(echappe(a.texte)), a.titre);
    assert.match(html, /<a[^>]*href="#devis-pro"[^>]*>Demander un devis pro<\/a>/);
    assert.match(html, /id="devis-pro"/);
    // Une seule action principale, le formulaire : le lien de l'ouverture, « Envoyer ma demande » dans le formulaire, le
    // lien du dernier appel (encre) ; « Être rappelé » en clair.
    assert.equal(principaux(html), 3);
    assert.equal(principaux(html.slice(0, html.indexOf('id="devis-pro"'))), 1, "un seul principal avant le formulaire");
    assert.equal((html.match(/<a[^>]*href="#devis-pro"[^>]*>Demander un devis pro<\/a>/g) ?? []).length, 2);
    const dernier = html.slice(html.indexOf('id="dernier-appel"'));
    assert.match(dernier, /^id="dernier-appel"[^>]*class="ton-encre bg-encre/);
    assert.match(dernier, />Être rappelé</);
    const pro = getPrestation("professionnel")!;
    for (const t of [...pro.intro, ...pro.surfaces.map((s) => s.texte), ...pro.atouts.map((a) => a.texte), ...pro.deroulement.map((d) => d.texte), pro.prix.texte, ...pro.faq.map((f) => f.q), pro.accroche]) assert.ok(html.includes(echappe(t)), `texte repris : ${t.slice(0, 40)}`);
    assert.match(html, /"@type":"FAQPage"/);
    assert.doesNotMatch(html, /simulateur/, "pas de simulateur sur /pro");
    assert.doesNotMatch(html, /href="\/devis|href="\/prestations\/professionnel/);
  });

  test("/pro, lot C2 : l'avant / après du comptoir en ouverture (seul couple prioritaire, sa légende, ses matières), puis le bar, l'hôtel, la boutique, les bureaux ; formulaire inchangé", async () => {
    const html = await rendrePro();
    const ouverture = html.slice(0, html.indexOf('id="lieux"'));
    assert.ok(ouverture.includes("/images/prep/pro-comptoir-accueil-avant-") && ouverture.includes("/images/prep/pro-comptoir-accueil-apres-bois-"));
    assert.ok(ouverture.includes(">Ambiance · avant / après</span>"));
    assert.ok(ouverture.includes(PAIRE_COMPTOIR_PRO.legende.replace(/'/g, "&#x27;")));
    // Lot F6 : les liens de préchargement (`Prechargements`, dans le <head> sur le site) portent aussi fetchPriority ; on compte les images.
    assert.equal((html.match(/<img [^>]*fetchPriority="high"/g) ?? []).length, 2, "le couple de l'ouverture, rien d'autre");
    assert.ok(ouverture.includes("Canyon Walnut") && ouverture.includes(" · D1") && ouverture.includes(" · K1"), "les matières du comptoir");
    // Les lieux, dans l'ordre : le bar (paire), puis l'hôtel, la boutique, les bureaux ; aucun lien vers le simulateur.
    const lieux = html.slice(html.indexOf('id="lieux"'), html.indexOf('id="devis-pro"'));
    const positions = ["pro-restaurant-avant-", ...REFERENCES_PRO.map((r) => `/images/prep/${r.nom}-`)].map((m) => lieux.indexOf(m));
    assert.ok(positions.every((p, i) => p > 0 && (i === 0 || p > positions[i - 1])), JSON.stringify(positions));
    // L'image de l'ouverture n'est pas répétée ; le lot F5 ajoute l'AUTRE après du comptoir, juste après le bar.
    assert.ok(!lieux.includes("pro-comptoir-accueil-apres-bois"), "le comptoir de l'ouverture n'est pas répété");
    assert.ok(lieux.indexOf("pro-comptoir-accueil-apres-couleur-") > lieux.indexOf("pro-restaurant-avant-") && lieux.indexOf("pro-comptoir-accueil-apres-couleur-") < lieux.indexOf("/images/prep/pro-hotel-"), "l'autre direction du comptoir suit le bar");
    assert.ok(!lieux.includes("Essayer cette composition"));
    // Le formulaire, inchangé : le même composant, posé tel quel dans sa section.
    assert.match(lire("app/pro/page.tsx"), /<FormulairePro \/>/);
  });

  test("/pro, lot C2 : une réalisation PRO publiée passe devant (ouverture, puis « Nos chantiers »), le comptoir descend en tête des lieux ; les autres pièces restent ailleurs", async () => {
    const pub = (id: string, typeProjet: string, avecAvant = true) => ({ id, type: "REALISATION", titre: `Chantier ${id}`, texte: "Comptoir refait en noyer.", ville: "Lattes", typeProjet, note: null, auteur: null, photoAvant: avecAvant ? `/api/site/photos/${id}/avant` : null, photoApres: `/api/site/photos/${id}/apres`, publieLe: "2026-09-01T00:00:00.000Z" });
    const html = await rendrePro([pub("c1", "CUISINE"), pub("p1", "PRO"), pub("p2", "PRO", false)]);
    const ouverture = html.slice(0, html.indexOf('id="lieux"'));
    assert.ok(ouverture.includes("/api/site/photos/p1/apres") && ouverture.includes(">Réalisation, Lattes</span>"), "la réalisation PRO ouvre la page");
    assert.ok(!html.includes("/api/site/photos/c1/"), "une cuisine publiée n'est pas une référence pro");
    const lieux = html.slice(html.indexOf('id="lieux"'));
    const chantier = lieux.indexOf("/api/site/photos/p2/apres");
    assert.ok(chantier > 0 && chantier < lieux.indexOf("pro-comptoir-accueil-avant-"), "les vraies d'abord, puis le comptoir en ambiance");
    assert.ok(lieux.indexOf("Nos chantiers") < chantier);
    assert.ok(lieux.indexOf("pro-comptoir-accueil-avant-") < lieux.indexOf("pro-restaurant-avant-"));
    assert.equal((html.match(/>Ambiance</g) ?? []).length, 6, "le comptoir (ses deux directions), le bar, l'hôtel, la boutique, les bureaux : toujours étiquetés");
    const { vueDuPro } = await import("@/app/pro/vue");
    assert.deepEqual(vueDuPro([]).lieux.map((l) => l.cas.ambiance.image), ["pro-restaurant", "pro-comptoir-accueil-apres-couleur", "pro-hotel", "pro-commerce", "pro-bureaux"]);
  });

  test("/contact : une colonne, « Écrivez-nous », téléphone et e-mail, ancre #espace avec la phrase de l'espace client", () => {
    const page = lire("app/contact/page.tsx");
    assert.match(page, /<h1 className="titre-1[^"]*">Écrivez-nous<\/h1>/);
    assert.match(page, /ENTREPRISE\.telephone/);
    assert.match(page, /ENTREPRISE\.email/);
    assert.match(page, /id="espace"/);
    assert.ok(page.includes("Votre lien d&apos;accès vous a été envoyé par SMS ou e-mail. Vous ne le retrouvez pas ? Écrivez-nous ci-dessus avec votre nom : nous vous le renvoyons."));
    assert.doesNotMatch(page, /lg:grid-cols/, "une seule colonne");
    // La confirmation du formulaire : titre et texte, sans pastille colorée ; une réponse neutre (la page sert aussi à redemander son lien).
    const formulaire = lire("components/DevisForm.tsx");
    assert.doesNotMatch(formulaire, /bg-(ok|succes)-fond|<svg/);
    assert.match(formulaire, /Nous vous répondons \{DELAI_REPONSE\}\./);
  });

  test("formulaires de /pro et /contact : Turnstile au premier geste, catalogue jamais embarqué, largeur du champ surface, titre de confirmation", () => {
    for (const f of ["app/pro/_components/FormulairePro.tsx", "components/DevisForm.tsx"]) {
      const source = lire(f);
      assert.match(source, /onFocusCapture=\{toucher\} onPointerDownCapture=\{toucher\}/, f);
      assert.match(source, /<Turnstile [^>]*actif=\{touche\}/, f);
      assert.doesNotMatch(source, /from "@\/lib\/offre"/, `${f} : offre-legere, pas le catalogue`);
    }
    for (const f of ["app/simulateur/_components/Simulateur.tsx", "app/simulateur/_components/EcranResultat.tsx", "app/simulateur/_components/FeuilleDevis.tsx", "app/simulateur/_components/EspacePret.tsx", "lib/estimation.ts"]) assert.doesNotMatch(lire(f), /from "(@\/lib|\.)\/offre"/, f);
    assert.doesNotMatch(lire("lib/offre-legere.ts"), /^import /m, "offre-legere n'importe rien (ni le catalogue)");
    const turnstile = lire("components/Turnstile.tsx");
    assert.match(turnstile, /if \(!TURNSTILE_SITE_KEY \|\| !actif\) return;/);
    assert.match(turnstile, /if \(!actif\) return <div className="min-h-\[65px\]" aria-hidden \/>;/, "place réservée, pas de décalage");
    const pro = lire("app/pro/_components/FormulairePro.tsx");
    assert.match(pro, /className=\{`\$\{CLASSES_CHAMP\} max-w-32`\}/);
    assert.match(pro, /<h3 className="titre-2 text-encre">Demande envoyée<\/h3>/);
  });

  test("les blocs des pages de prestation sont dessinés une fois (BlocsPrestation), pour /prestations/* et /pro", () => {
    for (const f of ["components/ContenuPrestation.tsx", "app/pro/page.tsx"]) {
      const source = lire(f);
      assert.match(source, /from "@\/components\/BlocsPrestation"/, f);
      assert.doesNotMatch(source, /group-open:rotate-45|rounded-full border border-encre|Tarif au mètre linéaire de film posé/, `${f} : pas de copie`);
    }
  });

  test("balisage Service : l'offre suit le bouton de la page (simulateur de la pièce, sinon /contact pour les vitrages)", () => {
    const offre = (slug: string) => {
      const p = getPrestation(slug)!;
      const html = renderToStaticMarkup(createElement(ContenuPrestation, { p, url: `https://coverswap.fr/prestations/${slug}`, fil: [] }));
      const service = JSON.parse(html.match(/<script[^>]*>(\{"@context":"https:\/\/schema\.org","@type":"Service"[\s\S]*?)<\/script>/)![1]) as { offers?: { url?: string } };
      return service.offers?.url;
    };
    assert.equal(offre("vitrages"), "https://coverswap.fr/contact");
    assert.equal(offre("cuisine"), "https://coverswap.fr/simulateur?projet=cuisine");
  });

  test("les textes de l'ancienne /devis et l'ancien titre de /contact sont repris (/comment-ca-marche, métadonnées du simulateur)", async () => {
    const { default: PageCommentCaMarche, metadata } = await import("@/app/comment-ca-marche/page");
    // La page lit les tarifs du CRM (relecture des lots B et C) : rien ne part, le repli suffit ici.
    const fetchOrigine = globalThis.fetch;
    globalThis.fetch = (async () => new Response("{}", { status: 404 })) as typeof fetch;
    let html: string;
    try {
      html = renderToStaticMarkup(await PageCommentCaMarche()).replace(/&#x27;/g, "'");
    } finally {
      globalThis.fetch = fetchOrigine;
    }
    for (const t of [TITRE_DEVIS_EN_LIGNE, INTRO_DEVIS_EN_LIGNE, LIEN_DEVIS_EN_LIGNE, ...ETAPES_DEVIS_EN_LIGNE.flatMap((e) => [e.titre, e.texte]), ...AVANTAGES_DEVIS_EN_LIGNE.flatMap((a) => [a.titre, a.texte])]) assert.ok(html.includes(t.replace(/&/g, "&amp;")), `repris : ${t.slice(0, 40)}`);
    assert.match(html, /href="\/contact"/);
    assert.match(String(metadata.keywords), /devis covering en ligne/);
    const { metadata: simulateur } = await import("@/app/simulateur/page");
    assert.match(String(simulateur.keywords), /devis covering en ligne, devis covering gratuit/);
    assert.match(String(simulateur.description), /devis covering en ligne, gratuit et sans engagement/);
    // Partie 5 : description de 160 caractères au plus (`metadonneesPage`) ; la promesse sur les coordonnées reste dans la page (HowTo).
    assert.ok(String(simulateur.description).length <= 160);
    assert.match(lire("app/simulateur/page.tsx"), /Laissez votre prénom, votre téléphone et votre e-mail\s: le résultat s'affiche en avant \/ après/);
  });
});
