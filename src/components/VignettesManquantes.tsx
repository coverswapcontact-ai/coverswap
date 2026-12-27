"use client";

import { useEffect } from "react";
import { ADRESSE_ECHANTILLONS } from "@/lib/simulateur/adresses-crm";

/**
 * Une vignette du catalogue qui ne répond pas (une référence toute neuve, que le CRM n'a pas encore relue) s'efface :
 * il reste la couleur de la matière, posée dessous, au lieu de l'icône d'image cassée. Un seul écouteur pour tout le
 * site : les échantillons sont des composants serveur, sans `onError`. Opacité, et non `hidden` : le texte alternatif
 * reste lu. L'image revient si elle finit par charger.
 */
export function VignettesManquantes() {
  useEffect(() => {
    const regler = (img: EventTarget | null, manque: boolean) => {
      if (img instanceof HTMLImageElement && img.src.includes(ADRESSE_ECHANTILLONS)) img.style.opacity = manque ? "0" : "";
    };
    const echec = (e: Event) => regler(e.target, true);
    const chargee = (e: Event) => regler(e.target, false);
    // `error` et `load` ne remontent pas : on les prend à la descente.
    document.addEventListener("error", echec, true);
    document.addEventListener("load", chargee, true);
    // Celles qui ont échoué avant que cette page soit active.
    for (const img of document.images) if (img.complete && img.naturalWidth === 0) regler(img, true);
    return () => {
      document.removeEventListener("error", echec, true);
      document.removeEventListener("load", chargee, true);
    };
  }, []);
  return null;
}
