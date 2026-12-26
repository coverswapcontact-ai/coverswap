import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TEINTE_PRINCIPALE } from "@/components/simulation/Bouton";
import { PAIRES_SERIE_2 } from "@/data/ambiances";
import { exemplesSimulateur, fichierPleineTaille } from "@/lib/exemples-simulateur";
import { MANIFESTE_IMAGES } from "@/lib/images-manifeste";
import { corpsDemandeSimulation, messageDemande } from "@/lib/simulateur/demande";
import type { RenduSimulateur } from "@/lib/simulateur/reprise";
import { ZONES_REPLI } from "@/lib/simulateur/zones";
import { EcranPiece, type Reprise } from "./EcranPiece";
import EcranResultat, { etiquetteDuRendu } from "./EcranResultat";

/**
 * Site 3.0, lot E3 ; site 4.0, lot 4 : « Ou une cuisine qui ressemble à la vôtre ». Les 18 avants de la série 2, choisis à
 * l'étape 1 SANS appel (ni CRM, ni analyse, ni événement) ; « Continuer avec… » fait de l'avant une photo du parcours
 * (chemin d'une photo de visiteur, PHOTO_CHARGEE `{ exemple }`). Ces images sont générées : « Ambiance », jamais
 * « Simulation », sur l'image de départ comme sur le résultat. Aucun réseau dans ces tests.
 */
