"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FormulaireRappel } from "@/components/accueil/FormulaireRappel";
import { Lien } from "@/components/simulation/Lien";
import { estChampDeSaisie } from "@/components/simulation/saisie";
import { lienSimuler } from "@/lib/liens-simulateur";

/**
 * La barre du bas (site 4.0, lot 2), sous 768 px, sur toutes les pages sauf le simulateur, l'espace client et la
 * désinscription : « Être rappelé » et « Simuler ma cuisine ». Elle s'efface :
 *  - quand le bouton rouge de la page est à l'écran (`data-principal`) : un seul rouge à la fois ;
 *  - quand un formulaire ou un champ arrive à sa hauteur, et tant qu'on écrit dans la page (clavier ouvert).
 * Une feuille ouverte la recouvre : rien à faire. Le pied de page lui réserve sa place.
 * Lot 6 : sur une page qui ne parle pas de cuisine, son bouton rouge dit l'action de la page (la même qu'en haut).
 */
const ACTION = { href: lienSimuler({ projet: "cuisine", depuis: "barre" }), libelle: "Simuler ma cuisine" };
const ACTIONS_DES_PAGES: Readonly<Record<string, typeof ACTION>> = {
  "/prestations/salle-de-bain": { href: lienSimuler({ projet: "salle-de-bain", depuis: "barre" }), libelle: "Simuler ma pièce" },
  "/prestations/meubles": { href: lienSimuler({ projet: "meubles", depuis: "barre" }), libelle: "Simuler mes meubles" },
  "/prestations/vitrages": { href: "/contact", libelle: "Demander un devis" },
  "/pro": { href: "#devis-pro", libelle: "Demander un devis" },
};
const ACTIONS = "[data-principal]";
const CHAMPS = "form, input, select, textarea";
/** Le cinquième bas de l'écran : la barre (100 px environ) et un peu d'air. */
const HAUTEUR_DE_LA_BARRE = "-80% 0px 0px 0px";

export default function BarreDuBas() {
  const chemin = usePathname();
  // `null` : pas encore regardé (rendu serveur). La barre se montre, sauf si l'ouverture ou un formulaire a son bouton rouge.
  const [genee, setGenee] = useState<boolean | null>(null);
  const [saisie, setSaisie] = useState(false);

  useEffect(() => {
    const page = document.getElementById("main-content");
    if (!page) return;
    const visibles = new Set<Element>();
    const constater = (entrees: IntersectionObserverEntry[]) => {
      for (const e of entrees) {
        if (e.isIntersecting) visibles.add(e.target);
        else visibles.delete(e.target);
      }
      setGenee(visibles.size > 0);
    };
    const actions = new IntersectionObserver(constater);
    const champs = new IntersectionObserver(constater, { rootMargin: HAUTEUR_DE_LA_BARRE });
    const suivre = () => {
      actions.disconnect();
      champs.disconnect();
      visibles.clear();
      page.querySelectorAll(ACTIONS).forEach((el) => actions.observe(el));
      page.querySelectorAll(CHAMPS).forEach((el) => champs.observe(el));
      if (!page.querySelector(`${ACTIONS}, ${CHAMPS}`)) setGenee(false);
    };
    // Un formulaire peut arriver après la page (chargé au clic, au retour d'une réponse).
    let image = requestAnimationFrame(suivre);
    const contenu = new MutationObserver(() => {
      cancelAnimationFrame(image);
      image = requestAnimationFrame(suivre);
    });
    contenu.observe(page, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(image);
      contenu.disconnect();
      actions.disconnect();
      champs.disconnect();
    };
  }, [chemin]);

  useEffect(() => {
    // Un champ d'une feuille ne compte pas : à sa fermeture, « Être rappelé » doit pouvoir reprendre le focus.
    const relire = () => setSaisie(estChampDeSaisie(document.activeElement as HTMLElement | null) && !!document.getElementById("main-content")?.contains(document.activeElement));
    document.addEventListener("focusin", relire);
    document.addEventListener("focusout", relire);
    return () => {
      document.removeEventListener("focusin", relire);
      document.removeEventListener("focusout", relire);
    };
  }, []);

  const action = ACTIONS_DES_PAGES[chemin ?? ""] ?? ACTION;
  const place = genee || saisie ? "invisible translate-y-full" : genee === null ? "[body:has(main_:is(section:first-of-type,form)_[data-principal])_&]:invisible" : "";

  return (
    <section aria-label="Actions rapides" className={`fixed inset-x-0 bottom-0 z-40 border-t border-trait bg-fond px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-[translate,visibility] duration-[var(--duree-courte)] ease-[var(--ease)] md:hidden [@media(max-height:26rem)]:py-2 ${place}`}>
      <div className="flex gap-2.5">
        <FormulaireRappel depuis="barre" className="flex-1 px-2!" />
        <Lien href={action.href} className="flex-[1.5] px-2!">
          {action.libelle}
        </Lien>
      </div>
    </section>
  );
}
