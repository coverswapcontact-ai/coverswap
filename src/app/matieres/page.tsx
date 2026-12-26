import type { Metadata } from "next";
import Link from "@/components/LienSite";
import Breadcrumb from "@/components/Breadcrumb";
import { VignetteEchantillon } from "@/components/base/Echantillon";
import { Video } from "@/components/base/Video";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import revetements from "@/data/revetements.json";
import { ENTREPRISE } from "@/lib/entreprise";
import { cheminFamille } from "@/lib/familles-matieres";
import { vueDans } from "@/lib/indexation-matieres";
import { lienSimuler } from "@/lib/liens-simulateur";
import { choixFamilles, type Matiere } from "@/lib/matieres";
import { metadonneesPage } from "@/lib/metadonnees";
import { NB_REFERENCES } from "@/lib/offre";
import { FAMILLES_TEINTES, premieresTeintes } from "@/lib/simulateur/teintes-proposees";
import { Matieres } from "./_components/Matieres";

/**
 * « Matières » (site 4.0, lot 5) : choisir une teinte comme dans le simulateur, sans photo à envoyer. Le serveur rend le
 * titre et le premier lot (`premieresTeintes` : nos choix, puis le catalogue rangé par teinte ; référencement : noms,
 * références, familles) ; `Matieres` (client) fait le reste. Puis les sept familles, comment choisir, le dernier appel.
 * Rien de différé sur cette page : la barre des familles est collée.
 */
const CATALOGUE = revetements as Matiere[];
const CHEMIN = "/matieres";
/** La valeur `depuis` des liens vers le simulateur de cette page (`docs/SUIVI.md`). */
const DEPUIS = "matieres";

export const metadata: Metadata = {
  ...metadonneesPage({
    titre: `Films adhésifs Cover Styl' : ${NB_REFERENCES} matières | CoverSwap`,
    description: `${NB_REFERENCES} films adhésifs Cover Styl' rangés par teinte : bois, marbre, béton, couleurs unies, métal. Chaque référence a sa fiche et s'essaie sur votre photo.`,
    chemin: CHEMIN,
  }),
  keywords: "catalogue cover styl, revêtement adhésif, covering mural, film adhésif décoratif, bois adhésif, marbre adhésif, béton adhésif",
};

/** « Vue dans » réduit à ce que la matière en grand affiche (l'ancre et le titre) : la page n'envoie rien de plus. */
const VUES = Object.fromEntries(Object.entries(vueDans()).map(([ref, liste]) => [ref, liste.map(({ id, titre }) => ({ id, titre }))]));
const FAMILLES_COMPTEES = choixFamilles(CATALOGUE);

export default function PageMatieres() {
  return (
    <div>
      <section className="px-5 pt-6 md:px-6 md:pt-14">
        <div className="mx-auto max-w-6xl lg:flex lg:items-end lg:justify-between lg:gap-12">
          <div>
            <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Matières", href: CHEMIN }]} />
            <h1 className="titre-1 text-encre">Choisissez votre matière</h1>
            <p className="texte mt-3 max-w-2xl text-encre-2 md:mt-4">{NB_REFERENCES} références Cover Styl&apos;. Touchez-en une pour la voir en grand.</p>
          </div>
          <Lien href={lienSimuler({ depuis: DEPUIS })} doubleBarre className="mt-6 shrink-0 lg:mt-0">
            Essayer sur ma photo
          </Lien>
        </div>
      </section>
      <Section large className="pt-5 md:pt-8">
        <Matieres premieres={premieresTeintes(CATALOGUE, null)} familles={FAMILLES_COMPTEES} vueDans={VUES} />
      </Section>

      <Section id="familles" large titre="Les familles, une par une" intro="Ce que c'est, où ça se pose, l'entretien et les limites de chaque famille.">
        <ul className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          {FAMILLES_TEINTES.map((f) => (
            <li key={f.id}>
              <Link href={cheminFamille(f.id)} className="flex items-center gap-4 rounded-[var(--rayon-sm)] text-encre underline-offset-4 hover:underline">
                {/* La troisième de nos choix : celle dont le grain se voit encore en petit. */}
                <VignetteEchantillon matiere={premieresTeintes(CATALOGUE, f.id)[2]} className="w-16 shrink-0" />
                <span className="min-w-0">
                  <span className="block text-[17px] font-semibold">{f.tous}</span>
                  <span className="block text-[15px] text-encre-2">{FAMILLES_COMPTEES.find((c) => c.id === f.id)?.nombre} références</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="choisir" large titre="Choisir sans se tromper">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-12">
          <div className="texte max-w-3xl space-y-4 text-encre">
            <p>
              Un film Cover Styl&apos;, c&apos;est un décor (bois, pierre, couleur unie, métal, textile) imprimé sur un film adhésif, distribué en France par{" "}
              {ENTREPRISE.fournisseur.distributeur}. On le pose à chaud sur ce que vous avez déjà, nettoyé et dégraissé&nbsp;: façades, plan de travail, portes, murs.
              Rien n&apos;est démonté.
            </p>
            <p>
              Commencez par la famille, puis dites si vous cherchez du clair, du moyen ou du foncé&nbsp;: la liste se resserre. Regardez ensuite la
              finition, qui change la façon dont la lumière accroche la surface&nbsp;: un mat s&apos;efface, un brillant reflète la fenêtre, un veinage se lit de près.
            </p>
            <p>
              Un écran ne rend jamais une teinte exactement&nbsp;: la luminosité, son réglage et la lumière de la pièce la déplacent. C&apos;est pour ça qu&apos;on vient avec
              les vrais échantillons, posés contre vos meubles, avant de commander quoi que ce soit. En attendant, chaque référence s&apos;essaie sur une photo de
              votre pièce, depuis sa fiche.
            </p>
          </div>
          <Video id="presentoirBoucle" mode="boucle" tailles="(min-width: 1024px) 420px, calc(100vw - 40px)" className="mt-8 lg:mt-0" />
        </div>
      </Section>

      <Section id="dernier-appel" large ton="encre" titre="Une teinte vous plaît ?" intro="Envoyez une photo de votre pièce : on y pose la teinte de votre choix. Ou demandez-nous de passer avec les vrais échantillons.">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Lien href={lienSimuler({ depuis: DEPUIS })}>Essayer sur ma photo</Lien>
          <Lien href="/contact?visite=1" variante="sur-encre">
            Les voir en vrai chez moi
          </Lien>
        </div>
      </Section>
    </div>
  );
}
