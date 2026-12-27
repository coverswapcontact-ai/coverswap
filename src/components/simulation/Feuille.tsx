"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { classesPuce } from "@/components/base/Puce";
import { apresHistorique, entrerFeuille } from "./historique-feuilles";
import { estChampDeSaisie, retenirLeFocus } from "./saisie";

/**
 * La feuille qui monte du bas (site 4.0) : un choix court, un formulaire de deux champs, le menu, le catalogue. Sur
 * téléphone, elle se pose sur la page voilée, avec sa poignée ; dès 768 px, c'est une boîte au centre. Elle prend la
 * hauteur de son contenu, ou presque tout l'écran avec `pleine` (le catalogue). Partagée par le site, le simulateur et
 * l'espace client.
 *  - un vrai dialogue : le reste de la page est `inert` tant qu'elle est ouverte (ni clavier, ni lecteur d'écran, ni
 *    doigt), et l'élément qui avait le focus le retrouve à la fermeture (`retenirLeFocus`) ;
 *  - quatre façons de fermer : « Fermer », toucher la page voilée, Échap, le geste retour du téléphone (historique) ;
 *    au doigt, on peut aussi la tirer vers le bas ;
 *  - le corps de la page est VERROUILLÉ par `position: fixed` avec `top: -scrollY`, restauré à la fermeture (aucun saut
 *    de page, ni sur iOS où `overflow: hidden` ne suffit pas) ; la barre de défilement d'ordinateur est compensée ; une
 *    seule feuille verrouille, la dernière fermée libère ;
 *  - clavier ouvert, elle se pose juste au-dessus de lui (`visualViewport`) : le bouton du `pied` reste sous le pouce ;
 *  - z-index au-dessus de tout ce que le site pose (en-tête 50, barre du bas 40).
 */

export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");

/* ── Historique du navigateur (logique pure : `historique-feuilles.ts`) ── */

/** Lie une feuille (ou tout panneau) au geste retour : ouverte = une entrée d'historique ; retour = fermée. */
export function useRetourNavigateur(ouverte: boolean, fermer: () => void) {
  const rappel = useRef(fermer);
  useEffect(() => {
    rappel.current = fermer;
  });
  useEffect(() => {
    if (!ouverte) return;
    return entrerFeuille(() => rappel.current());
  }, [ouverte]);
}

/**
 * Les liens posés dans une feuille (mission 16 : le menu du téléphone, la
 * fiche d'une matière). Au clic, la feuille se ferme D'ABORD (elle rend son
 * entrée d'historique et la page retrouve sa position), puis Next navigue,
 * une fois ce retour fait : partie pendant, la navigation serait abandonnée.
 * Nouvel onglet, clic du milieu, touche de modification : le navigateur fait
 * comme d'habitude. Usage : `const aller = useLiensDeFeuille(ouverte, fermer)`
 * puis `<Link href={h} onClick={aller(h)}>`.
 */
export function useLiensDeFeuille(ouverte: boolean, fermer: () => void) {
  const router = useRouter();
  const cible = useRef<string | null>(null);
  useEffect(() => {
    if (ouverte || cible.current === null) return;
    const href = cible.current;
    cible.current = null;
    apresHistorique(() => router.push(href));
  }, [ouverte, router]);
  return (href: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    cible.current = href;
    fermer();
  };
}

/* ── Verrouillage du corps de la page ─────────────────────────────── */

let verrous = 0;
let restaurer: (() => void) | null = null;

/** Verrouille la page derrière un panneau (feuille, plein écran modal) ; chaque appel est rendu par `liberer()`. */
export function verrouillerLaPage() {
  verrous++;
  if (verrous > 1) return;
  const html = document.documentElement;
  const body = document.body;
  const scrollY = window.scrollY;
  const barre = window.innerWidth - html.clientWidth;
  const avant = { position: body.style.position, top: body.style.top, left: body.style.left, right: body.style.right, width: body.style.width, overflow: body.style.overflow, paddingRight: body.style.paddingRight, behavior: html.style.scrollBehavior };
  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  body.style.overflow = "hidden";
  if (barre > 0) body.style.paddingRight = `${barre}px`;
  restaurer = () => {
    body.style.position = avant.position;
    body.style.top = avant.top;
    body.style.left = avant.left;
    body.style.right = avant.right;
    body.style.width = avant.width;
    body.style.overflow = avant.overflow;
    body.style.paddingRight = avant.paddingRight;
    // Retour exact à la position d'avant, sans lissage.
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, scrollY);
    html.style.scrollBehavior = avant.behavior;
  };
}

export function liberer() {
  verrous = Math.max(0, verrous - 1);
  if (verrous === 0 && restaurer) {
    restaurer();
    restaurer = null;
  }
}

/* ── Isoler la feuille du dessus ──────────────────────────────────── */

const pile: HTMLElement[] = [];

/** La feuille du dessus seule répond : les autres enfants de `<body>` (la page, une feuille recouverte) sont `inert`. */
function isoler() {
  const dessus = pile.at(-1);
  for (const el of document.body.children) {
    if (!(el instanceof HTMLElement)) continue;
    if (dessus && el !== dessus) {
      if (el.inert) continue;
      el.inert = true;
      el.dataset.isolee = "";
    } else if (el.dataset.isolee !== undefined) {
      el.inert = false;
      delete el.dataset.isolee;
    }
  }
}

/* ── La feuille ───────────────────────────────────────────────────── */

export type ProprietesFeuille = {
  ouverte: boolean;
  onFermer: () => void;
  titre: string;
  sousTitre?: ReactNode;
  children: ReactNode;
  /** L'action de la feuille, toujours visible en bas. */
  pied?: ReactNode;
  libelleFermer?: string;
  /** Un en-tête qui ne défile pas, sous le titre (recherche, onglets). */
  entete?: ReactNode;
  /** Presque tout l'écran, quel que soit le contenu : une liste qui change de longueur sans que la feuille saute. */
  pleine?: boolean;
};

