#!/usr/bin/env node
/**
 * Le simulateur, de bout en bout, dans un vrai navigateur (site 4.0, lot 4). **Aucun appel payant, rien d'envoyé** : tout
 * ce qui n'est pas une lecture du site est intercepté, et le CRM est joué ici (il « génère » en renvoyant une image de la
 * bibliothèque). Chaque scénario lit aussi ce qui SERAIT parti : adresse, champs, consentement, ordre des appels.
 *
 *   npx next start -p 3102   (site construit avec NEXT_PUBLIC_SIMULATE_URL et NEXT_PUBLIC_SANS_EVENEMENTS=1)
 *   SITE=http://localhost:3102 node scripts/parcours-simulateur.mjs                     # tous les scénarios, à 390 px
 *   SITE=… node scripts/parcours-simulateur.mjs --largeur=1440 --captures=docs/captures/site-4-0 --seulement=photo,modele
 *
 * La règle vérifiée partout : **aucune génération avant les coordonnées**, sur sa photo comme sur une pièce
 * d'exemple. L'image et les requêtes interceptées n'en montrent jamais une.
 */
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { echelle, FORMAT_CAPTURE } from "./captures.mjs";

const SITE = process.env.SITE ?? "http://localhost:3102";
const option = (nom) => process.argv.find((a) => a.startsWith(`--${nom}=`))?.split("=")[1];
const largeur = Number(option("largeur") ?? 390);
const captures = option("captures");
const PHOTO = path.resolve("public/images/prep/cuisine-bordeaux-brillante-avant-1536.jpg");
const RENDU = path.resolve("public/images/prep/cuisine-bordeaux-brillante-apres-couleur-1536.jpg");
const CONTACT = { prenom: "Camille", telephone: "06 12 34 56 78", email: "camille@example.com" };

const entetes = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
const json = (route, corps, status = 200) => route.fulfill({ status, contentType: "application/json", headers: entetes, body: JSON.stringify(corps) });

