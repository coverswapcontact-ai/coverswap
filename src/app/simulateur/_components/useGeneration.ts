"use client";

import { useState, type RefObject } from "react";
import { envoyerEvenement } from "@/lib/evenements-site";
import { envoyerPuisLancer, type ContactSimulateur, type EnvoiLead } from "@/lib/simulateur/coordonnees";
import { corpsDemandeSimulation } from "@/lib/simulateur/demande";
import { rouvrirGeneration, type Emetteur } from "@/lib/simulateur/entonnoir";
import { lancerGeneration } from "@/lib/simulateur/generation-client";
import type { EtatSimulateur } from "@/lib/simulateur/stockage";
import { acquisitionPourEnvoi, lireOrigine, sourceCourte } from "@/lib/utm";
import type { Jeton } from "./useJeton";

/** Une zone et la teinte choisie pour elle, telles que le CRM les nomme. */
export type ChoixTeinte = { zone: string; libelle: string; ref: string; nom: string };

type Entree = {
  etat: EtatSimulateur;
  choix: readonly ChoixTeinte[];
  jeton: Jeton;
  emetteur: RefObject<Emetteur>;
  mettreAJour: (maj: Partial<EtatSimulateur>) => void;
  /** Le CRM refuse avant de dépenser (zone absente de la photo) : retour à l'étape « Teinte ». */
  onRefus: () => void;
};

export type Echec = { message: string; raison: string };
export type Refus = { message: string; zones: string[] };

/**
 * Le contact puis la génération (site 4.0, lot 4 ; l'ordre et ses raisons : `lib/simulateur/coordonnees.ts`).
 *
 * C'est ici, et seulement ici, qu'une génération part (`lancerGeneration`), et `lancer` exige un contact : soit celui que
 * `valider` vient d'envoyer au CRM, soit celui que ce parcours a déjà laissé (`etat.contact`). Pas de contact, pas de
 * génération, donc pas de résultat : la règle tient par construction, pas par un écran qui masque.
 */
export function useGeneration({ etat, choix, jeton, emetteur, mettreAJour, onRefus }: Entree) {
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [echec, setEchec] = useState<Echec | null>(null);
  const [refus, setRefus] = useState<Refus | null>(null);

  const effacer = () => {
    setErreur(null);
    setEchec(null);
    setRefus(null);
  };

  const lancer = async (contact: ContactSimulateur, jetonCaptcha: string | null) => {
    if (!contact.phone || !etat.photo || !etat.parcoursId || choix.length === 0) return;
    effacer();
    const origine = lireOrigine();
    // Une génération de plus recompte une génération et un résultat vus, pas la pièce ni la photo.
    emetteur.current = rouvrirGeneration(emetteur.current, (type, meta) => envoyerEvenement(type, meta));
    emetteur.current.marquer("GENERATION_LANCEE", { projet: etat.projet, zones: choix.length });
    const lancement = await lancerGeneration({
      projetId: etat.projet,
      parcoursId: etat.parcoursId,
      turnstileToken: jetonCaptcha,
      selections: choix.map((c) => ({ surface: c.zone, ref: c.ref })),
      photo: etat.photo,
      page: window.location.pathname,
      source: sourceCourte(origine) ?? null,
      campagne: origine.campagne,
      exemple: etat.exemple,
    });
    if (lancement.ok) {
      mettreAJour({ travailEnCours: { travailId: lancement.travailId, lanceLe: Date.now(), attenteEstimeeS: lancement.attenteEstimeeS, ...(etat.exemple ? { exemple: etat.exemple } : {}) } });
      return;
    }
    envoyerEvenement("SIMULATION_ECHEC", { etape: "lancement", raison: lancement.raison });
    if (lancement.raison === "zone-non-visible") {
      setRefus({ message: lancement.message, zones: lancement.zones ?? [] });
      onRefus();
    } else {
      setEchec({ message: lancement.message, raison: lancement.raison });
    }
  };

  /** Le contact est déjà connu (autre teinte, « Réessayer ») : un jeton neuf, puis la génération. */
  const relancer = async (contact: ContactSimulateur) => {
    setOccupe(true);
    try {
      await lancer(contact, await jeton.prendre());
    } finally {
      setOccupe(false);
      jeton.renouveler();
    }
  };

  const envoyerLead = async (contact: ContactSimulateur): Promise<EnvoiLead> => {
    try {
      const corps = corpsDemandeSimulation({
        formulaire: { ...contact, ville: "", codePostal: "" },
        connus: { ville: etat.ville, codePostal: etat.codePostal },
        projet: etat.projet,
        parcoursId: etat.parcoursId,
        simulationIds: etat.rendus.map((r) => r.simulationSiteId).filter((id): id is string => !!id),
        references: choix,
        echec: null,
        avantGeneration: etat.photo ? { photo: etat.photo } : null,
        exemple: etat.exemple,
        jetonCaptcha: await jeton.prendre(),
        acquisition: acquisitionPourEnvoi(),
        // La case des e-mails commerciaux n'est pas sur cet écran (elle est à la demande de devis) : rien n'en est dit au CRM.
        consentement: {},
        page: window.location.pathname,
      });
      const res = await fetch("/api/simulation/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
      const data = await res.json().catch(() => ({}));
      jeton.renouveler();
      if (!res.ok) {
        envoyerEvenement("FORMULAIRE_ECHEC", { formulaire: "simulateur-avant-rendu", statut: res.status, raison: data.reason });
        return { ok: false, message: data.error || "Envoi impossible pour le moment. Votre photo et vos choix sont conservés : réessayez." };
      }
      envoyerEvenement("DEVIS_DEMANDE", { formulaire: "simulateur-avant-rendu", projet: etat.projet, simulations: etat.rendus.length, sans_rendu: true });
      return { ok: true, leadId: typeof data.leadId === "string" ? data.leadId : null };
    } catch {
      envoyerEvenement("FORMULAIRE_ECHEC", { formulaire: "simulateur-avant-rendu", raison: "reseau" });
      return { ok: false, message: "Connexion interrompue. Votre photo et vos choix sont conservés : réessayez." };
    }
  };

  /** Le formulaire validé : le lead d'abord (il existe même si la génération échoue), la génération ensuite. */
  const valider = async (contact: ContactSimulateur) => {
    if (!etat.photo || !etat.parcoursId || occupe) return;
    setErreur(null);
    setOccupe(true);
    try {
      const resultat = await envoyerPuisLancer({
        envoyerLead: async () => {
          const lead = await envoyerLead(contact);
          // Gardé avant de lancer : une page fermée entre les deux ne redemande rien.
          if (lead.ok) mettreAJour({ contact });
          return lead;
        },
        attendreJeton: jeton.prendre,
        lancer: (jetonCaptcha) => lancer(contact, jetonCaptcha),
      });
      if (!resultat.ok) setErreur(resultat.message);
    } finally {
      setOccupe(false);
      jeton.renouveler();
    }
  };

  return { occupe, erreur, echec, setEchec, refus, setRefus, effacer, valider, relancer };
}