export function Feuille({ ouverte, onFermer, titre, sousTitre, children, pied, libelleFermer = "Fermer", entete, pleine = false }: ProprietesFeuille) {
  useRetourNavigateur(ouverte, onFermer);
  const racine = useRef<HTMLDivElement>(null);
  const defilement = useRef<HTMLDivElement>(null);
  const boite = useRef<HTMLDivElement>(null);
  const depart = useRef<{ x: number; y: number; actif: boolean } | null>(null);
  const [decalage, setDecalage] = useState(0);
  const [clavier, setClavier] = useState(0);
  const fermeture = useRef(onFermer);
  useEffect(() => {
    fermeture.current = onFermer;
  });

  useEffect(() => {
    const feuille = racine.current;
    if (!ouverte || !feuille) return;
    verrouillerLaPage();
    // Échap ferme la feuille du dessus, pas celle qu'elle recouvre.
    const surTouche = (e: KeyboardEvent) => {
      const feuilles = document.querySelectorAll("[data-feuille]");
      if (e.key === "Escape" && feuilles[feuilles.length - 1] === boite.current) fermeture.current();
    };
    window.addEventListener("keydown", surTouche);
    const rendreLeFocus = retenirLeFocus(document.activeElement as HTMLElement | null);
    boite.current?.focus({ preventScroll: true });
    pile.push(feuille);
    isoler();
    return () => {
      pile.splice(pile.indexOf(feuille), 1);
      isoler();
      window.removeEventListener("keydown", surTouche);
      liberer();
      rendreLeFocus();
    };
  }, [ouverte]);

  // Le clavier du téléphone recouvre le bas de la page sans la redimensionner : la feuille remonte d'autant (pas pendant un zoom à deux doigts).
  useEffect(() => {
    const vue = window.visualViewport;
    if (!ouverte || !vue) return;
    const suivre = () => {
      setClavier(vue.scale > 1.01 ? 0 : Math.max(0, Math.round(window.innerHeight - vue.height - vue.offsetTop)));
      // La feuille raccourcit après le toucher : la case où l'on écrit peut passer sous le bouton.
      requestAnimationFrame(() => {
        const champ = document.activeElement;
        if (champ && defilement.current?.contains(champ) && estChampDeSaisie(champ as HTMLElement)) champ.scrollIntoView({ block: "nearest" });
      });
    };
    vue.addEventListener("resize", suivre);
    vue.addEventListener("scroll", suivre);
    return () => {
      vue.removeEventListener("resize", suivre);
      vue.removeEventListener("scroll", suivre);
      setClavier(0);
    };
  }, [ouverte]);

  if (!ouverte || typeof document === "undefined") return null;

  return createPortal(
    <div ref={racine} className="fixed inset-0 z-[70] flex flex-col justify-end md:items-center md:justify-center md:p-6" style={clavier ? { bottom: clavier } : undefined}>
      <div aria-hidden onClick={onFermer} className="voile-feuille absolute inset-0 bg-encre/50" style={clavier ? { bottom: -clavier } : undefined} />
      <div
        ref={boite}
        role="dialog"
        aria-modal="true"
        aria-label={titre}
        data-feuille=""
        tabIndex={-1}
        className={cx("feuille relative flex max-h-[calc(100%-2.5rem)] w-full flex-col overflow-hidden overscroll-contain rounded-t-[var(--rayon-lg)] bg-fond text-encre outline-none md:max-h-full md:max-w-xl md:rounded-[var(--rayon-lg)]", pleine && "h-full")}
        style={{ transform: decalage ? `translateY(${decalage}px)` : undefined, transition: decalage ? "none" : "transform var(--duree-moyenne) var(--ease)" }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          depart.current = { x: t.clientX, y: t.clientY, actif: (defilement.current?.scrollTop ?? 0) <= 0 };
        }}
        onTouchMove={(e) => {
          const d = depart.current;
          if (!d?.actif) return;
          const t = e.touches[0];
          const dy = t.clientY - d.y;
          if (dy > 8 && dy > Math.abs(t.clientX - d.x) * 1.2) setDecalage(dy);
          else if (dy < 0) {
            d.actif = false;
            setDecalage(0);
          }
        }}
        onTouchEnd={() => {
          if (decalage > 110) onFermer();
          setDecalage(0);
          depart.current = null;
        }}
      >
        <span aria-hidden className="mx-auto mt-3 block h-1 w-10 shrink-0 rounded-full bg-sur-encre-2 md:hidden" />
        <div className="shrink-0 px-5 pt-3 pb-3 md:px-6 md:pt-6">
          <div className="flex items-start justify-between gap-4">
            <h2 className="titre-2 min-w-0 pt-2">{titre}</h2>
            <button type="button" onClick={onFermer} className={classesPuce()}>
              {libelleFermer}
            </button>
          </div>
          {sousTitre ? <div className="texte-2 mt-1.5">{sousTitre}</div> : null}
        </div>
        {entete ? <div className="shrink-0 px-5 pb-3 md:px-6">{entete}</div> : null}
        <div ref={defilement} className={cx("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 md:px-6", pied ? "pb-4" : "pb-[calc(1.5rem+env(safe-area-inset-bottom))]")}>
          {children}
        </div>
        {pied ? <div className={cx("flex shrink-0 flex-col gap-2 px-5 pt-3 md:px-6 md:pb-6", clavier ? "pb-3" : "pb-[calc(1.25rem+env(safe-area-inset-bottom))]")}>{pied}</div> : null}
      </div>
    </div>,
    document.body
  );
}
