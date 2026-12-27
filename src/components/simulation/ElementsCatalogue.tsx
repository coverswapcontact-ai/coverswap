import Link from "@/components/LienSite";
import { CLASSES_CHAMP } from "@/components/base/Champ";
import { VignetteEchantillon } from "@/components/base/Echantillon";
import { classesPuce, Puce } from "@/components/base/Puce";
import { IconeCoeur, IconeLoupe } from "@/components/espace/Illustrations";
import { ligneCartel } from "@/lib/cartel";
import { cheminFamille } from "@/lib/familles-matieres";
import type { Matiere } from "@/lib/matieres";
import { CLARTES, FAMILLES_TEINTES, TITRE_CHOISIES, type Clarte } from "@/lib/simulateur/teintes-proposees";
import { Bouton } from "./Bouton";
import { cx } from "./Feuille";
import { GRILLE_TEINTES } from "./Squelette";

/**
 * Choisir une teinte, les mêmes pièces partout (site 4.0, lots 4 et 5) : la recherche, les familles, clair / moyen / foncé,
 * les grands carrés. Assemblées par « Tout voir » dans le simulateur (`FeuilleTeintes`) et par les pages Matières
 * (`app/matieres/_components/Matieres`) ; l'espace client (`FeuilleCatalogue`) n'en prend que le champ et le cœur.
 * Aucun état ici : chaque écran garde le sien.
 */

/** Le champ de recherche (17 px : pas de zoom automatique sur iPhone), la loupe à gauche ; la marge de droite est ajoutée par l'écran. */
export const CHAMP_RECHERCHE = `${CLASSES_CHAMP} pl-11`;

/** Une rangée de puces d'un bord à l'autre du téléphone : elle défile au doigt, l'anneau de focus du bout n'est pas rogné. */
const RANGEE_PUCES = "relative -mx-5 flex gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] md:-mx-6 md:px-6 [&::-webkit-scrollbar]:hidden";

