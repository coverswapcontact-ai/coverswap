import Link from "@/components/LienSite";
import { Logo } from "@/components/Logo";
import { classesPuce } from "@/components/base/Puce";
import { ENTREPRISE } from "@/lib/entreprise";
import { ENTREES_MENU, LIEN_SIMULER } from "@/lib/navigation";
import MenuMobile from "./MenuMobile";

/**
 * L'en-tête du site (site 4.0, lot 2) : un seul composant, deux rendus.
 *  - le site : le lien d'évitement « Aller au contenu » (visible au clavier seulement, premier arrêt de la page) ; le
 *    logo ; « Appeler » (lien `tel:`) et « Menu », deux pilules grises de 44 px. À partir de 1 024 px, les entrées
 *    remplacent « Menu » ; à partir de 1 280 px, le numéro s'écrit en entier. Rien de rouge ici hors du logo : le seul
 *    rouge de l'écran est celui de la page ou de la barre du bas (`BarreDuBas`). Collé en haut (`sticky`), 60 px ; sur
 *    l'accueil du téléphone, il est posé sur la photo et défile avec elle (`entete-site`, globals.css) ;
 *  - `compact` (le simulateur) : le logo et « Accueil », dans le flux.
 * Composant serveur : seul le menu du téléphone est client.
 */

/** Le lien du logo : son nom accessible est le texte visible « CoverSwap » (pas d'aria-label divergent). */
function LienLogo() {
  return (
    <Link href="/" className="inline-flex min-h-[44px] shrink-0 items-center rounded-[var(--rayon-sm)]">
      <Logo />
    </Link>
  );
}

/** Une entrée du menu : à l'encre, soulignée au survol, cible de 44 px. */
const ENTREE_MENU = "inline-flex min-h-[44px] items-center rounded-[var(--rayon-sm)] px-3 text-[16px] font-semibold whitespace-nowrap text-encre underline-offset-[6px] transition-colors duration-[var(--duree-courte)] hover:underline";

export default function EnteteSite({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <header className="pt-[calc(0.75rem+env(safe-area-inset-top))]">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-5">
          <LienLogo />
          <Link href="/" className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rayon-sm)] px-2 text-[14.5px] font-medium text-encre-2 transition-colors duration-[var(--duree-courte)] hover:text-encre">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m15 18-6-6 6-6" />
            </svg>
            Accueil
          </Link>
        </div>
      </header>
    );
  }

  return (
    <>
      <a href="#main-content" className="fixed top-[calc(0.75rem+env(safe-area-inset-top))] left-3 z-[60] inline-flex min-h-[44px] -translate-y-[200%] items-center rounded-[var(--rayon-sm)] bg-encre px-4 text-[15px] font-medium text-blanc focus:translate-y-0">
        Aller au contenu
      </a>
      <header className="entete-site sticky top-0 z-50 border-b border-trait bg-fond px-5 md:px-6">
        <div className="mx-auto flex h-[60px] w-full max-w-6xl items-center justify-between gap-2">
          <LienLogo />
          <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-4">
            <nav aria-label="Menu principal" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                <li>
                  <Link href={LIEN_SIMULER.href} className={ENTREE_MENU}>
                    Simulateur
                  </Link>
                </li>
                {ENTREES_MENU.map((entree) => (
                  <li key={entree.href}>
                    <Link href={entree.href} className={ENTREE_MENU}>
                      {entree.libelle}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <a href={`tel:${ENTREPRISE.telephoneInternational}`} aria-label={`Appeler CoverSwap au ${ENTREPRISE.telephone}`} className={`${classesPuce()} max-sm:px-3.5!`}>
              <span className="xl:hidden">Appeler</span>
              <span className="hidden xl:inline">{ENTREPRISE.telephone}</span>
            </a>
            <MenuMobile />
          </div>
        </div>
      </header>
    </>
  );
}
