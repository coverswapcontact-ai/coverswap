import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TEINTE_PRINCIPALE } from "@/components/simulation/Bouton";
import { EcranGeneration, RenduEnPreparation } from "./EcranGeneration";
import { FormulaireContact } from "./FenetreContact";

/**
 * Site 4.0, lot 4 : l'écran 3. Le contact d'abord, dans une petite fenêtre posée sur la photo, sans faire semblant de travailler ; puis l'attente,
 * qui n'anime que la photo de la personne ; puis, s'il le faut, l'échec et la simulation faite à la main. `Simulateur.tsx`
 * garde l'état et l'ordre des écrans ; les appels sont dans leurs hooks.
 */
const lire = (f: string) => readFileSync(path.join(process.cwd(), "src/app/simulateur/_components", f), "utf8");
const PHOTO = "data:image/jpeg;base64,AAAA";
const CONTACT = { name: "Camille", phone: "06 00 00 00 00", email: "" };
const rien = () => undefined;
type Props = ComponentProps<typeof EcranGeneration>;
const BASE: Props = {
  phase: "contact",
  photo: PHOTO,
  projet: "cuisine",
  exemple: false,
  choix: [{ zone: "facades-cuisine", libelle: "Façades (toutes)", ref: "NF13", nom: "Deep Green", hex: "#2f4538" }],
  contact: null,
  saisie: { name: "", phone: "", email: "" },
  onSaisie: rien,
  erreur: null,
  onValider: rien,
  travail: null,
  sondage: null,
  onPrevenir: async () => ({ ok: true }),
  echec: null,
  peutReessayer: false,
  onReessayer: rien,
  onALaMain: null,
  aLaMain: "",
  onNouvellePhoto: rien,
  onRetour: rien,
  captcha: "CAPTCHA",
};
const rendre = (maj: Partial<Props> = {}) => renderToStaticMarkup(createElement(EcranGeneration, { ...BASE, ...maj })).replace(/&#x27;|&apos;/g, "'");
const principaux = (html: string) => [...html.matchAll(/class="([^"]*)"/g)].filter(([, c]) => c.includes(TEINTE_PRINCIPALE)).length;
const titre = (html: string) => /<h2[^>]*>([^<]*)<\/h2>/.exec(html)?.[1];
const enRoute = (): Partial<Props> => ({ phase: "attente", contact: CONTACT, travail: { travailId: "cmun000000000001", lanceLe: Date.now() - 15_000, attenteEstimeeS: 60 } });

describe("Simulateur.tsx : l'état et l'ordre des écrans, rien d'autre", () => {
  test("sous 560 lignes ; les écrans d'après sont chargés à part et préchargés ; les appels vivent dans leurs hooks", () => {
    const s = lire("Simulateur.tsx");
    const lignes = s.split("\n").length;
    assert.ok(lignes < 560, `Simulateur.tsx : ${lignes} lignes`);
    assert.match(s, /import \{ EcranGeneration, EcranResultat, EcranTeinte, FeuilleDevis, FeuilleTeintes, prechargerLesEcrans, RenduEnPreparation \} from "\.\/ecrans-differes";/);
    assert.match(lire("ecrans-differes.ts"), /export const EcranGeneration = lazy\(\(\) => chargerGeneration\(\)\.then\(\(m\) => \(\{ default: m\.EcranGeneration \}\)\)\);/);
    assert.match(s, /useEffect\(\(\) => attendreLeMoment\(window, document, prechargerLesEcrans\), \[\]\);/);
    for (const parti of ["lancerGeneration", "corpsDemandeSimulation", "/api/simulation/contact", "useFavoris"]) assert.ok(!s.includes(parti), parti);
  });

  test("les teintes gardent leur règle : une zone incompatible est vidée quand on en choisit une autre", () => {
    assert.match(lire("useTeintes.ts"), /for \(const autre of piece\.zones\.find\(\(z\) => z\.id === zoneId\)\?\.exclut \?\? \[\]\) suivantes\[autre\] = null;/);
  });
});

describe("l'écran 3, avant le contact", () => {
  test("derrière la fenêtre : la photo nette et les teintes demandées ; rien ne laisse croire qu'un rendu est parti", () => {
    for (const maj of [{}, { phase: "lancement" as const }]) {
      const html = rendre(maj);
      assert.equal(titre(html), "Tout est prêt");
      assert.match(html, /Votre image se lance dès que vous avez laissé vos coordonnées\./);
      assert.match(html, /Deep Green/);
      assert.doesNotMatch(html, /blur-lg|role="progressbar"|Encore |se prépare|prennent leur teinte|\d ?%/, "rien n'est lancé, l'écran ne dit pas le contraire");
      // Page recouverte : le formulaire et l'anti-robot sont dans la fenêtre, seule à répondre.
      assert.doesNotMatch(html, /<form|CAPTCHA/);
    }
  });

  test("la petite fenêtre : prénom, téléphone, e-mail, une seule fois, l'usage des données visible ; ni ville, ni code postal", () => {
    const html = renderToStaticMarkup(createElement(FormulaireContact, { id: "c", saisie: { name: "Camille", phone: "", email: "" }, onSaisie: rien, onValider: rien, captcha: "CAPTCHA" }));
    assert.deepEqual([...html.matchAll(/<input[^>]*name="([a-z]+)"/gi)].map((m) => m[1]), ["name", "phone", "email"]);
    assert.match(html, /autoComplete="given-name"/);
    assert.match(html, /type="tel"[^>]*inputMode="tel"|inputMode="tel"[^>]*type="tel"/);
    assert.match(html, /type="email"[^>]*inputMode="email"|inputMode="email"[^>]*type="email"/);
    assert.match(html, /value="Camille"/, "la saisie reste");
    assert.match(html, /politique-confidentialite/);
    assert.match(html, /CAPTCHA/);
    const f = lire("FenetreContact.tsx");
    assert.match(f, /titre="Où vous joindre \?"/);
    assert.match(f, />\s*Recevoir mon résultat\s*<\/Bouton>/);
    assert.match(f, /role="alert" className="[^"]*\bbg-alerte-fond\b/, "le refus du serveur se lit au-dessus du bouton");
    assert.match(f, /querySelector\("input"\)\?\.focus\(\{ preventScroll: true \}\)/, "la première case est prête à remplir");
  });

  test("fermer la fenêtre ramène aux teintes et rend le focus au bouton qui l'avait ouverte", () => {
    const s = lire("Simulateur.tsx");
    assert.match(s, /onRetour=\{fenetre \? fermerLaFenetre : reculer\}/);
    assert.match(s, /fenetreFermee\.current && etapeVue === "2" \? "\[data-voir\]"/);
    assert.match(lire("EcranTeinte.tsx"), /<Bouton plein data-voir="" /);
  });
});

