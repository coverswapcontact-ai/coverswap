"use client";

import { useCallback, useRef } from "react";
import { reinitialiserTurnstile, TURNSTILE_SITE_KEY } from "@/components/Turnstile";

const ATTENTE_MAX_MS = 20_000;

/**
 * Le jeton anti-robot du simulateur (site 4.0, lot 4). Un jeton ne sert qu'une fois : `prendre` rend celui qui est prêt, ou
 * attend le prochain (20 s au plus, null au-delà : le serveur refuse alors, avec son message). L'écran n'a rien à afficher
 * de plus que « Un instant… ». Un seul widget est monté à la fois ; `renouveler` lui en redemande un après chaque appel.
 */
export function useJeton() {
  const pret = useRef<string | null>(null);
  const attente = useRef<((jeton: string | null) => void) | null>(null);

  const recevoir = useCallback((jeton: string | null) => {
    if (jeton && attente.current) {
      const rendre = attente.current;
      attente.current = null;
      return rendre(jeton);
    }
    pret.current = jeton;
  }, []);

  const prendre = useCallback((): Promise<string | null> => {
    const jeton = pret.current;
    pret.current = null;
    if (!TURNSTILE_SITE_KEY || jeton) return Promise.resolve(jeton);
    return new Promise((resolve) => {
      attente.current = resolve;
      setTimeout(() => {
        if (attente.current !== resolve) return;
        attente.current = null;
        resolve(null);
      }, ATTENTE_MAX_MS);
    });
  }, []);

  const renouveler = useCallback(() => {
    pret.current = null;
    reinitialiserTurnstile();
  }, []);

  return { recevoir, prendre, renouveler };
}

export type Jeton = ReturnType<typeof useJeton>;
