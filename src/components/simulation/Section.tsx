import { useId, type ReactNode } from "react";

/**
 * Une section du site : une seule idée. Toutes ont le même bord gauche, celui du logo ;
 * `large` occupe toute la largeur, sinon la colonne de lecture (`max-w-3xl`). Gouttière de 20 px (24 px dès 768 px),
 * l'espace `--espace-5` en haut et en bas. Le titre est un h2, l'intro une phrase ou deux ; rien au-dessus du titre.
 * Toutes les sections sont blanches : c'est l'espace qui les sépare, pas un changement de fond ni un trait. Un seul
 * autre ton, `encre`, pour le dernier appel d'une page (ses boutons prennent la variante `sur-encre`).
 * `differee` pose `sous-la-ligne` (`content-visibility: auto`) : une section sous la ligne de flottaison, sans élément fixe
 * ni collant (les feuilles et le plein écran passent par un portail). Composant serveur.
 */
export type ProprietesSection = {
  id?: string;
  titre?: ReactNode;
  intro?: ReactNode;
  large?: boolean;
  ton?: "encre";
  /** Sous la ligne de flottaison : rendue à l'approche (`content-visibility: auto`). */
  differee?: boolean;
  className?: string;
  children?: ReactNode;
};

export function Section({ id, titre, intro, large = false, ton, differee = false, className, children }: ProprietesSection) {
  const idTitre = useId();
  const encre = ton === "encre";
  return (
    <section id={id} aria-labelledby={titre ? idTitre : undefined} className={`${encre ? "ton-encre bg-encre text-fond " : ""}px-5 py-[var(--espace-5)] md:px-6${differee ? " sous-la-ligne" : ""}${className ? ` ${className}` : ""}`}>
      <div className="mx-auto w-full max-w-6xl">
        <div className={large ? undefined : "max-w-3xl"}>
          {titre || intro ? (
            <div className={`max-w-3xl${children ? " mb-6 md:mb-10" : ""}`}>
              {titre ? (
                <h2 id={idTitre} className={`titre-2 ${encre ? "text-fond" : "text-encre"}`}>
                  {titre}
                </h2>
              ) : null}
              {intro ? <p className="texte-2 mt-2 max-w-2xl md:mt-3">{intro}</p> : null}
            </div>
          ) : null}
          {children}
        </div>
      </div>
    </section>
  );
}
