"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Carte } from "@/components/base/Carte";
import { classesBouton, type VarianteBouton } from "@/components/simulation/Bouton";
import { insecables } from "@/lib/typographie";
import { DessinFamille, IconeCadenas } from "./Illustrations";

/**
 * Les briques propres à l'espace client, posées sur celles du site 4.0 (docs/DESIGN.md) : `Carte`, `classesBouton`,
 * `classesPuce`, `Champ`, `Feuille` viennent de `base/` et de `simulation/`. Une seule action rouge par écran, un choix
 * fait est noir, une confirmation verte, une erreur brune. Le focus clavier est celui du site (globals.css).
 */

export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");

/** Une phrase avec ses espaces insécables (jamais un « : » en début de ligne) ; du JSX passe tel quel. */
const typographie = (n: ReactNode) => (typeof n === "string" ? insecables(n) : n);

/**
 * Le bouton du site, avec `disabled` : `simulation/Bouton` exige une raison écrite dessous, l'espace dit déjà ailleurs ce
 * qui manque. Pleine largeur, sauf `plein={false}`.
 */
export function BoutonEspace({ variante = "principal", plein = true, className, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: VarianteBouton; plein?: boolean }) {
  return (
    <button type="button" {...props} className={cx(classesBouton(variante, plein), className)}>
      {children}
    </button>
  );
}

/** Le titre d'un bloc ; `vert` : ce qui est fait (signé, validé). */
export function TitreBloc({ children, vert = false, id }: { children: ReactNode; vert?: boolean; id?: string }) {
  return (
    <h2 id={id} className={cx("titre-3", vert && "text-succes")}>
      {typographie(children)}
    </h2>
  );
}

/**
 * En-tête d'un onglet : titre, une phrase. Pas de bouton « retour » : la barre
 * d'onglets, toujours là, est la seule navigation.
 */
export function EnteteEtape({ titre, phrase, avant }: { titre: string; phrase?: ReactNode; avant?: ReactNode }) {
  return (
    <div>
      {avant ? <div className="mb-3">{avant}</div> : null}
      <h1 className="titre-2">{insecables(titre)}</h1>
      {phrase ? <p className="texte mt-2 text-encre-2">{typographie(phrase)}</p> : null}
    </div>
  );
}

/** Ce qui se choisit d'un toucher (une famille, une taille, un devis) : une surface, un trait d'encre quand c'est choisi. */
export const classesChoix = (choisi: boolean) => cx("rounded-[var(--rayon-md)] border-2 bg-pose text-left transition-colors duration-[var(--duree-courte)]", choisi ? "border-encre" : "border-transparent hover:border-trait active:bg-trait");

/** La pastille de coche d'un choix : vide, puis noire. */
export function Coche({ coche, className }: { coche: boolean; className?: string }) {
  return (
    <span aria-hidden className={cx("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[13px] font-bold", coche ? "border-encre bg-encre text-blanc" : "border-encre-2", className)}>
      {coche ? "✓" : ""}
    </span>
  );
}

/** Le pictogramme d'une famille dans son cadre : la marge est sur le cadre (72 × 80), le picto garde ses 64 px. */
export function CadreFamille({ famille }: { famille: string }) {
  return (
    <span className="flex h-[72px] w-20 shrink-0 items-center justify-center rounded-[var(--rayon-sm)] bg-fond p-1">
      <DessinFamille famille={famille} className="h-16 w-16" />
    </span>
  );
}

/** Case à cocher tactile (grande, lisible), avec un texte d'aide facultatif. */
export function CaseCarte({ coche, onBasculer, titre, aide, illustration }: { coche: boolean; onBasculer: () => void; titre: string; aide?: string; illustration?: ReactNode }) {
  return (
    <button type="button" role="checkbox" aria-checked={coche} aria-label={aide ? `${titre} — ${aide}` : titre} onClick={onBasculer} className={cx("relative flex w-full flex-col items-start gap-2 p-3", classesChoix(coche))}>
      {illustration}
      <span className="pr-7">
        <span className="block text-[16px] leading-snug font-semibold text-encre">{titre}</span>
        {aide ? <span className="mt-0.5 block text-[14px] leading-snug text-encre-2">{aide}</span> : null}
      </span>
      <Coche coche={coche} className="absolute top-3 right-3" />
    </button>
  );
}

/** Les adresses proposées pendant la saisie, posées sous le champ (le devis et « Vos coordonnées »). */
export function ListeAdresses<A extends { libelle: string }>({ adresses, onChoisir }: { adresses: A[]; onChoisir: (adresse: A) => void }) {
  return (
    <ul className="absolute inset-x-0 top-full z-10 mt-1 divide-y divide-trait overflow-hidden rounded-[var(--rayon-sm)] border border-encre-2 bg-fond" role="listbox" aria-label="Adresses proposées">
      {adresses.map((a) => (
        <li key={a.libelle}>
          <button type="button" role="option" aria-selected={false} onClick={() => onChoisir(a)} className="block min-h-[52px] w-full px-4 py-2 text-left text-[16px] text-encre hover:bg-fond-2 focus-visible:-outline-offset-3">
            {a.libelle}
          </button>
        </li>
      ))}
    </ul>
  );
}

const TONS_ANNONCE = { info: "bg-pose text-encre", succes: "bg-succes-fond text-succes", erreur: "bg-alerte-fond text-alerte-texte" };

/** Message qui s'annonce aux lecteurs d'écran. */
export function Annonce({ children, ton = "info" }: { children: ReactNode; ton?: keyof typeof TONS_ANNONCE }) {
  return (
    <p role={ton === "erreur" ? "alert" : "status"} className={cx("rounded-[var(--rayon-sm)] px-4 py-3 text-[16px] leading-snug", TONS_ANNONCE[ton])}>
      {typographie(children)}
    </p>
  );
}