const RACINE = process.cwd();
const lire = (f: string) => readFileSync(path.join(RACINE, "src", f), "utf8");
const texte = (html: string) => html.replace(/&#x27;|&apos;/g, "'");
const EXEMPLES = exemplesSimulateur();
const rien = () => undefined;
const REPRISE: Reprise = { titre: "Votre photo est gardée", photo: null, bouton: "Continuer", onReprendre: rien, onRecommencer: rien };
const ecran = (projet: string, reprise: Reprise | null = null, exemples = EXEMPLES) => texte(renderToStaticMarkup(createElement(EcranPiece, { zones: ZONES_REPLI, projet, element: null, onChoisirPiece: rien, onPhoto: rien, occupe: false, erreur: null, exemples, reprise })));
const principaux = (html: string) => [...html.matchAll(/class="([^"]*)"/g)].filter(([, classes]) => classes.includes(TEINTE_PRINCIPALE)).length;
const etiquettes = (html: string) => (html.match(/>Ambiance<\/span>/g) ?? []).length;

describe("lot E3 : les pièces d'exemple", () => {
  test("18 avants : cuisine 11, salle de bain 3, meubles 3, pro 1, murs 0 ; un nom court écrit pour chacun, unique dans sa pièce", () => {
    assert.equal(EXEMPLES.length, 18);
    assert.equal(PAIRES_SERIE_2.length, 18);
    const parPiece = (piece: string) => EXEMPLES.filter((e) => e.piece === piece).length;
    assert.deepEqual(["cuisine", "salle-de-bain", "meubles", "professionnel", "mur-plafond"].map(parPiece), [11, 3, 3, 1, 0]);
    assert.equal(new Set(EXEMPLES.map((e) => e.id)).size, 18);
    for (const e of EXEMPLES) {
      assert.match(e.id, /^[a-z0-9-]+$/);
      assert.ok(!e.id.endsWith("-avant"), e.id);
      assert.ok(e.libelle.length >= 4 && e.libelle.length <= 14, `${e.id} : le nom tient sous une tuile de téléphone`);
      assert.ok(e.avant.src.includes(`/images/prep/${e.id}-avant-`), e.id);
    }
    // Les six premières cuisines sont celles des maquettes.
    assert.deepEqual(EXEMPLES.slice(0, 6).map((e) => e.libelle), ["Hêtre", "Gris brillant", "Bordeaux", "En U", "Avec îlot", "Ancienne"]);
    for (const piece of ["cuisine", "salle-de-bain", "meubles"]) {
      const libelles = EXEMPLES.filter((e) => e.piece === piece).map((e) => e.libelle);
      assert.equal(new Set(libelles).size, libelles.length, piece);
    }
  });

  test("seulement les pièces que le simulateur publie", () => {
    assert.equal(exemplesSimulateur({ pieces: ["cuisine"] }).length, 11);
    assert.equal(exemplesSimulateur({ pieces: ZONES_REPLI.pieces.map((p) => p.id) }).length, 18);
    assert.equal(exemplesSimulateur({ pieces: ["mur-plafond"] }).length, 0);
    assert.match(lire("app/simulateur/page.tsx"), /exemplesSimulateur\(\{ pieces: zones\.pieces\.map\(\(p\) => p\.id\) \}\)/);
    assert.match(lire("app/simulateur/page.tsx"), /<Simulateur zones=\{zones\} tarifs=\{tarifs\} exemples=\{exemples\} demo=\{demo\} \/>/);
  });

  test("l'avant en pleine taille : la plus grande largeur du manifeste (1536 en paysage, 1024 en portrait), versionnée, présente sur le disque", () => {
    assert.equal(fichierPleineTaille("cuisine-bordeaux-brillante-avant"), `/images/prep/cuisine-bordeaux-brillante-avant-1536.jpg?v=${MANIFESTE_IMAGES["cuisine-bordeaux-brillante-avant"].empreinte}`);
    assert.equal(fichierPleineTaille("cuisine-couloir-avant"), `/images/prep/cuisine-couloir-avant-1024.jpg?v=${MANIFESTE_IMAGES["cuisine-couloir-avant"].empreinte}`);
    assert.equal(fichierPleineTaille("x", { x: { largeur: 2400, hauteur: 1600, largeurs: [960, 2000, 480] } }), "/images/prep/x-2000.jpg", "prise au manifeste, jamais supposée");
    assert.equal(fichierPleineTaille("inconnue"), null);
    for (const e of EXEMPLES) {
      const fichier = e.fichier.replace(/\?v=.*$/, "");
      assert.ok(existsSync(path.join(RACINE, "public", fichier)), fichier);
      assert.ok(!/-1600\.jpg/.test(e.fichier), e.fichier);
    }
  });

  test("les APRÈS de la bibliothèque ne partent pas au simulateur : personne n'y voit un résultat avant d'avoir laissé son contact", () => {
    const envoye = JSON.stringify(EXEMPLES);
    for (const p of PAIRES_SERIE_2) for (const apres of p.apres) assert.ok(!envoye.includes(`/${apres}-`), apres);
  });
});

describe("lot E3 : l'étape 1 et ses pièces d'exemple", () => {
  test("six modèles de la pièce choisie, étiquetés « Ambiance », puis « Voir d'autres cuisines » ; dit que ce sont des exemples ; rien de « Simulation »", () => {
    const html = ecran("cuisine");
    assert.match(html, /Quelle cuisine voulez-vous<\/span>|Quelle cuisine <span[^>]*>voulez-vous<\/span> voir refaite \?/);
    assert.match(html, /Ou une cuisine qui ressemble à la vôtre/);
    assert.match(html, /Cuisines d'exemple, pour voir le résultat avant d'envoyer la vôtre\./);
    assert.equal(etiquettes(html), 6);
    assert.match(html, />Voir d'autres cuisines<\/button>/);
    for (const libelle of ["Hêtre", "Gris brillant", "Bordeaux", "En U", "Avec îlot", "Ancienne"]) assert.ok(html.includes(`>${libelle}</span>`), libelle);
    assert.doesNotMatch(html, /Simulation/);
    assert.equal((html.match(/<img [^>]*alt=""[^>]*loading="eager"/g) ?? []).length, 3, "le premier rang tout de suite, le reste à l'approche");
    const sdb = ecran("salle-de-bain");
    assert.equal(etiquettes(sdb), 3);
    assert.doesNotMatch(sdb, /Voir d'autres/, "tout est déjà montré");
    // Pas d'exemple de mur : la section n'est pas là, la photo du visiteur suffit.
    assert.equal(etiquettes(ecran("mur-plafond")), 0);
    assert.doesNotMatch(ecran("mur-plafond"), /ressemble/);
    assert.doesNotMatch(ecran("cuisine", null, []), /ressemble/);
  });

  test("une seule action rouge : le rond « + » ; avec un parcours gardé, « Continuer » la prend", () => {
    assert.equal(principaux(ecran("cuisine")), 1);
    const gardee = ecran("cuisine", REPRISE);
    assert.equal(principaux(gardee), 1);
    assert.match(gardee, />Continuer<\/button>/);
    assert.match(gardee, />Recommencer<\/button>/);
  });

  test("choisir un exemple ne part nulle part : ni fetch, ni beacon, ni analyse, ni événement ; le seul fetch est celui de « Continuer avec… », vers l'image du site", () => {
    const composant = lire("app/simulateur/_components/EcranPiece.tsx");
    for (const motif of [/fetch\(/, /sendBeacon/, /useAnalyse|demanderAnalyse/, /envoyerEvenement|marquer\(/, /generation-client/]) assert.doesNotMatch(composant, motif, String(motif));
    assert.match(composant, /import type \{ ExempleSimulateur \} from "@\/lib\/exemples-simulateur";/, "le catalogue ne part pas dans le navigateur");
    assert.match(composant, /onClick=\{\(\) => void chargement\.essayer\(choisi\)\}/);
    const hook = lire("app/simulateur/_components/useExemple.ts");
    assert.equal((hook.match(/fetch\(/g) ?? []).length, 1);
    assert.match(hook, /await fetch\(exemple\.fichier\)/);
    assert.match(hook, /onFichier\(fichierExemple\(await reponse\.blob\(\), exemple\.id\), \{ id: exemple\.id, piece: exemple\.piece \}\)/);
    assert.match(hook, /import type \{ ExempleSimulateur \} from "@\/lib\/exemples-simulateur";/);
    for (const e of EXEMPLES) assert.match(e.fichier, /^\/images\/prep\//, "une image du site, jamais le CRM");
  });

  test("le simulateur : la pièce d'exemple suit le chemin d'une photo, PHOTO_CHARGEE porte `exemple` ; une seule porte vers la génération", () => {
    const s = lire("app/simulateur/_components/Simulateur.tsx");
    assert.match(s, /const choisirPhoto = async \(file: File, exemple\?: ExempleCharge\) => \{/);
    assert.match(s, /const prete = await preparerPhoto\(file\);/, "même préparation");
    assert.match(s, /marquer\("PHOTO_CHARGEE", \{ projet: exemple\?\.piece \?\? etat\.projet, poids_ko: photo\.poidsKo, largeur: photo\.largeur, \.\.\.\(exemple \? \{ exemple: exemple\.id \} : \{\}\) \}\)/);
    assert.match(s, /analyse: null, exemple: exemple\?\.id \?\? null \}\)/);
    assert.match(s, /onPhoto=\{\(f, exemple\) => void choisirPhoto\(f, exemple\)\}/);
    // La génération reste celle d'une photo de visiteur : Turnstile et le même appel au CRM (limite-abus.ts, quotas côté route).
    assert.match(lire("app/simulateur/_components/useGeneration.ts"), /turnstileToken: jetonCaptcha,/);
  });
});

describe("lot E3 : le résultat sur une pièce d'exemple", () => {
  const RENDU: RenduSimulateur = { travailId: "cmun000000000001", simulationSiteId: null, urlApres: "https://crm.coverswap.fr/api/simulate/image?id=1", urlAvant: null, references: [{ zone: "facades-cuisine", libelle: "Façades", ref: "NF13", nom: "Deep Green" }], le: 1 };
  const rendre = (rendu: RenduSimulateur) =>
    texte(
      renderToStaticMarkup(
        createElement(EcranResultat, { projet: "cuisine", rendu, rendus: [rendu], photo: "data:image/jpeg;base64,AAAA", fondu: false, onFonduFini: rien, onChoisirRendu: rien, selections: {}, estimation: { type: "sur-devis" }, onRappel: rien, rappelEnCours: false, rappel: null, devis: null, erreur: null, onAutreTeinte: rien, onDevis: rien, onEchantillons: rien, onRecommencer: rien, onRetour: rien, captcha: null, contact: null })
      )
    );

  test("« Ambiance · avant / après », jamais « Simulation » ni « votre cuisine » ; la photo du visiteur garde « Simulation »", () => {
    assert.equal(etiquetteDuRendu({ exemple: "cuisine-merisier" }), "Ambiance · avant / après");
    assert.equal(etiquetteDuRendu({}), "Simulation");
    assert.equal(etiquetteDuRendu({ exemple: null }), "Simulation");
    const exemple = rendre({ ...RENDU, exemple: "cuisine-merisier" });
    assert.match(exemple, />Ambiance · avant \/ après</);
    assert.doesNotMatch(exemple, /Simulation/);
    assert.match(exemple, /Cette cuisine en Deep.Green<\/h2>/);
    assert.match(exemple, /Image d'ambiance : une pièce d'exemple/);
    const visiteur = rendre(RENDU);
    assert.match(visiteur, />Simulation</);
    assert.match(visiteur, /Votre cuisine en Deep.Green<\/h2>/);
    assert.doesNotMatch(visiteur, /Ambiance/);
  });

  test("la demande le dit : « Simulation sur une pièce d'exemple : <nom> » dans le message ; rien sur la photo du visiteur", () => {
    assert.equal(messageDemande({ exemple: "cuisine-merisier" }), "Simulation sur une pièce d'exemple : cuisine-merisier");
    assert.equal(messageDemande({}), "");
    const base = { formulaire: { name: "Aline", phone: "0611000001", email: "", ville: "Lattes", codePostal: "34970" }, connus: { ville: null, codePostal: null }, projet: "cuisine", parcoursId: null, simulationIds: [], references: [], echec: null, jetonCaptcha: null, acquisition: {}, consentement: {}, page: "/simulateur" };
    assert.equal(corpsDemandeSimulation({ ...base, exemple: "cuisine-merisier" }).message, "Simulation sur une pièce d'exemple : cuisine-merisier");
    assert.ok(!("message" in corpsDemandeSimulation(base)));
    assert.match(lire("app/simulateur/_components/useDemande.ts"), /exemple: aLaMain \? etat\.exemple : rendu\?\.exemple,/);
    assert.match(lire("app/api/simulation/contact/route.ts"), /message: typeof body\.message === "string"/, "la route transmet le message au CRM");
  });
});
