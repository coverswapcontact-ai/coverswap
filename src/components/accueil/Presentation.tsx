import Link from "@/components/LienSite";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { TIROIRS, cheminFamille } from "@/lib/familles-matieres";
import { CATALOGUE } from "@/lib/catalogue";
import { choixFamilles } from "@/lib/matieres";
import { matiereCartel } from "@/lib/matieres-vedettes";
import { NB_REFERENCES } from "@/lib/offre";
import { urlVignette } from "@/lib/simulateur/adresses-crm";
import { PHRASE_PRESENTATION } from "./sections";

/**
 * « Qui on est, ce qu'on pose, où » : juste sous l'ouverture, avant toute invitation à simuler. Une phrase pour situer
 * l'entreprise, puis le catalogue par famille, en vrais échantillons, chacun vers sa page : les matières se voient sans
 * ouvrir le menu. La suite du bandeau est toujours entamée à droite ; dès 768 px, tout tient sur une ligne. Composant serveur.
 */
/** Une référence par famille, dans l'ordre du bandeau : toujours une matière encore au catalogue (testé). */
export const FAMILLES_PRESENTATION: readonly { famille: string; ref: string }[] = [
  { famille: "bois", ref: "NF27" },
  { famille: "pierre", ref: "NE31" },
  { famille: "couleur", ref: "RM20" },
  { famille: "beton", ref: "NE24" },
  { famille: "metal", ref: "Q1" },
  { famille: "textile", ref: "NG07" },
  { famille: "liege-vegetal", ref: "WI01" },
];

const NOMBRES = new Map(choixFamilles(CATALOGUE).map((f) => [f.id, f.nombre]));

export function Presentation() {
  return (
    <Section
      id="presentation"
      large
      titre="Tout Cover Styl', posé chez vous."
      intro={PHRASE_PRESENTATION}
    >
      <ul className="relative -mx-5 flex snap-x scroll-px-5 gap-2.5 overflow-x-auto overscroll-x-contain px-5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-7 md:gap-4 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        {FAMILLES_PRESENTATION.map(({ famille, ref }) => (
          <li key={famille} className="w-[29%] shrink-0 snap-start md:w-auto">
            <Link href={cheminFamille(famille)} className="group block">
              <span className="block aspect-square overflow-hidden rounded-[var(--rayon-md)]" style={{ backgroundColor: matiereCartel(ref)?.hex }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- vignette servie et mise en cache par le CRM */}
                <img src={urlVignette(ref)} alt="" width={320} height={320} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              </span>
              <span className="mt-2 block text-[15px] leading-snug font-semibold text-encre group-hover:underline">{TIROIRS[famille]}</span>
              <span className="block text-[14px] text-encre-2">{NOMBRES.get(famille)} références</span>
            </Link>
          </li>
        ))}
      </ul>
      <Lien href="/matieres" variante="clair" className="mt-5 max-md:w-full md:mt-8">
        Voir toutes les matières ({NB_REFERENCES})
      </Lien>
    </Section>
  );
}
