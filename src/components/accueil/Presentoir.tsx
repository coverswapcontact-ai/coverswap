import { Echantillon } from "@/components/base/Echantillon";
import { Video } from "@/components/base/Video";
import { Lien } from "@/components/simulation/Lien";
import { Section } from "@/components/simulation/Section";
import { lienMatiere, matiereCartel, matieresVedettes } from "@/lib/matieres-vedettes";
import { NB_REFERENCES } from "@/lib/offre";

/**
 * 5. Le présentoir : huit matières vedettes en VRAIS échantillons (les vignettes du catalogue, `Echantillon`, une par
 * famille d'usage, `lib/matieres-vedettes`), chacun vers sa fiche (`/matieres/<famille>/<REF>`), et l'entrée vers tout
 * le catalogue. Composant serveur. Mission 22 (partie B) : un lien de texte « Voir le présentoir en 20 s »
 * (`base/Video` en mode `lien`) ouvre le film du présentoir dans la visionneuse ; la boucle courte vit sur `/matieres`.
 */
export function Presentoir() {
  const vedettes = matieresVedettes().flatMap((v) => {
    const m = matiereCartel(v.ref);
    return m ? [m] : [];
  });
  return (
    <Section id="presentoir" large differee titre={`${NB_REFERENCES} matières, à voir en vrai`} intro="Bois, pierre, béton, métal, couleurs unies : des films Cover Styl', mats ou texturés. En voici huit ; on apporte les échantillons chez vous.">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 md:gap-x-6">
        {vedettes.map((m) => (
          <li key={m.id}>
            <Echantillon matiere={m} href={lienMatiere(m.id)} />
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 md:mt-10">
        <Lien href="/matieres" variante="clair">
          Voir les {NB_REFERENCES} matières
        </Lien>
        <Video id="presentoir" mode="lien" />
      </div>
    </Section>
  );
}
