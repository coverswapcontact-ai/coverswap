import { ORDRE_AVIS, formaterMoisAvis, formaterNote, type AvisGoogle as Avis, type BlocAvis } from "@/lib/avis-google";

/**
 * La note Google : note sur 5, nombre d'avis EXACTS, trois extraits au plus, leur mois. Rendue seulement si le CRM a lu
 * une note ET un nombre chez Google (`blocAvis`) ; sinon elle n'existe pas, aucun chiffre n'est écrit à la main.
 * Attribution exigée par les règles de la Places API : chaque extrait crédite son auteur (avatar, nom tel que Google le
 * donne, en lien vers son profil) et mène à l'avis sur Google Maps ; dessous, l'ordre des avis et la mention « Google
 * Maps » (Roboto ou la sans-serif du système, 400, 14 px, le gris imposé, sur une ligne : jetons `font-google`,
 * `text-google`). Liens externes : nouvel onglet, `noopener noreferrer`. Composant serveur.
 */
const LIEN_EXTERNE = { target: "_blank", rel: "noopener noreferrer" } as const;

function ExtraitAvis({ a }: { a: Avis }) {
  const details = [a.note !== null ? `${a.note} sur 5` : null, a.date ? formaterMoisAvis(a.date) : null].filter(Boolean).join(" · ");
  return (
    <figure className="flex h-full flex-col rounded-[var(--rayon-md)] bg-fond-2 p-5 md:p-6">
      <blockquote className="texte text-encre">« {a.texte} »</blockquote>
      <figcaption className="mt-auto flex items-center gap-3 pt-4 text-[13.5px] text-encre-2">
        {a.photoAuteur ? (
          // eslint-disable-next-line @next/next/no-img-element -- avatar servi par Google (attribution exigée), pas d'optimiseur
          <img src={a.photoAuteur} alt="" width={32} height={32} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-8 w-8 shrink-0 rounded-full bg-trait object-cover" />
        ) : null}
        <span>
          {a.lienAuteur ? (
            <a href={a.lienAuteur} {...LIEN_EXTERNE} className="font-medium text-encre underline underline-offset-4">
              {a.auteur}
            </a>
          ) : (
            <span className="font-medium text-encre">{a.auteur}</span>
          )}
          {details ? ` · ${details}` : null}
          {a.lienAvis ? (
            <>
              {" · "}
              <a href={a.lienAvis} {...LIEN_EXTERNE} aria-label={`Voir l'avis de ${a.auteur} sur Google Maps`} className="underline underline-offset-4">
                Voir l&apos;avis
              </a>
            </>
          ) : null}
        </span>
      </figcaption>
    </figure>
  );
}

export function AvisGoogle({ avis }: { avis: BlocAvis }) {
  return (
    <div className="mt-14 md:mt-16">
      <h3 className="titre-2 text-encre">{`${formaterNote(avis.note)} sur 5 sur Google`}</h3>
      <p className="texte-2 mt-3">{`D'après ${avis.nombre.toLocaleString("fr-FR")} avis Google.`}</p>
      {avis.avis.length > 0 ? (
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {avis.avis.map((a, i) => (
            <li key={`${a.auteur}-${i}`}>
              <ExtraitAvis a={a} />
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        {avis.avis.length > 0 ? <span className="text-[13.5px] text-encre-2">{ORDRE_AVIS}</span> : null}
        <span className="font-google text-[14px] font-normal whitespace-nowrap text-google">Google Maps</span>
      </p>
    </div>
  );
}