/** Le CRM joué : une file de réponses au lancement et au suivi ; tout ce qui serait parti est noté dans `appels`. */
async function ouvrir(navigateur, { suivi = ["EN_COURS", "PRETE"], lancements = [], contacts = [], reduit = false, contexte: donne = null } = {}) {
  const mobile = largeur < 768;
  const contexte = donne ?? (await navigateur.newContext({ viewport: { width: largeur, height: mobile ? 844 : 900 }, deviceScaleFactor: echelle(largeur), isMobile: mobile, hasTouch: mobile, reducedMotion: reduit ? "reduce" : "no-preference", locale: "fr-FR", timezoneId: "Europe/Paris", serviceWorkers: "block" }));
  const etat = { appels: [], refuses: [], suivi: [...suivi], lancements: [...lancements], contacts: [...contacts], references: [], numero: 0, erreurs: [] };
  if (donne) await donne.unroute("**/*");
  await contexte.route("**/*", async (route) => {
    const requete = route.request();
    const url = new URL(requete.url());
    const methode = requete.method();
    if (methode === "OPTIONS") return route.fulfill({ status: 204, headers: { ...entetes, "access-control-allow-methods": "*" } });
    if (methode === "POST") {
      const corps = requete.postData() ? JSON.parse(requete.postData()) : {};
      const nom = { "/api/simulation/contact": "contact", "/api/simulation/prepare": "prepare", "/api/simulate": "simulate", "/api/simulate/analyse": "analyse", "/api/simulate/prevenir": "prevenir" }[url.pathname];
      if (!nom) {
        etat.refuses.push(`${methode} ${url}`);
        return route.abort("blockedbyclient");
      }
      etat.appels.push({ nom, corps, adresse: url.origin + url.pathname });
      if (nom === "analyse") return json(route, { empreinte: "e".repeat(16), statut: "PRETE", analyse: { zones_visibles: {}, qualite_photo: { verdict: "bonne" } } });
      if (nom === "prevenir") return json(route, { ok: true });
      if (nom === "contact") {
        const prevu = etat.contacts.shift();
        if (prevu) return json(route, prevu.corps, prevu.status);
        return json(route, { success: true, leadId: "lead-essai", ...(corps.rappelCreneau ? { rappelLe: new Date(Date.now() + 864e5).toISOString() } : {}), ...(corps.email ? { lienEspace: `${SITE}/espace/essai` } : {}) });
      }
      if (nom === "prepare") {
        etat.references = corps.selections;
        return json(route, { ok: true, projet: corps.project_type, selections: corps.selections, sig: "essai", exp: Date.now() + 6e4, parcoursId: corps.parcoursId, ...(corps.exemple ? { exemple: corps.exemple } : {}) });
      }
      const prevu = etat.lancements.shift();
      if (prevu) return json(route, prevu.corps, prevu.status);
      etat.numero += 1;
      return json(route, { travailId: `essai00000${etat.numero}`, attenteEstimeeS: 75 }, 202);
    }
    if (methode === "GET" && url.pathname === "/api/simulate/image") return route.fulfill({ status: 200, contentType: "image/jpeg", headers: entetes, body: await readFile(url.searchParams.get("quoi") === "avant" ? PHOTO : RENDU) });
    if (methode === "GET" && url.pathname === "/api/simulate") {
      const statut = etat.suivi.length > 1 ? etat.suivi.shift() : etat.suivi[0];
      const noms = { NF13: "Deep Green", I9: "Pale Oak" };
      return json(route, statut === "PRETE" ? { statut, simulationSiteId: `sim-${etat.numero}`, imageAvant: "x", references: etat.references.map((s) => ({ zone: s.surface, libelle: s.surface === "plan-de-travail" ? "Plan de travail" : "Façades (toutes)", ref: s.ref, nom: noms[s.ref] ?? s.ref })) } : { statut, attenteEstimeeS: 75, demarreLe: new Date().toISOString(), ...(statut === "ECHEC" ? { erreur: { raison: "erreur", message: "essai" } } : {}) });
    }
    if (methode === "GET" && url.pathname === "/api/simulate/analyse") return json(route, { empreinte: "e".repeat(16), statut: "ECHEC" });
    if (methode !== "GET" && methode !== "HEAD") {
      etat.refuses.push(`${methode} ${url}`);
      return route.abort("blockedbyclient");
    }
    return route.continue();
  });
  const page = await contexte.newPage();
  page.on("pageerror", (e) => etat.erreurs.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource|ERR_BLOCKED/.test(m.text()) && etat.erreurs.push(m.text()));
  page.setDefaultTimeout(20_000);
  return { page, contexte, etat };
}

const noms = (etat) => etat.appels.map((a) => a.nom).filter((n) => n !== "analyse");
const titre = (page, texte) => page.getByRole("heading", { level: 2, name: texte }).waitFor();
const bouton = (page, nom, exact = true) => page.getByRole("button", { name: nom, exact });

const zone = (page, nom) => page.getByRole("group", { name: "La partie à changer" }).getByRole("button", { name: nom });

async function capture(page, nom, pleine = false) {
  if (!captures) return;
  await mkdir(captures, { recursive: true });
  // Les images reçues mais pas encore décodées sortiraient grises.
  await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => undefined);
  await page.evaluate(() => Promise.all([...document.images].filter((i) => i.complete).map((i) => i.decode().catch(() => undefined))));
  await page.screenshot({ path: path.join(captures, `${nom}-${largeur}.jpg`), fullPage: pleine, animations: "disabled", ...FORMAT_CAPTURE });
}

