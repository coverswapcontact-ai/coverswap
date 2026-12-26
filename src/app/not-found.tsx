import Link from "@/components/LienSite";
import { Lien } from "@/components/simulation/Lien";
import { lienSimuler } from "@/lib/liens-simulateur";
import { ENTREES_MENU, LIEN_CONTACT } from "@/lib/navigation";

/** La page introuvable : elle propose tout de suite l'action du site, puis les pages du menu. */
export default function NotFound() {
  return (
    <section className="px-5 py-[var(--espace-5)] md:px-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="titre-1 text-encre">Page introuvable</h1>
        <p className="texte mt-3 max-w-2xl text-encre-2 md:mt-4">Cette page n&apos;existe pas ou a changé d&apos;adresse. Vous pouvez essayer votre cuisine en photo, ou repartir d&apos;ici.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Lien href={lienSimuler({ projet: "cuisine", depuis: "404" })}>Simuler ma cuisine</Lien>
          <Lien href="/" variante="clair">
            Retour à l&apos;accueil
          </Lien>
        </div>
        <ul className="mt-10 max-w-3xl border-b border-trait">
          {[...ENTREES_MENU, LIEN_CONTACT].map((l) => (
            <li key={l.href} className="border-t border-trait">
              <Link href={l.href} className="flex min-h-[52px] items-center text-[17px] font-medium text-encre underline-offset-4 hover:underline">
                {l.libelle}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
