"use client";

import { useState } from "react";
import { classesPuce } from "@/components/base/Puce";
import Link from "@/components/LienSite";
import { Feuille, useLiensDeFeuille } from "@/components/simulation/Feuille";
import { Lien } from "@/components/simulation/Lien";
import { ENTREES_MENU, LIEN_CONTACT, LIEN_SIMULER } from "@/lib/navigation";

/**
 * Le menu du téléphone et de la tablette (site 4.0, lot 2) : la pilule « Menu » ouvre une feuille avec les cinq entrées
 * et le contact, une par ligne (l'espace client est au pied de page), et, en bas, « Simuler ma cuisine »
 * (`depuis=entete`). Masqué à partir de 1 024 px : l'en-tête montre alors les entrées. Un lien ferme la feuille puis
 * navigue (`useLiensDeFeuille`) : sans cela, le retour d'historique de la feuille annulerait la navigation.
 */
const ENTREES = [...ENTREES_MENU, LIEN_CONTACT];
const LIEN = "flex min-h-[56px] items-center border-b border-trait text-[19px] font-semibold text-encre";

export default function MenuMobile() {
  const [ouvert, setOuvert] = useState(false);
  const fermer = () => setOuvert(false);
  const aller = useLiensDeFeuille(ouvert, fermer);
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-expanded={ouvert} onClick={() => setOuvert(true)} className={`${classesPuce()} max-sm:px-3.5! lg:hidden`}>
        Menu
      </button>
      <Feuille
        ouverte={ouvert}
        onFermer={fermer}
        titre="Menu"
        pied={
          <Lien href={LIEN_SIMULER.href} onClick={aller(LIEN_SIMULER.href)} plein>
            {LIEN_SIMULER.libelle}
          </Lien>
        }
      >
        <nav aria-label="Menu principal">
          <ul className="border-t border-trait">
            {ENTREES.map((entree) => (
              <li key={entree.href}>
                <Link href={entree.href} onClick={aller(entree.href)} className={LIEN}>
                  {entree.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Feuille>
    </>
  );
}
