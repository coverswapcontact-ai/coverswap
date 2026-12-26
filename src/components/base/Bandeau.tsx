"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { classesPuce } from "./Puce";

/**
 * Le bandeau qu'on fait défiler au doigt : une suite de photos ou d'avant / après sur une ligne, bord à bord sur
 * téléphone, la suivante toujours entamée pour qu'on devine la suite. Dès 768 px, « Précédent » et « Suivant » dessous
 * (la souris n'a pas de geste pour cela), éteints au bout, absents si tout est déjà à l'écran. Le navigateur fait le
 * défilement (`scroll-snap`) : rien ne bouge tout seul. Au clavier, la tabulation amène chaque vue à l'écran.
 * `relative` : ce qui est posé en absolu dans une vue (textes pour lecteurs d'écran) défile avec elle, sans élargir la page.
 * `largeur` : la largeur d'une vue. Le parent est une `Section` (gouttière de 20 px, 24 px dès 768 px).
 */
export function Bandeau({ nom, children, largeur = "w-[86%] md:w-[calc(50%-12px)] lg:w-[calc(42%-12px)]", className }: { /** Ce que montre le bandeau, pour les lecteurs d'écran. */ nom: string; children: ReactNode; largeur?: string; className?: string }) {
  const piste = useRef<HTMLUListElement>(null);
  const [bouts, setBouts] = useState({ debut: true, fin: false });

  useEffect(() => {
    const el = piste.current;
    if (!el) return;
    const relire = () => setBouts({ debut: el.scrollLeft < 8, fin: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 });
    el.addEventListener("scroll", relire, { passive: true });
    // Après la mise en page, pas à l'événement `resize` : les largeurs de la nouvelle taille y sont déjà. Mesure aussi au départ.
    const taille = new ResizeObserver(relire);
    taille.observe(el);
    return () => {
      el.removeEventListener("scroll", relire);
      taille.disconnect();
    };
  }, []);

  const avancer = (sens: 1 | -1) => {
    const el = piste.current;
    const vue = el?.firstElementChild;
    if (!el || !vue) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: sens * (vue.getBoundingClientRect().width + 16), behavior: calme ? "auto" : "smooth" });
  };

  return (
    <div role="group" aria-label={nom} className={className}>
      <ul ref={piste} className="relative -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overscroll-x-contain px-5 [scrollbar-width:none] md:-mx-6 md:scroll-px-6 md:gap-6 md:px-6 [&::-webkit-scrollbar]:hidden">
        {Children.map(children, (vue) => (vue ? <li className={`${largeur} shrink-0 snap-start`}>{vue}</li> : null))}
      </ul>
      <div className={`mt-6 hidden gap-2 ${bouts.debut && bouts.fin ? "" : "md:flex"}`}>
        <button type="button" disabled={bouts.debut} onClick={() => avancer(-1)} className={`${classesPuce()} disabled:cursor-default disabled:bg-transparent disabled:text-encre-2`}>
          Précédent
        </button>
        <button type="button" disabled={bouts.fin} onClick={() => avancer(1)} className={`${classesPuce()} disabled:cursor-default disabled:bg-transparent disabled:text-encre-2`}>
          Suivant
        </button>
      </div>
    </div>
  );
}
