import { ETAPES_ATTENTE, etapesCochees, texteAttente } from "@/lib/simulateur/reprise";

/**
 * L'attente d'une simulation dans l'espace client (mission 15, partie 1) : la photo en grand, assombrie, une lueur
 * lente qui la parcourt ; les films choisis ; trois étapes nommées, cochées d'après l'étape du travail ; un temps
 * indicatif en mots ; où revenir si l'on quitte la page. Le site a sa propre attente (`EcranGeneration`), et l'échec
 * se dit ailleurs dans l'espace. Aucun appel réseau ici, aucun état.
 */

export type FilmChoisi = { zone: string; libelle: string; nom: string; image: string | null };

type Props = {
  photo: string | null;
  films: FilmChoisi[];
  statut: "EN_ATTENTE" | "EN_COURS";
  etape: string | null;
  attenteEstimeeS: number;
  horsLigne: boolean;
  /** « Vous pouvez quitter » : où retrouver la simulation. */
  phraseQuitter: string;
};

export default function EcranAttente({ photo, films, statut, etape, attenteEstimeeS, horsLigne, phraseQuitter }: Props) {
  const cochees = etapesCochees(etape, statut);
  return (
    <section aria-labelledby="attente-titre" className="sur-surface overflow-hidden rounded-[var(--rayon-md)] bg-fond-2 text-encre">
      {/* La photo en grand, assombrie, parcourue par une lueur lente (coupée si l'utilisateur préfère moins de mouvement). */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-encre sm:aspect-[3/2]">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- photo du visiteur en mémoire locale (data URL)
          <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ filter: "brightness(0.6)" }} />
        ) : null}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-1/2 animate-[lueur-attente_5.5s_ease-in-out_infinite] motion-reduce:hidden" style={{ background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%)" }} />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end gap-2 p-3">
          {films.map((f) => (
            <span key={`${f.zone}-${f.nom}`} className="flex items-center gap-2 rounded-full bg-fond/95 py-1 pr-3 pl-1 text-[12.5px] text-encre">
              {f.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- vignette servie par le CRM
                <img src={f.image} alt="" className="h-7 w-7 rounded-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
              ) : (
                <span className="h-7 w-7 rounded-full bg-trait" />
              )}
              <span className="max-w-[9rem] truncate">
                <span className="text-encre-2">{f.libelle} · </span>
                {f.nom}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        <div>
          <h2 id="attente-titre" className="titre-3">
            Votre simulation se prépare
          </h2>
          <p className="mt-1 text-[15px] font-medium text-encre">{texteAttente(attenteEstimeeS)}</p>
          <p role="status" aria-live="polite" className="mt-1 min-h-[20px] text-[14px] text-encre-2">
            {horsLigne ? "Connexion interrompue : nous réessayons. La simulation continue de son côté." : statut === "EN_ATTENTE" ? "En file d'attente…" : "Génération en cours…"}
          </p>
        </div>
        <ol className="space-y-3">
          {ETAPES_ATTENTE.map((e, i) => {
            const faite = cochees[i];
            const courante = !faite && (i === 0 || cochees[i - 1]);
            return (
              <li key={e.cle} className="flex gap-3">
                <span aria-hidden className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[12px] ${faite ? "border-encre bg-encre text-blanc" : courante ? "border-encre text-encre" : "border-trait text-encre-2"}`}>
                  {faite ? "✓" : i + 1}
                </span>
                <div>
                  <p className={`text-[15px] font-medium ${faite || courante ? "text-encre" : "text-encre-2"}`}>
                    {e.titre}
                    <span className="sr-only">{faite ? " : fait" : courante ? " : en cours" : " : à venir"}</span>
                  </p>
                  <p className="text-[13.5px] leading-snug text-encre-2">{e.phrase}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="rounded-[var(--rayon-sm)] bg-fond px-3.5 py-3 text-[15px] leading-relaxed text-encre">{phraseQuitter}</p>
      </div>
    </section>
  );
}
