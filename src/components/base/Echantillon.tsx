import Link from "@/components/LienSite";
import type { MatiereCartel } from "@/lib/cartel";
import { urlVignette } from "@/lib/simulateur/adresses-crm";
import { Cartel } from "./Cartel";

/**
 * Un échantillon : la VRAIE vignette du catalogue (320 px, servie par le CRM, `/api/site/echantillons/<REF>?l=320`),
 * carrée, coins de 14 px, posée sur la couleur de la matière tant qu'elle charge ; dessous, son nom. Place réservée,
 * chargement différé sauf `priorite`. Un contour très pâle garde visible une matière blanche sur la page blanche.
 *
 * `href` : tout l'échantillon devient un lien, nommé par son propre texte (la vignette est décorative, `alt=""`).
 * `choisie` : le contour noir détaché d'une teinte retenue (le simulateur, une liste). Composant serveur.
 *
 * Lot D2 : la vignette seule (`VignetteEchantillon`) sert aussi au présentoir de /matieres, où l'échantillon est un
 * bouton (la matière en grand) ; une vignette qui ne répond pas laisse voir la couleur de la matière
 * (`VignettesManquantes`, dans le gabarit).
 */
export function VignetteEchantillon({ matiere, priorite = false, choisie = false, className }: { matiere: Pick<MatiereCartel, "id" | "hex">; priorite?: boolean; choisie?: boolean; className?: string }) {
  return (
    <span
      className={["relative block aspect-square overflow-hidden rounded-[var(--rayon-sm)] bg-fond-2 after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-encre/10 after:ring-inset", choisie ? "outline-3 outline-offset-3 outline-encre" : null, className].filter(Boolean).join(" ")}
      style={matiere.hex ? { backgroundColor: matiere.hex } : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- vignette servie et mise en cache par le CRM */}
      <img src={urlVignette(matiere.id)} alt="" width={320} height={320} loading={priorite ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" className="block h-full w-full object-cover" />
    </span>
  );
}

export function Echantillon({ matiere, href, priorite = false, className }: { matiere: MatiereCartel; href?: string; priorite?: boolean; className?: string }) {
  const figure = (
    <figure className={["m-0 flex flex-col gap-2.5", href ? null : className].filter(Boolean).join(" ")}>
      <VignetteEchantillon matiere={matiere} priorite={priorite} />
      <figcaption>
        <Cartel matiere={matiere} />
      </figcaption>
    </figure>
  );
  if (!href) return figure;
  return (
    <Link href={href} className={["block rounded-[var(--rayon-sm)]", className].filter(Boolean).join(" ")}>
      {figure}
    </Link>
  );
}