/** Le cœur d'une tuile (cible de 44 px, pastille blanche de 32 px), posé en haut à droite de la vignette. */
export function BoutonFavori({ nom, favori, onBasculer, className }: { nom: string; favori: boolean; onBasculer: () => void; className?: string }) {
  return (
    <button type="button" aria-pressed={favori} aria-label={favori ? `Retirer ${nom} de mes favoris` : `Ajouter ${nom} à mes favoris`} onClick={onBasculer} className={cx("absolute top-0 right-0 flex h-11 w-11 items-center justify-center rounded-full", favori ? "text-encre" : "text-encre-2", className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90">
        <IconeCoeur taille={18} plein={favori} />
      </span>
    </button>
  );
}

/** La recherche par nom ou référence. « Entrée » range le clavier du téléphone ; « Effacer » disparaît avec la saisie, le focus revient dans le champ. */
export function RechercheTeinte({ valeur, onSaisir, className }: { valeur: string; onSaisir: (valeur: string) => void; className?: string }) {
  return (
    <div className="relative">
      <span aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-encre-2">
        <IconeLoupe />
      </span>
      {/* type="text" : un champ « search » ajouterait la croix du navigateur à côté de « Effacer ». */}
      <input
        type="text"
        role="searchbox"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-label="Chercher une teinte, par nom ou référence"
        placeholder="Chercher : chêne, marbre, vert…"
        value={valeur}
        onChange={(e) => onSaisir(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        className={cx(CHAMP_RECHERCHE, "pr-12", className)}
      />
      {valeur ? (
        <button
          type="button"
          aria-label="Effacer la recherche"
          onClick={(e) => {
            onSaisir("");
            e.currentTarget.parentElement?.querySelector("input")?.focus();
          }}
          className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-encre-2 transition-colors duration-[var(--duree-courte)] hover:text-encre"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}

/** La puce ouverte reste visible dans sa rangée (« Paillettes » est la dernière). Fonction stable : appelée au changement de puce, pas à chaque rendu. */
function amenerDansLaRangee(puce: HTMLElement | null) {
  const rangee = puce?.parentElement;
  if (!puce || !rangee) return;
  const { offsetLeft: debut, offsetWidth: largeur } = puce;
  if (debut < rangee.scrollLeft || debut + largeur > rangee.scrollLeft + rangee.clientWidth) rangee.scrollLeft = debut - (rangee.clientWidth - largeur) / 2;
}

/** Les familles en puces. `onOuvrir` : elles filtrent la liste ; sans lui, ce sont des liens vers les pages de famille (« Favoris » n'en a pas : ne pas le demander alors). « Favoris » : s'il y en a, ou s'ils sont ouverts. */
export function PucesFamilles({ ouverte, favoris = false, onOuvrir }: { ouverte: string; favoris?: boolean; onOuvrir?: (famille: string) => void }) {
  const familles = [{ id: "tout", libelle: "Tout" }, ...(favoris || ouverte === "favoris" ? [{ id: "favoris", libelle: "Favoris" }] : []), ...FAMILLES_TEINTES];
  if (!onOuvrir) {
    return (
      <nav aria-label="Familles de teintes" className={RANGEE_PUCES}>
        {familles.map((f) => (
          <Link key={f.id} ref={f.id === ouverte ? amenerDansLaRangee : undefined} href={f.id === "tout" ? "/matieres" : cheminFamille(f.id)} aria-current={f.id === ouverte ? "page" : undefined} className={classesPuce(f.id === ouverte)}>
            {f.libelle}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <div role="group" aria-label="Familles de teintes" className={RANGEE_PUCES}>
      {familles.map((f) => (
        <Puce key={f.id} ref={f.id === ouverte ? amenerDansLaRangee : undefined} choisie={f.id === ouverte} onClick={() => onOuvrir(f.id)}>
          {f.libelle}
        </Puce>
      ))}
    </div>
  );
}

/** Clair, moyen ou foncé : un second réglage, cerclé et non plein pour ne pas se confondre avec les familles. Retoucher le même l'enlève. */
export function ChoixClarte({ clarte, onChoisir, className }: { clarte: Clarte | null; onChoisir: (clarte: Clarte | null) => void; className?: string }) {
  return (
    <div role="group" aria-label="Clair, moyen ou foncé" className={cx("flex gap-2", className)}>
      {CLARTES.map((c) => (
        <button key={c.id} type="button" aria-pressed={c.id === clarte} onClick={() => onChoisir(c.id === clarte ? null : c.id)} className={cx("min-h-[44px] flex-1 rounded-full border-2 bg-fond px-5 text-[15px] font-semibold text-encre transition-colors duration-[var(--duree-courte)]", c.id === clarte ? "border-encre" : "border-trait hover:border-encre-2")}>
          {c.libelle}
        </button>
      ))}
    </div>
  );
}

/** Les carrés dont la vignette part tout de suite : le premier écran, au téléphone comme sur ordinateur. */
const PREMIERS_CARRES = 4;

type ProprietesListe = {
  choisies: readonly Matiere[];
  autres: readonly Matiere[];
  /** Les teintes pas encore montrées (« Voir plus de teintes »). */
  reste: number;
  onVoirPlus: () => void;
  /** Toucher un carré ; l'élément touché reprendra le focus si une vue s'ouvre par-dessus. */
  onToucher: (matiere: Matiere, carre: HTMLElement) => void;
  /** La teinte retenue (le simulateur). Absente : un carré n'est pas un choix, il ouvre la matière en grand. */
  retenue?: string | null;
  favoris: readonly string[];
  onFavori: (ref: string) => void;
  /** `h2` directement sous le titre d'une page, `h3` dans une feuille. */
  titres?: "h2" | "h3";
  /** Les colonnes au-delà du téléphone ; deux par ligne à défaut. */
  colonnes?: string;
  /** La marge de défilement des carrés, sous une barre collée. */
  decalage?: string;
};

/** Les grands carrés, deux par ligne : le vrai échantillon, son nom, sa famille et sa référence ; nos choix d'abord. */
export function ListeTeintes({ choisies: nosChoix, autres: lesAutres, reste, onVoirPlus, onToucher, retenue, favoris, onFavori, titres: Titre = "h3", colonnes, decalage }: ProprietesListe) {
  // Un filtre peut laisser un nombre impair de nos choix : plutôt qu'un carré seul sur sa ligne, ils ouvrent la liste.
  const [choisies, autres] = nosChoix.length % 2 ? [[], [...nosChoix, ...lesAutres]] : [nosChoix, lesAutres];
  const grille = (liste: readonly Matiere[], etiquette: string, rangDepart: number) => (
    <ul aria-label={etiquette} className={cx(GRILLE_TEINTES, colonnes)}>
      {liste.map((m, i) => {
        const active = m.id === retenue;
        return (
          <li key={m.id} className="relative">
            <button type="button" aria-pressed={retenue === undefined ? undefined : active} aria-haspopup={retenue === undefined ? "dialog" : undefined} onClick={(e) => onToucher(m, e.currentTarget)} className={cx("block w-full rounded-[var(--rayon-md)] text-left", decalage)}>
              <VignetteEchantillon matiere={m} priorite={rangDepart + i < PREMIERS_CARRES} choisie={active} className="[--rayon-sm:var(--rayon-md)]" />
              <span className="mt-2.5 block text-[16px] leading-tight font-semibold text-encre">{m.nom}</span>
              <span className="mt-0.5 block text-[14px] text-encre-2">
                <span className="sr-only"> · </span>
                {ligneCartel(m)}
              </span>
            </button>
            <BoutonFavori nom={m.nom} favori={favoris.includes(m.id)} onBasculer={() => onFavori(m.id)} className={decalage} />
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {choisies.length > 0 ? (
        <>
          <Titre className="intertitre mb-3">{TITRE_CHOISIES}</Titre>
          {grille(choisies, TITRE_CHOISIES, 0)}
        </>
      ) : null}
      {autres.length > 0 ? (
        <>
          {choisies.length > 0 ? <Titre className="intertitre mt-7 mb-3">Toutes les autres</Titre> : null}
          {grille(autres, choisies.length > 0 ? "Les autres teintes" : "Les teintes", choisies.length)}
        </>
      ) : null}
      {reste > 0 ? (
        <div className="mx-auto mt-7 sm:max-w-sm">
          <Bouton plein variante="clair" onClick={onVoirPlus}>
            {`Voir plus de teintes (${reste})`}
          </Bouton>
        </div>
      ) : null}
    </>
  );
}