/** À chaque écran : rien ne dépasse en largeur, une seule action rouge visible, aucune cible sous 44 px. */
async function controler(page, ou) {
  const releve = await page.evaluate(() => {
    const visible = (e) => {
      const r = e.getBoundingClientRect();
      return r.width > 1 && r.height > 1 && !e.closest("[inert]") && getComputedStyle(e).visibility !== "hidden";
    };
    const rouge = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim();
    const sonde = Object.assign(document.createElement("i"), { style: `background:${rouge}` });
    document.body.append(sonde);
    const teinte = getComputedStyle(sonde).backgroundColor;
    sonde.remove();
    const racine = document.querySelector("dialog[open], [role=dialog]") ?? document.body;
    const cibles = [...racine.querySelectorAll("button, a[href], label:has(input[type=file]), summary, input:not(.sr-only):not([type=checkbox]):not([type=range]), select")].filter(visible);
    return {
      deborde: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      rouges: [...racine.querySelectorAll("*")].filter((e) => visible(e) && getComputedStyle(e).backgroundColor === teinte).map((e) => e.textContent.trim().slice(0, 40) || e.tagName),
      petites: cibles.filter((e) => e.getBoundingClientRect().height < 43.5 && getComputedStyle(e).display !== "inline").map((e) => `${(e.textContent || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 40)} (${Math.round(e.getBoundingClientRect().height)} px)`),
    };
  });
  assert.ok(releve.deborde <= 0, `${ou} : dépasse de ${releve.deborde} px`);
  assert.ok(releve.rouges.length <= 1, `${ou} : plusieurs actions rouges (${releve.rouges.join(" | ")})`);
  assert.deepEqual(releve.petites, [], `${ou} : cibles trop petites`);
}

async function chargerPhoto(page) {
  await page.goto(`${SITE}/simulateur`, { waitUntil: "networkidle" });
  await page.locator('input[type="file"]').first().setInputFiles(PHOTO);
  await titre(page, /façades/i);
}

async function choisirVert(page) {
  await page.getByRole("button", { name: /Deep Green/ }).first().click();
}

async function donnerContact(page) {
  await page.getByLabel("Prénom").fill(CONTACT.prenom);
  await page.getByLabel("Téléphone").fill(CONTACT.telephone);
  await page.getByLabel("E-mail").fill(CONTACT.email);
  await bouton(page, "Recevoir mon résultat").click();
}

const resultat = (page) => page.getByRole("heading", { level: 3, name: "Lucas vous rappelle quand ?" }).waitFor();