/** Où en est l'enregistrement automatique : discret quand tout va bien, clair quand ça coince. */
export type EtatEnregistrement = { etat: "" | "en-cours" | "ok" | "attente" | "erreur" | "apercu"; message?: string };

export function Enregistrement({ etat, className }: { etat: EtatEnregistrement; className?: string }) {
  const texte =
    etat.etat === "en-cours"
      ? "Enregistrement…"
      : etat.etat === "ok"
        ? "Enregistré"
        : etat.etat === "attente"
          ? "Pas de réseau\u00a0: gardé dans votre téléphone, envoyé dès son retour."
          : etat.etat === "erreur" || etat.etat === "apercu"
            ? (etat.message ?? "Non enregistré\u00a0: réessayez.")
            : "";
  return (
    <p className={cx("min-h-[22px] text-[14px] leading-snug", className)} aria-live="polite" role={etat.etat === "erreur" ? "alert" : undefined}>
      {texte ? (
        <span
          className={cx(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold",
            etat.etat === "ok" ? "bg-succes-fond text-succes" : etat.etat === "en-cours" ? "bg-fond-2 text-encre-2" : "bg-alerte-fond text-alerte-texte"
          )}
        >
          {etat.etat === "ok" ? <span aria-hidden>✓</span> : null}
          {texte}
        </span>
      ) : null}
    </p>
  );
}

/**
 * Un geste qui DÉFAIT quelque chose (retirer une photo, annuler une validation,
 * retirer un accord) : un bouton évident, une confirmation courte sur place
 * (pas de fenêtre, pas de menu caché), qui se referme seule au bout de
 * quelques secondes si on ne confirme pas.
 */
export function BoutonAConfirmer({ libelle, question, confirmer = "Oui", onConfirme, occupe = false, className }: { libelle: ReactNode; question: string; confirmer?: string; onConfirme: () => void; occupe?: boolean; className?: string }) {
  const [demande, setDemande] = useState(false);
  useEffect(() => {
    if (!demande) return;
    const t = window.setTimeout(() => setDemande(false), 20000);
    return () => window.clearTimeout(t);
  }, [demande]);
  if (!demande)
    return (
      <BoutonEspace variante="discret" disabled={occupe} onClick={() => setDemande(true)} className={className}>
        {libelle}
      </BoutonEspace>
    );
  return (
    <div role="group" aria-label={question} className={className}>
      <p className="text-[16px] leading-snug font-semibold text-encre">{question}</p>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <BoutonEspace variante="clair" onClick={() => setDemande(false)}>
          Non
        </BoutonEspace>
        <BoutonEspace
          variante="fort"
          disabled={occupe}
          onClick={() => {
            setDemande(false);
            onConfirme();
          }}
        >
          {occupe ? "Un instant…" : confirmer}
        </BoutonEspace>
      </div>
    </div>
  );
}

/** Un onglet pas encore ouvert : pourquoi, et ce qui l'ouvre. */
export function Verrou({ titre, raison, action }: { titre: string; raison: string; action?: { libelle: string; onClick: () => void } | null }) {
  return (
    <div className="space-y-5">
      <EnteteEtape titre={titre} />
      <Carte className="space-y-4 p-5 md:p-6">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-fond text-encre" aria-hidden>
          <IconeCadenas taille={24} />
        </span>
        <p className="titre-3">{raison}</p>
        {action ? <BoutonEspace onClick={action.onClick}>{action.libelle}</BoutonEspace> : null}
      </Carte>
    </div>
  );
}

/**
 * Bouton « Copier » : la valeur part dans le presse-papiers, le bouton le dit.
 * Si le téléphone refuse (ancien navigateur, page en arrière-plan), il le dit
 * aussi : jamais un « Copié » qui ment.
 */
export function useCopie(): [string | null, (cle: string, valeur: string) => Promise<void>, string | null] {
  const [copie, setCopie] = useState<string | null>(null);
  const [echec, setEchec] = useState<string | null>(null);
  const minuterie = useRef<number | null>(null);
  const copier = useCallback(async (cle: string, valeur: string) => {
    let reussi = false;
    try {
      await navigator.clipboard.writeText(valeur);
      reussi = true;
    } catch {
      const zone = document.createElement("textarea");
      zone.value = valeur;
      zone.setAttribute("readonly", "");
      zone.style.position = "fixed";
      zone.style.opacity = "0";
      document.body.appendChild(zone);
      zone.select();
      try {
        reussi = document.execCommand("copy");
      } catch {
        reussi = false;
      }
      zone.remove();
    }
    setCopie(reussi ? cle : null);
    setEchec(reussi ? null : cle);
    if (minuterie.current) window.clearTimeout(minuterie.current);
    minuterie.current = window.setTimeout(() => {
      setCopie(null);
      setEchec(null);
    }, reussi ? 2500 : 6000);
  }, []);
  useEffect(() => () => (minuterie.current ? window.clearTimeout(minuterie.current) : undefined), []);
  return [copie, copier, echec];
}

/* ── Feuilles plein écran (téléphone) ────────────────────────────────── */

/**
 * Mission 15 (partie 4) : la feuille et son lien à l'historique vivent dans
 * `components/simulation/Feuille` (partagés avec le simulateur du site) — le
 * corps de la page y est verrouillé par `position: fixed` avec la position
 * restaurée à la fermeture, la barre de défilement compensée, le z-index
 * au-dessus de l'en-tête du site. Même signature qu'avant pour l'espace.
 */
export { Feuille, useRetourNavigateur } from "@/components/simulation/Feuille";
