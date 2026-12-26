import { ligneCartel, type MatiereCartel } from "@/lib/cartel";

/**
 * Le nom d'une matière : son nom en gras, puis « Couleur · RM20 » en petit. Rien d'autre : c'est l'échantillon à côté qui
 * montre la teinte. `surface` : où elle est posée (« Façades · Couleur · RM20 »). `encre` : sur un bloc noir ;
 * `balise="span"` dans un bouton ou un lien (un paragraphe n'y a pas sa place). Composant serveur.
 */
export function Cartel({ matiere, surface, variante = "clair", balise: Balise = "p", className }: { matiere: MatiereCartel; surface?: string; variante?: "clair" | "encre"; balise?: "p" | "span"; className?: string }) {
  const encre = variante === "encre";
  return (
    <Balise className={["block leading-snug", className].filter(Boolean).join(" ")}>
      <span className={`block text-[15px] font-semibold ${encre ? "text-fond" : "text-encre"}`}>{matiere.nom}</span>
      <span className={`mt-0.5 block text-[13.5px] ${encre ? "text-sur-encre-2" : "text-encre-2"}`}>
        <span className="sr-only"> · </span>
        {surface ? `${surface} · ` : null}
        {/* « Couleur · NE83 » ne se coupe pas en deux lignes. */}
        <span className="whitespace-nowrap">{ligneCartel(matiere)}</span>
      </span>
    </Balise>
  );
}
