"use client";

import { useEffect, useState } from "react";
import { envoyerConversion } from "@/lib/conversions";

/**
 * Mission de décembre 2026 (lot 11) — la balise Google (Analytics 4 et/ou Google Ads), sur toutes les pages hors espace
 * client, UNIQUEMENT si son identifiant est posé (`NEXT_PUBLIC_GOOGLE_TAG_ID`, sur Vercel) ET après le consentement du
 * visiteur (Accepter / Refuser, même poids, choix gardé 6 mois). Sans identifiant : rien n'est chargé, aucun bandeau.
 * Sans consentement : rien n'est chargé (mode de consentement « de base », conforme aux recommandations de la CNIL).
 * Les clics sur un numéro (liens tel:) deviennent la conversion `clic_telephone`.
 */
const ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID ?? "";
const CLE = "coverswap-consentement-mesure";
const DUREE_MS = 182 * 86_400_000;

type Choix = { valeur: "oui" | "non"; le: number };

function lireChoix(): Choix | null {
  try {
    const c = JSON.parse(window.localStorage.getItem(CLE) ?? "null") as Choix | null;
    return c && Date.now() - c.le < DUREE_MS ? c : null;
  } catch {
    return null;
  }
}

function charger(id: string) {
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  if (w.gtag) return;
  w.dataLayer = w.dataLayer ?? [];
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", id, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

export default function BaliseGoogle() {
  const [choix, setChoix] = useState<Choix | null | "inconnu">("inconnu");
  useEffect(() => {
    if (!ID) return;
    const lu = lireChoix();
    // Lu après le premier rendu (le stockage local n'existe pas côté serveur) : l'état suit dans la tâche suivante.
    const minuterie = window.setTimeout(() => setChoix(lu), 0);
    if (lu?.valeur === "oui") charger(ID);
    const surClic = (e: MouseEvent) => {
      const lien = (e.target as HTMLElement | null)?.closest?.("a[href^='tel:']");
      if (lien) envoyerConversion("clic_telephone", { lien: lien.getAttribute("href") });
    };
    document.addEventListener("click", surClic);
    return () => {
      window.clearTimeout(minuterie);
      document.removeEventListener("click", surClic);
    };
  }, []);
  if (!ID || choix === "inconnu" || choix !== null) return null;
  const decider = (valeur: "oui" | "non") => {
    const c: Choix = { valeur, le: Date.now() };
    try {
      window.localStorage.setItem(CLE, JSON.stringify(c));
    } catch {
      // stockage indisponible : la question reviendra
    }
    setChoix(c);
    if (valeur === "oui") charger(ID);
  };
  return (
    <div role="dialog" aria-label="Mesure d'audience" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-[var(--rayon-md)] border border-trait bg-white p-4 text-[14px] text-encre shadow-lg">
      <p>Nous aimerions mesurer la fréquentation du site et l&apos;efficacité de nos annonces avec Google. Rien n&apos;est mesuré sans votre accord.</p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => decider("non")} className="min-h-[44px] flex-1 rounded-[var(--rayon-sm)] border border-trait px-4 font-medium">
          Refuser
        </button>
        <button type="button" onClick={() => decider("oui")} className="min-h-[44px] flex-1 rounded-[var(--rayon-sm)] border border-trait px-4 font-medium">
          Accepter
        </button>
      </div>
    </div>
  );
}
