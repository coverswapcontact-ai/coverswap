"use client";

import { useRef, useState } from "react";
import { reinitialiserTurnstile } from "@/components/Turnstile";
import { consentementPourEnvoi } from "@/lib/consentement";
import { envoyerEvenement } from "@/lib/evenements-site";
import { envoyerPuisLancer, erreurCoordonnees, type ContactSimulateur, type EnvoiLead } from "@/lib/simulateur/coordonnees";
import { corpsDemandeSimulation } from "@/lib/simulateur/demande";
import type { EtatSimulateur } from "@/lib/simulateur/stockage";
import { acquisitionPourEnvoi } from "@/lib/utm";
import type { Formulaire } from "./Formulaires";

type Entree = {
  etat: EtatSimulateur;
  projetId: string;
  formulaire: Formulaire;
  references: () => { libelle: string; ref: string; nom: string }[];
  captchaActif: boolean;
  jetonCaptcha: string | null;
  setJetonCaptcha: (j: string | null) => void;
  mettreAJour: (maj: Partial<EtatSimulateur>) => void;
  setOccupe: (o: "lancement" | null) => void;
  lancer: (jeton: string | null, connu: ContactSimulateur) => Promise<void>;
};

/**
 * Les coordonnées AVANT la génération (`lib/simulateur/coordonnees.ts`) : le contact pris, l'écran ouvert, le lead
 * créé par le chemin de la demande (`POST /api/simulation/contact`, photo et matières choisies, `avantGeneration`),
 * puis un nouveau jeton Turnstile (le premier a servi au lead) et la génération (`lancer`).
 */
export function useCoordonnees(e: Entree) {
  const [contact, setContact] = useState<ContactSimulateur | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const attenteJeton = useRef<((jeton: string | null) => void) | null>(null);

  /** Un nouveau jeton Turnstile ; null sans captcha ou après 20 s. */
  const attendreJeton = (): Promise<string | null> => {
    if (!e.captchaActif) return Promise.resolve(null);
    return new Promise((resolve) => {
      attenteJeton.current = resolve;
      e.setJetonCaptcha(null);
      reinitialiserTurnstile();
      setTimeout(() => {
        if (attenteJeton.current === resolve) {
          attenteJeton.current = null;
          resolve(null);
        }
      }, 20_000);
    });
  };

  const surJeton = (jeton: string | null) => {
    e.setJetonCaptcha(jeton);
    if (jeton && attenteJeton.current) {
      const resolve = attenteJeton.current;
      attenteJeton.current = null;
      resolve(jeton);
    }
  };

  const envoyerLead = async (): Promise<EnvoiLead> => {
    const { etat, formulaire } = e;
    try {
      const corps = corpsDemandeSimulation({
        formulaire: { ...formulaire, ville: "" },
        connus: { ville: etat.ville, codePostal: etat.codePostal },
        projet: e.projetId,
        parcoursId: etat.parcoursId,
        simulationIds: etat.rendus.map((r) => r.simulationSiteId).filter((id): id is string => !!id),
        references: e.references(),
        echec: null,
        avantGeneration: etat.photo ? { photo: etat.photo } : null,
        exemple: etat.exemple,
        jetonCaptcha: e.jetonCaptcha,
        acquisition: acquisitionPourEnvoi(),
        consentement: consentementPourEnvoi(formulaire.consentement, "simulateur"),
        page: window.location.pathname,
      });
      const res = await fetch("/api/simulation/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        envoyerEvenement("FORMULAIRE_ECHEC", { formulaire: "simulateur-avant-rendu", statut: res.status, raison: data.reason });
        reinitialiserTurnstile();
        e.setJetonCaptcha(null);
        return { ok: false, message: data.error || "Envoi impossible pour le moment. Votre photo et vos choix sont conservés : réessayez." };
      }
      if (corps.codePostal) e.mettreAJour({ codePostal: String(corps.codePostal) });
      envoyerEvenement("DEVIS_DEMANDE", { formulaire: "simulateur-avant-rendu", projet: e.projetId, simulations: etat.rendus.length, sans_rendu: true });
      return { ok: true, leadId: typeof data.leadId === "string" ? data.leadId : null };
    } catch {
      envoyerEvenement("FORMULAIRE_ECHEC", { formulaire: "simulateur-avant-rendu", raison: "reseau" });
      return { ok: false, message: "Connexion interrompue. Votre photo et vos choix sont conservés : réessayez." };
    }
  };

  /** L'écran validé : le lead d'abord (il existe même si la génération échoue), la génération ensuite. */
  const valider = async () => {
    const { formulaire } = e;
    const probleme = erreurCoordonnees(formulaire);
    if (probleme) return setErreur(probleme);
    if (!e.etat.photo || !e.etat.parcoursId) return;
    if (e.captchaActif && !e.jetonCaptcha) return setErreur("Vérification anti-robot en cours… réessayez dans un instant.");
    setErreur(null);
    e.setOccupe("lancement");
    const connu: ContactSimulateur = { name: formulaire.name.trim(), phone: formulaire.phone.trim(), email: formulaire.email.trim(), codePostal: formulaire.codePostal.trim() };
    const resultat = await envoyerPuisLancer({
      envoyerLead,
      attendreJeton,
      lancer: async (jeton) => {
        setContact(connu);
        setOuvert(false);
        await e.lancer(jeton, connu);
      },
    });
    if (!resultat.ok) {
      e.setOccupe(null);
      setErreur(resultat.message);
    }
  };

  const ouvrir = () => {
    setErreur(null);
    setOuvert(true);
  };

  return { contact, ouvert, erreur, ouvrir, fermer: () => setOuvert(false), valider, surJeton };
}
