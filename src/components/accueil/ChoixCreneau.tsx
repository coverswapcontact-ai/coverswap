import { Puce } from "@/components/base/Puce";
import type { ChoixRappel, JourRappel, OptionRappel } from "@/lib/rappel";

/**
 * Le moment du rappel, en puces à la largeur de leur texte : elles passent à la ligne plutôt que de déborder. Les moments
 * rapides d'abord ; « Choisir un autre moment » ouvre dessous le jour, puis matin, midi ou fin de journée, le premier
 * possible déjà choisi. Au téléphone, la place des puces est gardée tant que les créneaux ne sont pas calculés.
 */
type Props = { options: readonly Pick<OptionRappel, "code" | "libelle">[]; jours?: readonly JourRappel[]; choisi: ChoixRappel; onChoisir: (creneau: ChoixRappel) => void };

export function ChoixCreneau({ options, jours = [], choisi, onChoisir }: Props) {
  const jour = jours.find((j) => j.moments.some((m) => m.code === choisi));
  /** Changer de jour garde le moment, s'il est encore possible ce jour-là. */
  const choisirJour = (j: JourRappel) => {
    const libelle = jour?.moments.find((m) => m.code === choisi)?.libelle;
    onChoisir((j.moments.find((m) => m.libelle === libelle) ?? j.moments[0]).code);
  };
  /** Le choix s'ouvre sous les puces, parfois sous le bouton de la feuille ou la barre du bas : on l'amène à l'écran. */
  const ouvrir = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (jour) return;
    choisirJour(jours[0]);
    const puces = e.currentTarget.parentElement;
    requestAnimationFrame(() => puces?.nextElementSibling?.scrollIntoView({ block: "nearest" }));
  };
  return (
    <>
      <div role="group" aria-label="Quand vous appeler ?" className="flex min-h-[148px] flex-wrap content-start gap-2 min-[375px]:min-h-[96px] sm:min-h-[44px]">
        {options.map((o) => (
          <Puce key={o.code} choisie={choisi === o.code} onClick={() => onChoisir(o.code)}>
            {o.libelle}
          </Puce>
        ))}
        {jours.length > 0 ? (
          <Puce choisie={!!jour} onClick={ouvrir}>
            Choisir un autre moment
          </Puce>
        ) : null}
      </div>
      {jour ? (
        <div className="scroll-mb-24 space-y-2.5 py-3">
          <p className="intertitre text-encre">Quel jour ?</p>
          <div role="group" aria-label="Quel jour ?" className="flex flex-wrap gap-2">
            {jours.map((j) => (
              <Puce key={j.jour} choisie={j === jour} onClick={() => choisirJour(j)}>
                {j.libelle}
              </Puce>
            ))}
          </div>
          <p className="intertitre pt-1 text-encre">À quel moment ?</p>
          <div role="group" aria-label="À quel moment ?" className="flex flex-wrap gap-2">
            {jour.moments.map((m) => (
              <Puce key={m.code} choisie={m.code === choisi} onClick={() => onChoisir(m.code)}>
                {m.libelle}
              </Puce>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