const SCENARIOS = {
  /** Sa photo : deux zones, « Tout voir », la recherche, les erreurs de saisie, l'attente, le résultat, le rappel, le devis, une autre teinte. */
  async photo(navigateur) {
    const { page, contexte, etat } = await ouvrir(navigateur, { suivi: ["EN_ATTENTE", "EN_COURS", "PRETE"] });
    await page.goto(`${SITE}/simulateur`, { waitUntil: "networkidle" });
    await titre(page, "Quelle cuisine voulez-vous voir refaite ?");
    await controler(page, "étape 1");
    await capture(page, "simulateur-1-piece");
    await capture(page, "simulateur-1-piece-entiere", true);
    await page.locator('input[type="file"]').first().setInputFiles(PHOTO);
    await titre(page, /façades/i);
    // Le titre de l'étape reçoit le focus.
    await page.waitForFunction(() => document.activeElement?.hasAttribute("data-titre-etape"));
    assert.equal(await page.locator("#pied-de-page").isVisible(), false, "le pied de page s'efface pendant le simulateur");
    await choisirVert(page);
    await bouton(page, "Voir ma cuisine en Deep Green").waitFor();
    await controler(page, "étape 2");
    await capture(page, "simulateur-2-teinte");
    // « Tout voir » : la recherche, puis un choix.
    await zone(page, /Plan de travail/).click();
    await bouton(page, "Bois").first().click();
    await page.getByRole("button", { name: /^Tous les/ }).click();
    const feuille = page.getByRole("dialog");
    await feuille.waitFor();
    await controler(page, "tout voir");
    await capture(page, "simulateur-2-tout-voir");
    await feuille.getByRole("searchbox").fill("pale oak");
    await feuille.getByRole("button", { name: /Pale Oak/ }).first().click();
    await feuille.getByRole("button", { name: "Choisir Pale Oak" }).click();
    await feuille.waitFor({ state: "detached" });
    await bouton(page, "Voir ma cuisine avec ces 2 teintes").click();
    await titre(page, "Où vous joindre ?");
    assert.deepEqual(noms(etat), [], "rien n'est parti avant le contact");
    await controler(page, "contact");
    await capture(page, "simulateur-3-contact");
    await bouton(page, "Recevoir mon résultat").click();
    await page.getByLabel("Prénom").and(page.locator("[aria-invalid=true]")).waitFor();
    await page.getByLabel("Prénom").fill(CONTACT.prenom);
    await page.getByLabel("Téléphone").fill("12");
    await bouton(page, "Recevoir mon résultat").click();
    await page.getByLabel("Téléphone").and(page.locator("[aria-invalid=true]")).waitFor();
    await capture(page, "simulateur-3-erreur");
    assert.deepEqual(noms(etat), [], "une saisie fausse n'envoie rien");
    await donnerContact(page);
    await titre(page, "Votre résultat se prépare");
    await page.getByText(/Encore/).waitFor();
    await controler(page, "attente");
    if (captures) {
      // La capture montre le balayage à mi-course : l'horloge de la page avance de 40 s, puis revient.
      await page.evaluate(() => {
        const vraie = Date.now;
        Date.now = () => vraie() + 40_000;
        window.remettreHeure = () => void (Date.now = vraie);
      });
      await page.waitForTimeout(2_200);
      await capture(page, "simulateur-3-attente");
      await page.evaluate(() => window.remettreHeure());
    }
    await resultat(page);
    await page.waitForTimeout(1_500);
    assert.deepEqual(noms(etat), ["contact", "prepare", "simulate"], "le contact, puis la préparation, puis la génération");
    const [lead] = etat.appels.filter((a) => a.nom === "contact");
    assert.equal(lead.corps.name, CONTACT.prenom);
    assert.match(lead.corps.phone, /^0?6|06/);
    assert.equal(lead.corps.email, CONTACT.email);
    assert.equal(lead.corps.consentementMail, undefined, "aucun consentement commercial déduit d'une case absente");
    await controler(page, "résultat");
    await capture(page, "simulateur-4-resultat");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await capture(page, "simulateur-4-resultat-bas");
    await page.evaluate(() => window.scrollTo(0, 0));
    // Le rappel, en un geste.
    await page.getByRole("heading", { name: "Lucas vous rappelle quand ?" }).locator("xpath=following-sibling::div[1]").getByRole("button").first().click();
    await page.getByText(/^Lucas vous (appelle|rappelle)/).first().waitFor();
    const rappel = etat.appels.at(-1);
    assert.equal(rappel.nom, "contact");
    assert.ok(rappel.corps.rappelCreneau, "le créneau part");
    assert.match(rappel.corps.message, /rappelé depuis son résultat/);
    await capture(page, "simulateur-4-rappel");
    // Le devis : il ne manque que la ville et le code postal.
    await bouton(page, "Recevoir mon devis").click();
    const devis = page.getByRole("dialog");
    await devis.getByLabel("Code postal").waitFor();
    for (const connu of ["Prénom", "E-mail"]) assert.equal(await devis.getByLabel(connu, { exact: true }).count(), 0, `${connu} : pas redemandé`);
    await controler(page, "devis");
    await capture(page, "simulateur-5-devis");
    await devis.getByRole("button", { name: "Envoyer ma demande de devis" }).click();
    await devis.locator("[aria-invalid=true]").first().waitFor();
    assert.equal(await devis.locator("[aria-invalid=true]").count(), 2, "code postal et ville manquent");
    await capture(page, "simulateur-5-devis-erreur");
    await devis.getByLabel("Code postal").fill("34000");
    await devis.getByLabel("Ville").fill("Montpellier");
    await devis.getByRole("button", { name: "Envoyer ma demande de devis" }).click();
    await page.getByRole("heading", { name: "Votre demande est bien reçue" }).waitFor();
    await controler(page, "confirmation");
    await capture(page, "simulateur-5-confirmation");
    const demande = etat.appels.at(-1).corps;
    assert.deepEqual([demande.email, demande.ville ?? demande.city, demande.codePostal ?? demande.postalCode], [CONTACT.email, "Montpellier", "34000"]);
    assert.equal(demande.consentementMail, false, "la case, non cochée, est dite non cochée");
    if (process.argv.includes("--journal")) console.log(JSON.stringify(etat.appels.filter((a) => a.nom === "contact").map((a) => ({ adresse: a.adresse, ...a.corps, photo_base64: a.corps.photo_base64 ? "(photo)" : undefined, photo: a.corps.photo ? "(photo)" : undefined })), null, 1));
    await page.keyboard.press("Escape");
    // Une autre teinte : le contact n'est plus demandé, la génération part tout de suite.
    const avant = etat.appels.length;
    etat.suivi = ["EN_COURS", "PRETE"];
    await bouton(page, "Autre teinte").click();
    await bouton(page, "Revoir mon résultat").waitFor();
    await zone(page, /Façades/).click();
    await page.getByRole("list", { name: "Teintes proposées" }).getByRole("button", { pressed: false }).first().click();
    await page.getByRole("button", { name: /^Voir ma cuisine/ }).click();
    await resultat(page).catch(async () => page.getByText(/^Lucas vous (appelle|rappelle)/).first().waitFor());
    assert.deepEqual(etat.appels.slice(avant).map((a) => a.nom), ["prepare", "simulate"], "le contact n'est pas redemandé");
    await fin(contexte, etat);
  },

  /** La petite fenêtre du contact : première case prête, focus tenu, Échap qui rend la main au bouton, clavier du téléphone. */
  async fenetre(navigateur) {
    const { page, contexte, etat } = await ouvrir(navigateur, { suivi: ["EN_COURS"] });
    await page.setViewportSize({ width: largeur, height: largeur < 768 ? 660 : 900 });
    await chargerPhoto(page);
    await choisirVert(page);
    const voir = bouton(page, "Voir ma cuisine en Deep Green");
    await voir.scrollIntoViewIfNeeded();
    await voir.click();
    const fenetre = page.getByRole("dialog", { name: "Où vous joindre ?" });
    await fenetre.waitFor();
    const actif = () => page.evaluate(() => document.activeElement?.getAttribute("name") ?? document.activeElement?.textContent?.trim() ?? "");
    await page.waitForFunction(() => document.activeElement?.getAttribute("name") === "name");
    await page.waitForTimeout(500);
    const place = await page.evaluate(() => {
      const c = document.querySelector("[role=dialog] input").getBoundingClientRect();
      const photo = document.querySelector('img[alt="Votre photo"]').getBoundingClientRect();
      const f = document.querySelector("[role=dialog]").getBoundingClientRect();
      return { champ: [c.top, c.bottom], photo: photo.top, fenetre: [f.top, f.bottom], haut: innerHeight, bouton: document.querySelector("[role=dialog] button[type=submit]").getBoundingClientRect().bottom };
    });
    assert.ok(place.champ[0] >= place.fenetre[0] && place.bouton <= place.haut, `première case et bouton à l'écran : ${JSON.stringify(place)}`);
    assert.ok(place.photo >= 0 && place.fenetre[0] > 60, `la photo reste visible au-dessus : ${JSON.stringify(place)}`);
    await controler(page, "fenêtre");
    await capture(page, "fenetre-contact");
    // Le focus ne sort pas de la fenêtre.
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      assert.ok(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest("[role=dialog]")), `focus sorti de la fenêtre : ${await actif()}`);
    }
    // Clavier du téléphone (300 px) : la case où l'on écrit et le bouton restent au-dessus.
    if (largeur < 768) {
      await page.getByLabel("E-mail").focus();
      await page.evaluate(() => {
        const vue = window.visualViewport;
        Object.defineProperty(vue, "height", { configurable: true, get: () => innerHeight - 300 });
        vue.dispatchEvent(new Event("resize"));
      });
      await page.waitForTimeout(600);
      const clavier = await page.evaluate(() => {
        const c = document.activeElement.getBoundingClientRect();
        const b = document.querySelector("[role=dialog] button[type=submit]").getBoundingClientRect();
        return { nom: document.activeElement.getAttribute("name"), haut: c.top, bas: c.bottom, boutonHaut: b.top, boutonBas: b.bottom, clavier: innerHeight - 300 };
      });
      assert.ok(clavier.nom === "email" && clavier.haut >= 0 && clavier.bas <= clavier.boutonHaut && clavier.boutonBas <= clavier.clavier, `case cachée par le clavier : ${JSON.stringify(clavier)}`);
      await capture(page, "fenetre-contact-clavier");
      await page.evaluate(() => {
        delete window.visualViewport.height;
        window.visualViewport.dispatchEvent(new Event("resize"));
      });
    }
    await page.getByLabel("Prénom").fill(CONTACT.prenom);
    await page.keyboard.press("Escape");
    await fenetre.waitFor({ state: "detached" });
    await page.waitForFunction(() => document.activeElement?.hasAttribute("data-voir"));
    assert.deepEqual(noms(etat), [], "fermée, rien n'est parti");
    // Rouverte : la saisie est restée ; validée, la même photo passe en préparation, sans changer de page.
    await voir.click();
    assert.equal(await page.getByLabel("Prénom").inputValue(), CONTACT.prenom);
    await donnerContact(page);
    await fenetre.waitFor({ state: "detached" });
    await titre(page, "Votre résultat se prépare");
    await page.getByText(/Encore/).waitFor();
    assert.equal(await page.evaluate(() => window.scrollY), 0, "la photo est en haut de l'écran");
    assert.deepEqual(noms(etat), ["contact", "prepare", "simulate"]);
    await fin(contexte, etat);
  },

  /** Une cuisine d'exemple : même règle (le contact d'abord), et le résultat reste une ambiance, jamais une simulation. */
  async modele(navigateur) {
    const { page, contexte, etat } = await ouvrir(navigateur);
    await page.goto(`${SITE}/simulateur`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Hêtre/ }).click();
    await controler(page, "modèle choisi");
    await capture(page, "simulateur-1-modele");
    await bouton(page, "Continuer avec « Hêtre »").click();
    await titre(page, /façades/i);
    await choisirVert(page);
    await page.getByRole("button", { name: /^Voir .*Deep Green/ }).click();
    await titre(page, "Où vous joindre ?");
    assert.deepEqual(noms(etat), []);
    await donnerContact(page);
    await resultat(page);
    assert.deepEqual(noms(etat), ["contact", "prepare", "simulate"]);
    assert.equal(etat.appels.find((a) => a.nom === "simulate").corps.exemple, etat.appels.find((a) => a.nom === "prepare").corps.exemple);
    assert.ok(etat.appels.find((a) => a.nom === "prepare").corps.exemple, "la pièce d'exemple est dite au CRM");
    await page.getByText("Ambiance · avant / après").first().waitFor();
    assert.equal(await page.getByText("Simulation", { exact: true }).count(), 0, "jamais « Simulation » sur une pièce d'exemple");
    await page.waitForTimeout(1_500);
    await capture(page, "simulateur-4-resultat-modele");
    await fin(contexte, etat);
  },

  /** Partir pendant l'attente et revenir ; recharger avant de donner son contact ne montre rien et ne lance rien. */
  async reprise(navigateur) {
    const { page, contexte, etat } = await ouvrir(navigateur, { suivi: ["EN_COURS"] });
    await chargerPhoto(page);
    await choisirVert(page);
    await page.getByRole("button", { name: /^Voir ma cuisine/ }).click();
    await titre(page, "Où vous joindre ?");
    await page.waitForTimeout(600);
    await page.reload({ waitUntil: "networkidle" });
    await page.getByText("Votre photo est gardée").waitFor();
    await capture(page, "simulateur-1-reprise");
    assert.deepEqual(noms(etat), [], "recharger ne lance rien");
    await bouton(page, "Continuer").click();
    await page.getByRole("button", { name: /^Voir ma cuisine en Deep Green/ }).click();
    await donnerContact(page);
    await page.getByText(/Encore/).waitFor();
    await page.waitForTimeout(600);
    await page.close();
    // Un autre onglet, plus tard : l'attente reprend là où elle en était, puis le résultat.
    const suite = await contexte.newPage();
    suite.setDefaultTimeout(20_000);
    await suite.goto(`${SITE}/simulateur`, { waitUntil: "domcontentloaded" });
    await titre(suite, "Votre résultat se prépare");
    etat.suivi = ["PRETE"];
    await resultat(suite);
    assert.deepEqual(noms(etat), ["contact", "prepare", "simulate"], "revenir ne relance ni ne redemande rien");
    await suite.waitForTimeout(1_500);
    await suite.reload({ waitUntil: "networkidle" });
    await suite.getByText("Votre dernier résultat vous attend").waitFor();
    await capture(suite, "simulateur-1-dernier-resultat");
    await bouton(suite, "Le revoir").click();
    await resultat(suite);
    await fin(contexte, etat);
  },

  /** La génération échoue : « Réessayer » relance sans redemander le contact. */
  async echec(navigateur) {
    const { page, contexte, etat } = await ouvrir(navigateur, { suivi: ["ECHEC"] });
    await chargerPhoto(page);
    await choisirVert(page);
    await page.getByRole("button", { name: /^Voir ma cuisine/ }).click();
    await donnerContact(page);
    await titre(page, "Nous n'avons pas réussi cette fois-ci");
    await controler(page, "échec");
    await capture(page, "simulateur-3-echec");
    etat.suivi = ["EN_COURS", "PRETE"];
    await bouton(page, "Réessayer").click();
    await resultat(page);
    assert.deepEqual(noms(etat), ["contact", "prepare", "simulate", "prepare", "simulate"]);
    await fin(contexte, etat);
  },

  /** Échec, puis « Faites la simulation pour moi » : la demande part avec la photo, en un geste. */
  async main(navigateur) {
    const { page, contexte, etat } = await ouvrir(navigateur, { suivi: ["ECHEC"] });
    await chargerPhoto(page);
    await choisirVert(page);
    await page.getByRole("button", { name: /^Voir ma cuisine/ }).click();
    await donnerContact(page);
    await titre(page, "Nous n'avons pas réussi cette fois-ci");
    await page.getByRole("button", { name: /Faites la simulation pour moi/ }).click();
    await page.getByRole("heading", { name: "C'est noté, nous nous en occupons" }).waitFor();
    assert.equal(etat.appels.at(-1).nom, "contact");
    assert.ok(JSON.stringify(etat.appels.at(-1).corps).includes("data:image/"), "la photo part avec la demande");
    await capture(page, "simulateur-3-a-la-main");
    await fin(contexte, etat);
  },

  /** Le CRM refuse le contact : rien n'est généré, la saisie reste. Puis une zone absente de la photo : retour à la teinte. */
  async refus(navigateur) {
    const { page, contexte, etat } = await ouvrir(navigateur, { contacts: [{ status: 400, corps: { error: "Vérification anti-robot refusée : réessayez." } }], lancements: [{ status: 409, corps: { error: "Vos façades ne se voient pas sur la photo.", zones: ["facades-cuisine"] } }] });
    await chargerPhoto(page);
    await choisirVert(page);
    await page.getByRole("button", { name: /^Voir ma cuisine/ }).click();
    await donnerContact(page);
    await page.getByText("Vérification anti-robot refusée : réessayez.").waitFor();
    assert.deepEqual(noms(etat), ["contact"], "contact refusé : aucune génération");
    assert.equal(await page.getByLabel("Prénom").inputValue(), CONTACT.prenom);
    await bouton(page, "Recevoir mon résultat").click();
    await page.getByText("Vos façades ne se voient pas sur la photo.").waitFor();
    await titre(page, /façades/i);
    await capture(page, "simulateur-2-refus");
    await fin(contexte, etat);
  },

  /** Le retour du navigateur redescend une étape à la fois, sans rien perdre ni rien montrer. */
  async retour(navigateur) {
    const { page, contexte, etat } = await ouvrir(navigateur, { suivi: ["EN_COURS"] });
    await chargerPhoto(page);
    await choisirVert(page);
    await page.getByRole("button", { name: /^Voir ma cuisine/ }).click();
    await titre(page, "Où vous joindre ?");
    await page.goBack();
    await bouton(page, "Voir ma cuisine en Deep Green").waitFor();
    await page.goBack();
    await titre(page, "Quelle cuisine voulez-vous voir refaite ?");
    assert.deepEqual(noms(etat), []);
    await bouton(page, "Continuer").click();
    await bouton(page, "Voir ma cuisine en Deep Green").click();
    await donnerContact(page);
    await page.getByText(/Encore/).waitFor();
    await page.goBack();
    await titre(page, "Votre résultat se prépare");
    await capture(page, "simulateur-2-en-preparation");
    await bouton(page, "Retrouver mon résultat").click();
    await page.getByText(/Encore/).waitFor();
    etat.suivi = ["PRETE"];
    await resultat(page);
    await page.goBack();
    await bouton(page, "Revoir mon résultat").waitFor();
    await bouton(page, "Revoir mon résultat").click();
    await resultat(page);
    assert.deepEqual(noms(etat), ["contact", "prepare", "simulate"], "revoir un résultat ne le paie pas deux fois");
    await fin(contexte, etat);
  },

  /** Au clavier seul, mouvement réduit : du premier écran à l'attente. */
  async clavier(navigateur) {
    const { page, contexte, etat } = await ouvrir(navigateur, { reduit: true });
    await page.goto(`${SITE}/simulateur`, { waitUntil: "networkidle" });
    const tabJusqua = async (nom) => {
      for (let i = 0; i < 60; i++) {
        await page.keyboard.press("Tab");
        const lu = await page.evaluate(() => {
          const e = document.activeElement;
          const s = getComputedStyle(e);
          return { nom: (e.getAttribute("aria-label") || e.textContent || e.getAttribute("name") || "").trim(), contour: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 };
        });
        if (nom.test(lu.nom)) {
          assert.ok(lu.contour, `focus visible sur « ${lu.nom} »`);
          return;
        }
      }
      throw new Error(`introuvable au clavier : ${nom}`);
    };
    await tabJusqua(/Hêtre/);
    await page.keyboard.press("Enter");
    await tabJusqua(/^Continuer avec/);
    await page.keyboard.press("Enter");
    await titre(page, /façades/i);
    await page.waitForTimeout(300);
    await tabJusqua(/Deep Green/);
    await page.keyboard.press("Enter");
    await tabJusqua(/^Voir /);
    await page.keyboard.press("Enter");
    await titre(page, "Où vous joindre ?");
    await page.waitForFunction(() => document.activeElement?.getAttribute("name") === "name");
    await page.keyboard.type(CONTACT.prenom);
    await page.keyboard.press("Tab");
    await page.keyboard.type(CONTACT.telephone);
    await page.keyboard.press("Tab");
    await page.keyboard.type(CONTACT.email);
    await page.keyboard.press("Enter");
    await titre(page, "Votre résultat se prépare");
    assert.equal(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && (a.effect?.getTiming().iterations ?? 1) === Infinity).length), 0, "mouvement réduit : aucune animation en boucle");
    await resultat(page);
    await fin(contexte, etat);
  },
};

async function fin(contexte, etat) {
  assert.deepEqual(etat.refuses, [], "une requête inattendue a été coupée");
  assert.deepEqual(etat.erreurs, [], "erreurs de la page");
  await contexte.close();
}

const seulement = option("seulement")?.split(",");
const navigateur = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
let rates = 0;
for (const [nom, scenario] of Object.entries(SCENARIOS)) {
  if (seulement && !seulement.includes(nom)) continue;
  const debut = Date.now();
  try {
    await scenario(navigateur);
    console.log(`réussi  ${nom} (${largeur} px, ${Math.round((Date.now() - debut) / 1000)} s)`);
  } catch (e) {
    rates += 1;
    console.log(`RATÉ    ${nom} (${largeur} px) : ${e instanceof Error ? e.message.split("\n").slice(0, 12).join("\n        ") : e}`);
    const page = navigateur.contexts().at(-1)?.pages().at(-1);
    if (page && process.env.ECHECS) await page.screenshot({ path: path.join(process.env.ECHECS, `rate-${nom}-${largeur}.jpg`), type: "jpeg", quality: 70 }).catch(() => undefined);
    for (const c of navigateur.contexts()) await c.close();
  }
}
await navigateur.close();
process.exitCode = rates ? 1 : 0;
