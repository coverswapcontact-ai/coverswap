import { lazy } from "react";

/**
 * Lot F7 : les écrans qui ne sont jamais le premier — la teinte (et « Tout voir »), l'attente, le résultat, la feuille du
 * devis — sont chargés à part : leur JavaScript ne part plus avec la page. Ils sont préchargés au premier geste, ou trois
 * secondes après `load` (`attendreLeMoment`) : prêts avant d'être montrés (choisir une photo prend plus longtemps).
 */
const chargerTeinte = () => import("./EcranTeinte");
const chargerTeintes = () => import("./FeuilleTeintes");
const chargerGeneration = () => import("./EcranGeneration");
const chargerResultat = () => import("./EcranResultat");
const chargerDevis = () => import("./FeuilleDevis");
export const EcranTeinte = lazy(() => chargerTeinte().then((m) => ({ default: m.EcranTeinte })));
export const FeuilleTeintes = lazy(() => chargerTeintes().then((m) => ({ default: m.FeuilleTeintes })));
export const EcranGeneration = lazy(() => chargerGeneration().then((m) => ({ default: m.EcranGeneration })));
export const RenduEnPreparation = lazy(() => chargerGeneration().then((m) => ({ default: m.RenduEnPreparation })));
export const EcranResultat = lazy(chargerResultat);
export const FeuilleDevis = lazy(() => chargerDevis().then((m) => ({ default: m.FeuilleDevis })));
export function prechargerLesEcrans() {
  void chargerTeinte();
  void chargerTeintes();
  void chargerGeneration();
  void chargerResultat();
  void chargerDevis();
}
