import { FAQSchema } from "@/components/JsonLd";
import Link from "@/components/LienSite";
import { Section } from "@/components/simulation/Section";
import { QUESTIONS_ACCUEIL } from "@/data/faq";

/**
 * Trois questions de la FAQ (`QUESTIONS_ACCUEIL`, une seule source), repliées (`<details>`, sans JavaScript) sauf la
 * première : c'est elle qui dit ce qu'est le covering, une seule fois sur l'accueil. Leur balisage `FAQPage`, un seul sur
 * la page, puis le lien vers toutes les questions. Composant serveur.
 */
export function QuestionsAccueil() {
  return (
    <Section id="questions" large differee titre="Trois questions avant de vous lancer">
      <FAQSchema faqs={QUESTIONS_ACCUEIL} />
      <div className="max-w-3xl border-b border-trait">
        {QUESTIONS_ACCUEIL.map((f, i) => (
          <details key={f.q} open={i === 0} className="group border-t border-trait">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold text-encre [&::-webkit-details-marker]:hidden">
              {f.q}
              <span aria-hidden="true" className="text-[26px] leading-none font-normal transition-transform duration-[var(--duree-courte)] group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="texte-2 pb-5">{f.a}</p>
          </details>
        ))}
      </div>
      <Link href="/comment-ca-marche#faq" className="mt-3 inline-flex min-h-[44px] items-center text-[16px] font-semibold text-encre underline underline-offset-4 hover:text-encre-2">
        Toutes les questions
      </Link>
    </Section>
  );
}