describe("l'écran 3, après le contact", () => {
  test("pendant l'envoi : plus de formulaire, aucun chiffre promis", () => {
    const html = rendre({ phase: "lancement", contact: CONTACT });
    assert.equal(titre(html), "Votre résultat se prépare");
    assert.doesNotMatch(html, /<form|Encore |role="progressbar"/);
  });

  test("l'attente : la même photo floutée et découverte, le temps restant, une barre jamais pleine, « Vous pouvez quitter la page »", () => {
    const html = rendre(enRoute());
    assert.equal(titre(html), "Votre résultat se prépare");
    assert.match(html, /Vos façades prennent leur teinte…/);
    assert.match(html, /Encore (35|40|45|50) secondes/);
    assert.match(html, /Vous pouvez quitter la page/);
    const valeur = Number(/aria-valuenow="(\d+)"/.exec(html)?.[1]);
    assert.ok(valeur > 0 && valeur <= 95, `${valeur} %`);
    // L'image floutée est la photo de la personne, cachée aux lecteurs d'écran : jamais une autre image.
    const images = [...html.matchAll(/<img[^>]*src="([^"]*)"/g)].map((m) => m[1]).filter((src) => !src.includes("/api/site/echantillons/"));
    assert.deepEqual([...new Set(images)], [PHOTO]);
    assert.doesNotMatch(html, /CAPTCHA/, "le travail est parti : plus de widget");
    assert.equal(principaux(html), 0);
    assert.match(html, /<details/, "« Me prévenir par e-mail » est replié, facultatif");
    assert.match(html, /<input type="checkbox"(?![^>]*checked)/, "jamais coché d'avance");
  });

  test("l'attente dépassée ne promet plus de chiffre ; hors ligne, l'écran le dit", () => {
    const tard = rendre({ ...enRoute(), travail: { travailId: "t", lanceLe: Date.now() - 600_000, attenteEstimeeS: 60 } });
    assert.match(tard, /Encore un instant/);
    assert.match(tard, /aria-valuenow="95"/);
    const travail = { travailId: "t", lanceLe: Date.now(), attenteEstimeeS: 60 };
    assert.match(rendre({ ...enRoute(), travail, sondage: { ...travail, etape: null, horsLigne: true, echecsReseau: 2, statut: "EN_COURS" } }), /Connexion interrompue : nous réessayons\./);
  });

  test("après un échec : le souci dit simplement, « Réessayer » en rouge, la simulation à la main, changer de teinte ; rien n'est redemandé", () => {
    const echec = { raison: "service-indisponible", message: "Laissez-nous vos coordonnées." };
    const html = rendre({ phase: "echec", contact: CONTACT, echec, peutReessayer: true, onALaMain: rien });
    assert.equal(titre(html), "Nous n'avons pas réussi cette fois-ci");
    assert.match(html, /Le souci vient de chez nous/);
    assert.doesNotMatch(html, /coordonnées/, "le message du CRM redemanderait un contact déjà donné");
    for (const b of ["Réessayer", "Faites la simulation pour moi", "Changer de teinte"]) assert.match(html, new RegExp(`>${b}</button>`), b);
    assert.equal(principaux(html), 1);
    assert.doesNotMatch(html, /<form|<input/);
    // Une panne qui ne se répare pas en réessayant : la simulation à la main devient l'action de l'écran.
    const panne = rendre({ phase: "echec", contact: CONTACT, echec, peutReessayer: false, onALaMain: rien });
    assert.ok(!panne.includes(">Réessayer<"));
    assert.equal(principaux(panne), 1);
    // Une raison inconnue du site garde le message reçu.
    assert.match(rendre({ phase: "echec", contact: CONTACT, echec: { raison: "nouvelle", message: "Texte du CRM." } }), /Texte du CRM\./);
  });

  test("la simulation à la main demandée : la confirmation et le téléphone, plus de « Réessayer »", () => {
    const html = rendre({ phase: "echec", contact: CONTACT, echec: { raison: "erreur", message: "" }, onALaMain: rien, aLaMain: "envoyee" });
    assert.equal(titre(html), "C'est noté, nous nous en occupons");
    assert.match(html, /role="status"[^>]*>Nous faisons la simulation nous-mêmes à partir de votre photo/);
    assert.match(html, /href="tel:/);
    assert.ok(!html.includes(">Réessayer<"));
  });

  test("sans photo sur l'appareil : « Nouvelle simulation » seulement", () => {
    const html = rendre({ phase: "echec", photo: null, contact: CONTACT, echec: { raison: "erreur", message: "" }, onALaMain: rien });
    assert.match(html, />Nouvelle simulation</);
    assert.ok(!html.includes("Changer de teinte") && !html.includes("Faites la simulation"));
  });

  test("revenu en arrière pendant la génération : l'écran le dit et ramène au résultat", () => {
    const html = renderToStaticMarkup(createElement(RenduEnPreparation, { onRetrouver: rien }));
    assert.match(html, /Votre résultat se prépare/);
    assert.match(html, />Retrouver mon résultat</);
    assert.equal(principaux(html), 1);
  });
});
