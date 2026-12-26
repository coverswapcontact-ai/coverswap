"use client";

import { useState } from "react";
import { consentementPourEnvoi } from "@/lib/consentement";
import type { Estimation } from "@/lib/estimation";
import { envoyerEvenement } from "@/lib/evenements-site";
import { phraseDuCreneau, phraseRappel, rappelDuCreneau, type CreneauRappel } from "@/lib/rappel";
import type { ContactSimulateur } from "@/lib/simulateur/coordonnees";
import { corpsDemandeSimulation } from "@/lib/simulateur/demande";
import type { RenduSimulateur } from "@/lib/simulateur/reprise";
import type { EtatSimulateur } from "@/lib/simulateur/stockage";
import { acquisitionPourEnvoi } from "@/lib/utm";
import type { ChoixTeinte } from "./useGeneration";
import type { Jeton } from "./useJeton";

/** « devis » : la feuille ; « rappel » : une puce sous le résultat ; « a-la-main » : après un échec, nous faisons la simulation. */
export type GenreDemande = "devis" | "rappel" | "a-la-main";

export type Demande = {
  genre: GenreDemande;
  contact: ContactSimulateur;
  ville?: string;
  codePostal?: string;
  consentement?: boolean;
  echantillons?: boolean;
  estimation?: Estimation | null;
  creneau?: CreneauRappel | null;
};

/** `travailId` : le résultat dont parle la demande ; un autre résultat peut avoir la sienne. */
export type DemandeEnvoyee = { travailId: string | null; lienEspace: string | null; phraseRappel: string | null };

type Entree = { etat: EtatSimulateur; rendu: RenduSimulateur | null; choix: readonly ChoixTeinte[]; raisonEchec: string | null; jeton: Jeton; mettreAJour: (maj: Partial<EtatSimulateur>) => void };

/** Les demandes envoyées une fois le contact connu : `POST /api/simulation/contact`, le corps de `lib/simulateur/demande`. */
export function useDemande({ etat, rendu, choix, raisonEchec, jeton, mettreAJour }: Entree) {
  const [enCours, setEnCours] = useState<GenreDemande | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoyees, setEnvoyees] = useState<Partial<Record<GenreDemande, DemandeEnvoyee>>>({});

  /** Rend vrai si la demande est partie. */
  const envoyer = async (d: Demande): Promise<boolean> => {
    const aLaMain = d.genre === "a-la-main";
    if (enCours || (aLaMain ? !etat.photo : !rendu)) return false;
    setErreur(null);
    setEnCours(d.genre);
    try {
      const corps = corpsDemandeSimulation({
        formulaire: { ...d.contact, ville: d.ville ?? "", codePostal: d.codePostal ?? "" },
        connus: { ville: etat.ville, codePostal: etat.codePostal },
        projet: etat.projet,
        parcoursId: etat.parcoursId,
        simulationIds: etat.rendus.map((r) => r.simulationSiteId).filter((id): id is string => !!id),
        // Après un échec, la demande décrit les choix COURANTS et part avec la photo, jamais les références d'un rendu précédent.
        references: !aLaMain && rendu?.references.length ? rendu.references : choix,
        echec: aLaMain && etat.photo ? { photo: etat.photo, raison: raisonEchec ?? "inconnue" } : null,
        exemple: aLaMain ? etat.exemple : rendu?.exemple,
        echantillons: d.echantillons,
        rappelSeul: d.genre === "rappel",
        jetonCaptcha: await jeton.prendre(),
        acquisition: acquisitionPourEnvoi(),
        // La preuve de la case n'a de sens que là où elle est affichée : la feuille du devis.
        consentement: d.genre === "devis" ? consentementPourEnvoi(!!d.consentement, "simulateur") : {},
        page: window.location.pathname,
        extra: { estimation: d.estimation ?? null, rappelCreneau: d.creneau ?? null },
      });
      const res = await fetch("/api/simulation/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErreur(data.error || "Envoi impossible pour le moment. Votre photo et vos choix sont conservés : réessayez.");
        envoyerEvenement("FORMULAIRE_ECHEC", { formulaire: "simulateur", statut: res.status, raison: data.reason });
        return false;
      }
      // Le rappel daté par le CRM, sinon le même calcul ici.
      const rappel = typeof data.rappelLe === "string" ? new Date(data.rappelLe) : d.creneau ? rappelDuCreneau(d.creneau, new Date()) : null;
      // « Dès que possible » se dit ainsi aux heures d'appel ; les autres, par leur jour et leur heure.
      const maintenant = new Date();
      const phrase = d.creneau === "des-que-possible" ? phraseDuCreneau(d.creneau, maintenant) : rappel && !Number.isNaN(rappel.getTime()) ? phraseRappel(rappel, maintenant) : null;
      setEnvoyees((e) => ({ ...e, [d.genre]: { travailId: rendu?.travailId ?? null, lienEspace: typeof data.lienEspace === "string" ? data.lienEspace : null, phraseRappel: phrase } }));
      // Ce qui vient d'être donné ne sera plus redemandé.
      mettreAJour({ contact: d.contact, ...(d.ville && d.codePostal ? { ville: d.ville, codePostal: d.codePostal } : {}) });
      if (d.genre !== "rappel") envoyerEvenement("DEVIS_DEMANDE", { formulaire: "simulateur", projet: etat.projet, simulations: etat.rendus.length, sans_rendu: aLaMain });
      if (d.creneau) envoyerEvenement("RAPPEL_DEMANDE", { creneau: d.creneau, projet: etat.projet });
      return true;
    } catch {
      setErreur("Connexion interrompue. Votre photo et vos choix sont conservés : réessayez.");
      envoyerEvenement("FORMULAIRE_ECHEC", { formulaire: "simulateur", raison: "reseau" });
      return false;
    } finally {
      setEnCours(null);
      jeton.renouveler();
    }
  };

  /** « Nouvelle simulation » oublie tout ; une génération relancée, seulement la demande « à la main » d'un échec passé. */
  const oublier = (genre?: GenreDemande) => {
    setEnvoyees((e) => (genre ? { ...e, [genre]: undefined } : {}));
    setErreur(null);
  };

  return { enCours, erreur, setErreur, envoyees, envoyer, oublier };
}
